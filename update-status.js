const { GameDig } = require('gamedig');
const fs = require('fs');
const net = require('net');

function parseConanListPlayers(raw) {
  // Format Conan Exiles:
  // Idx | Char name | Player name | User ID | Platform ID | Platform Name
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  const players = [];

  for (const line of lines) {
    if (!/^\d+\s*\|/.test(line)) continue;
    const cols = line.split('|').map(c => c.trim());
    if (cols.length >= 3) {
      players.push({
        charName: cols[1] || '',
        playerName: cols[2] || '',
        userId: cols[3] || ''
      });
    }
  }
  return players;
}

function queryConanRconListPlayers({ host, port, password, timeout = 12000 }) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port: Number(port) });
    let buffer = Buffer.alloc(0);
    let authed = false;
    let done = false;
    let execResponseBody = '';
    let quietTimer = null;

    const finish = (err, data) => {
      if (done) return;
      done = true;
      if (quietTimer) clearTimeout(quietTimer);
      socket.destroy();
      if (err) reject(err);
      else resolve(data);
    };

    const sendPacket = (id, type, body) => {
      const bodyBuf = Buffer.from(String(body || ''), 'utf8');
      const len = 4 + 4 + bodyBuf.length + 2;
      const pkt = Buffer.alloc(4 + len);
      pkt.writeInt32LE(len, 0);
      pkt.writeInt32LE(id, 4);
      pkt.writeInt32LE(type, 8);
      bodyBuf.copy(pkt, 12);
      pkt[12 + bodyBuf.length] = 0;
      pkt[13 + bodyBuf.length] = 0;
      socket.write(pkt);
    };

    socket.setTimeout(timeout, () => {
      if (authed && execResponseBody) {
        return finish(null, parseConanListPlayers(execResponseBody));
      }
      const err = new Error('RCON timeout');
      err.code = 'ETIMEDOUT';
      finish(err);
    });

    socket.on('error', (err) => finish(err));

    socket.on('connect', () => {
      sendPacket(1, 3, password); // SERVERDATA_AUTH = 3
    });

    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 4) {
        const len = buffer.readInt32LE(0);
        if (buffer.length < 4 + len) break;

        const id = buffer.readInt32LE(4);
        const type = buffer.readInt32LE(8);
        const body = buffer.slice(12, 4 + len - 2).toString('utf8');
        buffer = buffer.slice(4 + len);

        if (!authed && type === 2) {
          if (id === -1) return finish(new Error('Bledne haslo RCON'));
          authed = true;
          sendPacket(2, 2, 'ListPlayers'); // SERVERDATA_EXECCOMMAND = 2
        } else if (authed && id === 2) {
          execResponseBody += (execResponseBody ? '\n' : '') + body;
          if (quietTimer) clearTimeout(quietTimer);
          quietTimer = setTimeout(() => {
            console.log('RCON raw ListPlayers:', JSON.stringify(execResponseBody));
            finish(null, parseConanListPlayers(execResponseBody));
          }, 400);
        }
      }
    });
  });
}

function mergeConanPlayersWithRcon(gamedigPlayers, rconPlayers) {
  if (!Array.isArray(rconPlayers) || rconPlayers.length === 0) {
    return gamedigPlayers;
  }

  const unusedRcon = [...rconPlayers];

  const findMatch = (gdName) => {
    const cleanGd = String(gdName || '').trim().toLowerCase();
    if (!cleanGd) return null;
    const baseGd = cleanGd.split('#')[0].trim();

    let idx = unusedRcon.findIndex(r => r.playerName && r.playerName.trim().toLowerCase() === cleanGd);
    if (idx === -1) {
      idx = unusedRcon.findIndex(r => r.playerName && r.playerName.trim().toLowerCase().split('#')[0].trim() === baseGd);
    }
    if (idx === -1) {
      idx = unusedRcon.findIndex(r => r.userId && r.userId.trim().toLowerCase() === cleanGd);
    }
    if (idx !== -1) {
      return unusedRcon.splice(idx, 1)[0];
    }
    return null;
  };

  const merged = gamedigPlayers.map((p) => {
    const match = findMatch(p.name);
    if (match && match.charName) {
      return {
        ...p,
        charName: match.charName
      };
    }
    return p;
  });

  for (const r of unusedRcon) {
    if (r.charName || r.playerName) {
      merged.push({
        name: r.playerName || r.userId || r.charName,
        charName: r.charName || '',
        hasName: true,
        time: null
      });
    }
  }

  return merged;
}

async function checkServers() {
  const servers = {
    valheim: { type: 'valheim', host: '51.83.239.219', port: 28700 },
    conan: { type: 'conanexiles', host: '146.59.1.3', port: 20810 },
    enshrouded: { type: 'enshrouded', host: '51.83.239.219', port: 28710 }
  };

  const statusData = {};

  for (const [key, config] of Object.entries(servers)) {
    try {
      console.log(`Sprawdzanie serwera ${key} (${config.host}:${config.port})...`);
      const state = await GameDig.query({
        type: config.type,
        host: config.host,
        port: config.port,
        maxAttempts: 3,
        socketTimeout: 5000
      });

      console.log(`Sukces dla ${key}! Gracze: ${state.players.length}/${state.maxplayers}`);
      let playerList = Array.isArray(state.players)
        ? state.players.map((p, idx) => {
            const rawName = (p && (p.name || (p.raw && p.raw.name))) ? String(p.name || p.raw.name).trim() : '';
            const timeVal = p && (p.time ?? (p.raw && p.raw.time));
            return {
              name: rawName || `Gracz #${idx + 1}`,
              hasName: Boolean(rawName),
              time: typeof timeVal === 'number' && Number.isFinite(timeVal) ? Math.round(timeVal) : null
            };
          })
        : [];

      if (key === 'conan') {
        const rconHost = (process.env.CONAN_RCON_HOST || config.host).trim();
        const rconPort = (process.env.CONAN_RCON_PORT || '').trim();
        const rconPassword = process.env.CONAN_RCON_PASSWORD || '';

        if (rconHost && rconPort && rconPassword) {
          try {
            console.log(`Pobieranie nickow postaci z RCON (${rconHost}:${rconPort})...`);
            const rconPlayers = await queryConanRconListPlayers({
              host: rconHost,
              port: rconPort,
              password: rconPassword,
              timeout: 12000
            });
            console.log(`RCON zwrocil ${rconPlayers.length} graczy.`);
            playerList = mergeConanPlayersWithRcon(playerList, rconPlayers);
          } catch (rconErr) {
            console.log(
              `Ostrzezenie RCON dla conan: ${rconErr.code ? rconErr.code + ' ' : ''}${rconErr.message} (uzywam danych z GameDig)`
            );
          }
        } else {
          console.log('Brak sekretow CONAN_RCON_PORT / CONAN_RCON_PASSWORD - pomijam RCON.');
        }
      }

      statusData[key] = {
        online: true,
        players: `${state.players.length}/${state.maxplayers}`,
        playerList
      };
    } catch (error) {
      console.log(`Blad dla serwera ${key}:`, error.message);
      statusData[key] = {
        online: false,
        players: '0/0',
        playerList: []
      };
    }
  }

  fs.writeFileSync('status.json', JSON.stringify(statusData, null, 2));
  console.log('Plik status.json zostal pomyslnie zaktualizowany!');
}

checkServers();
