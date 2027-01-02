const characters = [
  {
    id: 'michael', name: 'Michael Chan', rarity: 'Normal', colors: ['#6b3b27', '#1d1b20'],
    attack: 'Vampirbiss', super: 'Fledermausflug', cooldown: 10, damage: 15,
    description: 'Ein dunkler Kämpfer. Besiegte Gegner rufen Fledermäuse herbei.'
  },
  {
    id: 'boxi', name: 'Boxi Baum', rarity: 'Normal', colors: ['#4fbd57', '#257945'],
    attack: 'Boxhandschuh', super: 'Blätterregen', cooldown: 10, damage: 14,
    description: 'Ein lebendiger Baum mit fliegenden Boxhandschuhen.'
  },
  {
    id: 'angst', name: 'Mr. Angst Hase', rarity: 'Normal', colors: ['#ffd93d', '#ef7937'],
    attack: 'Angstschrei', super: 'Sicherheitssprung', cooldown: 30, damage: 13,
    description: 'Sein Schrei trifft Gegner. Seine Superattacke bringt ihn in Sicherheit.'
  },
  {
    id: 'teufel', name: 'Teufelsball', rarity: 'Normal', colors: ['#f39b2f', '#72b84b'],
    attack: 'Feuerspucke', super: 'Teufelsball', cooldown: 10, damage: 16,
    description: 'Ein rundes Feuerwesen mit Hörnern und einer gefährlichen Superattacke.'
  },
  {
    id: 'abriss', name: 'Abrissbirne', rarity: 'Episch', colors: ['#79c948', '#6743a8'],
    attack: 'Kugelschwung', super: 'Abriss-Salto', cooldown: 15, damage: 18,
    description: 'Schwingt eine schwere Abrissbirne und verursacht großen Schaden.'
  },
  {
    id: 'ghosty', name: 'Ghosty Peng', rarity: 'Episch', colors: ['#cf4b3b', '#64b65b'],
    attack: 'Fackelwurf', super: 'Gegnerspur', cooldown: 20, damage: 17,
    description: 'Seine Fackel brennt drei Sekunden. Er kann Gegner aufspüren.'
  },
  {
    id: 'pommes', name: 'Mr. Pommes', rarity: 'Legendär', colors: ['#ffd63d', '#d83e32'],
    attack: 'Explosiv-Pommes', super: '6×7-Fieber', cooldown: 40, damage: 20,
    description: 'Wirft explodierende Pommes. Seine Superattacke ist völlig verrückt.'
  },
  {
    id: 'vampb', name: 'Vamp B', rarity: 'Legendär', colors: ['#f4db45', '#b62f39'],
    attack: 'Fledermäuse', super: 'Zombie-Ruf', cooldown: 30, damage: 19,
    description: 'Ein Zombie-Vampir. Seine Superattacke ruft einen starken Zombie.'
  },
  {
    id: 'hypno', name: 'Hypno', rarity: 'Legendär', colors: ['#3188ba', '#8cc94d'],
    attack: 'Donut-Schock', super: 'Hypnotisieren', cooldown: 40, damage: 16,
    description: 'Kann einen Gegner zehn Sekunden lang kontrollieren.'
  }
];

const $ = (selector) => document.querySelector(selector);
const roster = $('#roster');
const detail = $('#character-detail');
const selectScreen = $('#select-screen');
const battleScreen = $('#battle-screen');
const resultDialog = $('#result-dialog');
const winsView = $('#wins');
const attackButton = $('#attack-button');
const superButton = $('#super-button');

let state = {
  selected: 'michael',
  wins: 0,
  best: 0,
  playerHealth: 100,
  enemyHealth: 100,
  busy: false,
  shield: false,
  enemyStunned: false,
  cooldownTimer: null,
  cooldownLeft: 0
};

function defs(id, light, dark) {
  return `<defs>
    <radialGradient id="g-${id}" cx="32%" cy="24%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".2" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
    <linearGradient id="shine-${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>`;
}

