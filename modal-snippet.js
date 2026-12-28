// Wklej w petli namedPlayers.map w funkcji openConanPlayersModal (index.html oraz serwery.html):
const label = p.charName ? `${p.charName} (${p.name})` : p.name;
return `<li><span>⚔️ ${escapeSimple(label)}</span>${timeStr ? `<small style="color:#94a3b8">${escapeSimple(timeStr)}</small>` : ''}</li>`;