function face(eyes = 2) {
  const positions = eyes === 3 ? [38, 60, 82] : [45, 75];
  return positions.map((x, index) => `<circle cx="${x}" cy="${eyes === 3 && index === 1 ? 42 : 50}" r="7" fill="#fff2a1"/><circle cx="${x}" cy="${eyes === 3 && index === 1 ? 42 : 50}" r="3.5" fill="#231a18"/>`).join('');
}

function avatarSvg(character) {
  const [light, dark] = character.colors;
  const d = defs(character.id, light, dark);
  const commonStart = `<svg viewBox="0 0 120 120" role="img" aria-label="${character.name}">${d}`;
  const commonEnd = `<ellipse cx="60" cy="106" rx="34" ry="7" fill="#000" opacity=".22"/></svg>`;
  const bodies = {
    michael: `<path d="M22 93 29 39 42 21 60 15 79 23 94 43 97 94 76 85 61 96 45 85z" fill="url(#g-michael)"/><path d="M27 50 5 35 19 67 5 85 35 75M93 50l22-15-14 32 14 18-30-10" fill="#242027"/><path d="M33 25 21 7 43 18M78 20 100 8 89 31" fill="#d85c34"/>${face()}<path d="M44 70q16 15 32 0" fill="#120e11"/><path d="m50 70 4 9 5-7m11-2-4 9-5-7" fill="#fff"/>`,
    boxi: `<path d="M28 34 15 10M45 29 39 3M74 29 83 5M91 36l15-22" stroke="#5d9c46" stroke-width="8" stroke-linecap="round"/><circle cx="15" cy="9" r="9" fill="#f2d03f"/><circle cx="39" cy="5" r="8" fill="#f2d03f"/><circle cx="84" cy="7" r="8" fill="#f2d03f"/><circle cx="106" cy="14" r="9" fill="#f2d03f"/><path d="M21 84Q18 32 60 27q42 5 39 57-7 18-39 18T21 84" fill="url(#g-boxi)"/>${face()}<path d="M43 74q17 8 34 0" stroke="#4e225f" stroke-width="9" stroke-linecap="round"/>`,
    angst: `<path d="M36 42 24 6Q15 0 18 18l7 39M84 42 96 6q9-6 6 12l-7 39" fill="#e84a45" stroke="#902c28" stroke-width="3"/><ellipse cx="60" cy="69" rx="38" ry="34" fill="url(#g-angst)"/>${face()}<ellipse cx="60" cy="75" rx="6" ry="4" fill="#d44534"/><path d="M43 88q17 8 34 0" stroke="#4b2a1d" stroke-width="4" fill="none"/>`,
    teufel: `<path d="M34 30 18 5 44 20M84 26 104 7 92 39" fill="#e87437"/><path d="M17 76Q14 31 56 24q43-1 48 41 2 38-42 40Q22 107 17 76" fill="url(#g-teufel)"/>${face()}<path d="M45 72q15 9 31-1" stroke="#5a311e" stroke-width="5" fill="none"/><path d="M55 80q6 15 15 0" fill="#45a5c9"/><path d="M50 47 35 39M70 46l17-10" stroke="#4f3826" stroke-width="5" stroke-linecap="round"/>`,
    abriss: `<path d="m60 10 8 17 17-11-2 20 21-1-12 17 20 8-20 8 12 17-21-1 2 20-17-11-8 17-8-17-17 11 2-20-21 1 12-17-20-8 20-8-12-17 21 1-2-20 17 11z" fill="url(#g-abriss)"/>${face()}<rect x="41" y="67" width="38" height="15" rx="7" fill="#7850a8"/><path d="M60 99v12" stroke="#41302c" stroke-width="4"/><circle cx="60" cy="116" r="10" fill="#33323b"/>`,
    ghosty: `<path d="M25 67 5 50l18 37M95 66l20-16-18 37" fill="#62b857"/><ellipse cx="60" cy="62" rx="34" ry="43" fill="url(#g-ghosty)"/>${face()}<path d="M42 70 60 80 78 70 60 91z" fill="#22222b"/><path d="M44 100 30 114M76 100l14 14" stroke="#3b87c8" stroke-width="10" stroke-linecap="round"/>`,
    pommes: `<path d="M28 28 21 2h12l7 27 2-29h13l5 29L67 2h12l-1 28L91 6l9 6-14 35z" fill="#e14336"/><path d="M22 39h76l-10 61H32z" fill="url(#g-pommes)"/>${face()}<path d="M43 75q17 12 34 0" stroke="#a9362e" stroke-width="5" fill="none"/><path d="M27 64 6 53M93 64l21-11" stroke="#3986c9" stroke-width="8" stroke-linecap="round"/>`,
    vampb: `<path d="M18 90Q12 30 34 15L60 3l27 13q21 19 15 74l-19 18H36z" fill="#b93643"/><ellipse cx="60" cy="62" rx="31" ry="37" fill="url(#g-vampb)"/>${face(3)}<path d="M44 83q16 11 32 0" stroke="#4d2b22" stroke-width="5" fill="none"/><path d="M89 70q27 10 11 29" stroke="#4aa85f" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    hypno: `<path d="M31 34 18 7M46 28 43 2M77 29 85 4M91 38l17-24" stroke="#72b64b" stroke-width="8" stroke-linecap="round"/><circle cx="18" cy="7" r="8" fill="#f4d640"/><circle cx="43" cy="4" r="7" fill="#f4d640"/><circle cx="85" cy="6" r="7" fill="#f4d640"/><circle cx="108" cy="14" r="8" fill="#f4d640"/><ellipse cx="60" cy="67" rx="41" ry="38" fill="url(#g-hypno)"/>${face()}<path d="M42 78q18 12 36 0" stroke="#633986" stroke-width="8" fill="none" stroke-linecap="round"/>`
  };
  return commonStart + bodies[character.id] + `<path d="M32 25Q48 8 68 17" stroke="url(#shine-${character.id})" stroke-width="7" fill="none" stroke-linecap="round"/>` + commonEnd;
}

function rarityClass(rarity) {
  return rarity === 'Legendär' ? 'rarity--legendaer' : rarity === 'Episch' ? 'rarity--episch' : '';
}

function selectedCharacter() {
  return characters.find((character) => character.id === state.selected) || characters[0];
}

function renderRoster() {
  roster.innerHTML = characters.map((character) => `
    <button class="character-card ${character.id === state.selected ? 'selected' : ''}" data-character="${character.id}" type="button" aria-pressed="${character.id === state.selected}">
      <span class="mini-avatar">${avatarSvg(character)}</span>
      <strong>${character.name}</strong>
      <span class="rarity ${rarityClass(character.rarity)}">${character.rarity}</span>
    </button>`).join('');

  roster.querySelectorAll('.character-card').forEach((button) => {
    button.addEventListener('click', () => {
      state.selected = button.dataset.character;
      saveProgress();
      renderRoster();
      renderDetail();
    });
  });
}

function renderDetail() {
  const character = selectedCharacter();
  detail.innerHTML = `
    <div>${avatarSvg(character)}</div>
    <div>
      <h3>${character.name}</h3>
      <dl>
        <dt>Angriff</dt><dd>${character.attack}</dd>
        <dt>Super</dt><dd>${character.super}</dd>
      <dt>Abklingzeit</dt><dd>${character.cooldown} Sekunden</dd>
      </dl>
      <p class="rarity ${rarityClass(character.rarity)}">${character.rarity}</p>
    </div>`;
}

function showMessage(text) {
  const message = $('#battle-message');
  message.textContent = text;
  message.classList.add('show');
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => message.classList.remove('show'), 1200);
}

function updateBattleUi() {
  $('#player-health-text').textContent = Math.max(0, state.playerHealth);
  $('#enemy-health-text').textContent = Math.max(0, state.enemyHealth);
  $('#player-health-bar').style.width = `${Math.max(0, state.playerHealth)}%`;
  $('#enemy-health-bar').style.width = `${Math.max(0, state.enemyHealth)}%`;
  attackButton.disabled = state.busy;
  superButton.disabled = state.busy || state.cooldownLeft > 0;
  $('#cooldown-text').textContent = state.cooldownLeft > 0 ? `${state.cooldownLeft}s` : '';
}

function animateHit(selector) {
  const target = $(selector);
  target.classList.remove('hit');
  void target.offsetWidth;
  target.classList.add('hit');
}

function damageEnemy(amount, message) {
  state.enemyHealth = Math.max(0, state.enemyHealth - amount);
  animateHit('#enemy-avatar');
  showMessage(message);
  updateBattleUi();
}

function enemyTurn() {
  if (state.enemyHealth <= 0) return finishBattle(true);
  if (state.enemyStunned) {
    state.enemyStunned = false;
    state.busy = false;
    showMessage('Das Monster ist hypnotisiert!');
    updateBattleUi();
    return;
  }

  setTimeout(() => {
    const rawDamage = 8 + Math.floor(Math.random() * 7);
    const damage = state.shield ? 0 : rawDamage;
    state.shield = false;
    state.playerHealth = Math.max(0, state.playerHealth - damage);
    animateHit('#player-avatar');
    showMessage(damage ? `Schattenhieb: −${damage}` : 'Sicher teleportiert!');
    state.busy = false;
    updateBattleUi();
    if (state.playerHealth <= 0) finishBattle(false);
  }, 650);
}

function normalAttack() {
  if (state.busy) return;
  state.busy = true;
  const character = selectedCharacter();
  const damage = character.damage + Math.floor(Math.random() * 5);
  damageEnemy(damage, `${character.attack}: −${damage}`);
  updateBattleUi();
  enemyTurn();
}

function startCooldown(seconds) {
  clearInterval(state.cooldownTimer);
  state.cooldownLeft = seconds;
  updateBattleUi();
  state.cooldownTimer = setInterval(() => {
    state.cooldownLeft -= 1;
    if (state.cooldownLeft <= 0) {
      state.cooldownLeft = 0;
      clearInterval(state.cooldownTimer);
      showMessage('Superattacke bereit!');
    }
    updateBattleUi();
  }, 1000);
}

function superAttack() {
  if (state.busy || state.cooldownLeft > 0) return;
  state.busy = true;
  const character = selectedCharacter();
  let damage = 26;

  if (character.id === 'angst') { damage = 12; state.shield = true; }
  if (character.id === 'abriss') damage = 40;
  if (character.id === 'pommes') damage = 42;
  if (character.id === 'vampb') { damage = 30; state.playerHealth = Math.min(100, state.playerHealth + 15); }
  if (character.id === 'michael') { damage = 28; state.playerHealth = Math.min(100, state.playerHealth + 8); }
  if (character.id === 'hypno') { damage = 18; state.enemyStunned = true; }
  if (character.id === 'teufel') damage = 34;
  if (character.id === 'ghosty') damage = 25;

  damageEnemy(damage, `${character.super}: −${damage}`);
  startCooldown(character.cooldown);
  enemyTurn();
}

function startBattle() {
  clearInterval(state.cooldownTimer);
  state.playerHealth = 100;
  state.enemyHealth = 100;
  state.busy = false;
  state.shield = false;
  state.enemyStunned = false;
  state.cooldownLeft = 0;
  const character = selectedCharacter();
  $('#player-name').textContent = character.name;
  $('#player-avatar').innerHTML = avatarSvg(character);
  $('#attack-name').textContent = character.attack;
  $('#super-name').textContent = character.super;
  selectScreen.hidden = true;
  battleScreen.hidden = false;
  resultDialog.hidden = true;
  updateBattleUi();
  showMessage('Kampf!');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function finishBattle(victory) {
  state.busy = true;
  clearInterval(state.cooldownTimer);
  if (victory) {
    state.wins += 1;
    state.best = Math.max(state.best, state.wins);
    winsView.textContent = state.wins;
    await saveProgress();
  }
  $('#result-kicker').textContent = victory ? 'Gewonnen' : 'Verloren';
  $('#result-title').textContent = victory ? 'Das Monster ist besiegt!' : 'Zurück in den Flur!';
  $('#result-copy').textContent = victory
    ? `${selectedCharacter().name} hat den Raum gerettet.`
    : 'Versuche es noch einmal oder wähle eine andere Figur.';
  resultDialog.hidden = false;
}

function showRoster() {
  clearInterval(state.cooldownTimer);
  resultDialog.hidden = true;
  battleScreen.hidden = true;
  selectScreen.hidden = false;
  renderRoster();
  renderDetail();
}

function openStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('backroom-game', 2);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('scores')) request.result.createObjectStore('scores');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readProgress() {
  try {
    const db = await openStore();
    return await new Promise((resolve) => {
      const request = db.transaction('scores').objectStore('scores').get('progress');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  } catch { return null; }
}

async function saveProgress() {
  try {
    const db = await openStore();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('scores', 'readwrite');
      transaction.objectStore('scores').put({
        version: 2,
        game: 'monsters-in-the-backroom',
        selected: state.selected,
        wins: state.wins,
        best: state.best,
        savedAt: new Date().toISOString()
      }, 'progress');
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
  } catch { /* The game remains playable without storage. */ }
}

function makeSaveData() {
  return {
    version: 2,
    game: 'monsters-in-the-backroom',
    selected: state.selected,
    wins: state.wins,
    best: state.best,
    exportedAt: new Date().toISOString()
  };
}

async function exportSave() {
  const saveStatus = $('#save-status');
  const contents = JSON.stringify(makeSaveData(), null, 2);
  const file = new File([contents], 'monsters-backroom-spielstand.json', { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: 'Monsters in the Backroom – Spielstand', files: [file] });
      saveStatus.textContent = 'Spielstand geteilt.';
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }

  try {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    saveStatus.textContent = 'Spielstand gespeichert.';
  } catch {
    saveStatus.textContent = 'Speichern nicht möglich.';
  }
}

async function importSave(file) {
  const saveStatus = $('#save-status');
  try {
    const data = JSON.parse(await file.text());
    if (data.game !== 'monsters-in-the-backroom') throw new Error('Invalid save');
    if (data.version === 1) {
      state.best = Number.isInteger(data.best) ? data.best : 0;
    } else if (data.version === 2) {
      state.wins = Number.isInteger(data.wins) && data.wins >= 0 ? data.wins : 0;
      state.best = Number.isInteger(data.best) && data.best >= 0 ? data.best : state.wins;
      if (characters.some((character) => character.id === data.selected)) state.selected = data.selected;
    } else throw new Error('Unknown save');
    winsView.textContent = state.wins;
    await saveProgress();
    showRoster();
    saveStatus.textContent = `Spielstand geladen: ${state.wins} Siege.`;
  } catch {
    saveStatus.textContent = 'Diese Datei ist kein gültiger Spielstand.';
  } finally {
    $('#save-file').value = '';
  }
}

$('#start-battle').addEventListener('click', startBattle);
$('#back-to-roster').addEventListener('click', showRoster);
$('#change-character').addEventListener('click', showRoster);
$('#play-again').addEventListener('click', startBattle);
attackButton.addEventListener('click', normalAttack);
superButton.addEventListener('click', superAttack);
$('#export-save').addEventListener('click', exportSave);
$('#import-save').addEventListener('click', () => $('#save-file').click());
$('#save-file').addEventListener('change', () => {
  const [file] = $('#save-file').files;
  if (file) importSave(file);
});

async function init() {
  const saved = await readProgress();
  if (saved?.version === 2) {
    state.wins = saved.wins || 0;
    state.best = saved.best || state.wins;
    if (characters.some((character) => character.id === saved.selected)) state.selected = saved.selected;
  }
  winsView.textContent = state.wins;
  renderRoster();
  renderDetail();
}

init();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
