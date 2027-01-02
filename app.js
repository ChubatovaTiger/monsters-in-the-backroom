const characters = [
  {
    id: 'michael', name: 'Michael Chan', rarity: 'Normal', colors: ['#8d4a2d', '#24191d'],
    attack: 'Vampirbiss', super: 'Fledermausflug', cooldown: 10, damage: 15,
    description: 'Ein dunkler Kämpfer. Besiegte Gegner rufen Fledermäuse herbei.'
  },
  {
    id: 'boxi', name: 'Boxi Baum', rarity: 'Normal', colors: ['#9bdd38', '#3f7e28'],
    attack: 'Boxhandschuh', super: 'Blätterregen', cooldown: 10, damage: 14,
    description: 'Ein lebendiger Baum mit fliegenden Boxhandschuhen.'
  },
  {
    id: 'angst', name: 'Mr. Angst Hase', rarity: 'Normal', colors: ['#ffd83d', '#e86c21'],
    attack: 'Angstschrei', super: 'Sicherheitssprung', cooldown: 30, damage: 13,
    description: 'Sein Schrei trifft Gegner. Seine Superattacke bringt ihn in Sicherheit.'
  },
  {
    id: 'teufel', name: 'Teufelsball', rarity: 'Normal', colors: ['#ffb126', '#cb5a17'],
    attack: 'Feuerspucke', super: 'Teufelsball', cooldown: 10, damage: 16,
    description: 'Ein rundes Feuerwesen mit Hörnern und einer gefährlichen Superattacke.'
  },
  {
    id: 'abriss', name: 'Abrissbirne', rarity: 'Episch', colors: ['#ef3e48', '#8e1638'],
    attack: 'Kugelschwung', super: 'Abriss-Salto', cooldown: 15, damage: 18,
    description: 'Schwingt eine schwere Abrissbirne und verursacht großen Schaden.'
  },
  {
    id: 'ghosty', name: 'Ghosty Peng', rarity: 'Episch', colors: ['#ef5746', '#8f1f45'],
    attack: 'Fackelwurf', super: 'Gegnerspur', cooldown: 20, damage: 17,
    description: 'Seine Fackel brennt drei Sekunden. Er kann Gegner aufspüren.'
  },
  {
    id: 'pommes', name: 'Mr. Pommes', rarity: 'Legendär', colors: ['#ffe54e', '#e49b16'],
    attack: 'Explosiv-Pommes', super: '6×7-Fieber', cooldown: 40, damage: 20,
    description: 'Wirft explodierende Pommes. Seine Superattacke ist völlig verrückt.'
  },
  {
    id: 'vampb', name: 'Vamp B', rarity: 'Legendär', colors: ['#8fe12f', '#28733c'],
    attack: 'Fledermäuse', super: 'Zombie-Ruf', cooldown: 30, damage: 19,
    description: 'Ein Zombie-Vampir. Seine Superattacke ruft einen starken Zombie.'
  },
  {
    id: 'hypno', name: 'Hypno', rarity: 'Legendär', colors: ['#36a8e0', '#174e9a'],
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
  enemyMaxHealth: 100,
  busy: false,
  dodge: false,
  enemyStunned: 0,
  burnTurns: 0,
  burnDamage: 0,
  enemyWeakTurns: 0,
  exposedHits: 0,
  zombieTurns: 0,
  enemyCharged: false,
  turn: 0,
  cooldownTimer: null,
  cooldownLeft: 0
};

function defs(id, light, dark) {
  return `<defs>
    <radialGradient id="g-${id}" cx="32%" cy="24%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".2" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
    <linearGradient id="shine-${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="shadow-${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity=".38"/></filter>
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
    michael: `<g filter="url(#shadow-michael)"><path d="M25 100 29 47 20 38 38 40 43 25 32 10 52 21 62 13 70 22 91 10 82 32 96 43 89 101 73 91 61 102 46 91z" fill="#211c23"/><path d="M37 24q23-19 45 3l7 30q-5 24-29 24T31 57z" fill="url(#g-michael)" stroke="#3b2020" stroke-width="2"/><path d="M38 24 28 5 49 17M77 20 99 5 89 32" fill="#70331f"/><ellipse cx="48" cy="45" rx="8" ry="10" fill="#d7ec75"/><ellipse cx="74" cy="45" rx="8" ry="10" fill="#d7ec75"/><circle cx="49" cy="47" r="4"/><circle cx="73" cy="47" r="4"/><path d="M39 59q22 24 44 0-5 30-22 30T39 59" fill="#171014"/><path d="m44 64 6 13 6-12m22-1-6 13-6-12" fill="#fff"/><path d="M32 63 13 78M88 63l19 15" stroke="#6e3925" stroke-width="7" stroke-linecap="round"/><path d="M12 80 7 48M108 80l5-32" stroke="#5b351f" stroke-width="6" stroke-linecap="round"/><path d="M7 49 1 37l8 3 3-13 7 14 7-5-5 17zM113 49l-6-12-7 4 2-14-10 14-7-5 7 17z" fill="#ff782b"/><path d="M9 43 8 34l5 3 2-8 3 13M111 43l1-9-5 3-1-8-4 13" fill="#ffe34e"/></g>`,
    boxi: `<g filter="url(#shadow-boxi)"><path d="M46 50 39 91 59 105 81 91 75 49" fill="#6b3b20"/><path d="M25 84 8 92M94 83l18 9" stroke="#744122" stroke-width="8" stroke-linecap="round"/><path d="M16 79Q1 75 2 91t19 10q11-8 1-20zM104 79q15-4 14 12t-19 10q-11-8-1-20z" fill="#e93535" stroke="#8d1724" stroke-width="3"/><path d="m59 9 10 9 13-5 4 14 15 4-5 14 10 11-13 9 3 15-15 2-8 13-14-7-13 7-8-13-15-2 3-15-13-9 10-11-5-14 15-4 4-14 13 5z" fill="url(#g-boxi)" stroke="#315d24" stroke-width="2"/><g fill="#d5f7ea" stroke="#24585c" stroke-width="2"><ellipse cx="45" cy="42" rx="8" ry="10"/><ellipse cx="70" cy="39" rx="8" ry="10"/><ellipse cx="42" cy="65" rx="8" ry="10"/><ellipse cx="72" cy="65" rx="8" ry="10"/></g><g fill="#138f94"><circle cx="46" cy="44" r="4"/><circle cx="69" cy="41" r="4"/><circle cx="43" cy="67" r="4"/><circle cx="71" cy="67" r="4"/></g><path d="M51 79q10 8 20-1" stroke="#4f2774" stroke-width="6" fill="none" stroke-linecap="round"/></g>`,
    angst: `<g filter="url(#shadow-angst)"><path d="M38 35 24 4q-7-5-6 8l8 42M82 35 97 4q7-5 5 9l-8 42" fill="#d93a3d" stroke="#8d2330" stroke-width="3"/><path d="M31 95 18 109M88 95l13 14M30 63 7 73M90 63l23 10" stroke="#d93a3d" stroke-width="9" stroke-linecap="round"/><ellipse cx="60" cy="72" rx="31" ry="35" fill="#e87828"/><ellipse cx="60" cy="43" rx="33" ry="28" fill="url(#g-angst)" stroke="#d29b1f" stroke-width="2"/><ellipse cx="46" cy="40" rx="8" ry="10" fill="#eadbff"/><ellipse cx="74" cy="40" rx="8" ry="10" fill="#eadbff"/><circle cx="46" cy="42" r="4" fill="#6d2e83"/><circle cx="74" cy="42" r="4" fill="#6d2e83"/><path d="M53 51 60 46 67 51 60 60z" fill="#207fb3"/><path d="M45 64q15 9 30 0" stroke="#813226" stroke-width="4" fill="none"/><path d="M44 87q16 7 32 0" stroke="#c95820" stroke-width="3" fill="none"/></g>`,
    teufel: `<g filter="url(#shadow-teufel)"><path d="M35 32 14 3 25 37M85 31l22-28-12 37" fill="#ef9e87" stroke="#b65359" stroke-width="3"/><path d="M18 12 28 25M93 25l10-13" stroke="#84405d" stroke-width="3"/><path d="m59 15 9 8 13-5 4 12 14 2-4 13 11 9-9 10 6 12-12 6 1 14-14 1-7 11-12-7-12 7-7-11-14-1 1-14-12-6 6-12-9-10 11-9-4-13 14-2 4-12 13 5z" fill="url(#g-teufel)" stroke="#a94c16" stroke-width="2"/><path d="m42 45 18-13 19 13 10 21-15 27H46L31 66z" fill="#91c949"/><path d="M31 64 13 76M88 64l20 12M39 90 23 12 21-12" stroke="#6a3d25" stroke-width="8" stroke-linecap="round"/><ellipse cx="43" cy="56" rx="10" ry="12" fill="#f5ebc3" stroke="#4c2b21" stroke-width="5"/><ellipse cx="76" cy="56" rx="10" ry="12" fill="#f5ebc3" stroke="#4c2b21" stroke-width="5"/><circle cx="43" cy="57" r="4"/><circle cx="76" cy="57" r="4"/><path d="M40 72 49 65l10 7 10-7 10 7-10 14-10-7-10 7z" fill="#153d2d"/><path d="m47 70 4 8 5-8m8 0 4 8 5-8" fill="#fff"/></g>`,
    abriss: `<g filter="url(#shadow-abriss)"><path d="M36 72 23 82M83 70l13 10" stroke="#6f3a24" stroke-width="8" stroke-linecap="round"/><path d="M22 36Q31 13 59 12t39 24l-8 42H30z" fill="url(#g-abriss)" stroke="#761b36" stroke-width="3"/><path d="M38 37q21-20 44 0l-4 33H42z" fill="#f6cf32"/><g fill="#fff7a4" stroke="#7c4c22" stroke-width="3"><circle cx="48" cy="43" r="8"/><circle cx="70" cy="41" r="8"/><circle cx="60" cy="61" r="8"/></g><g fill="#5b341f"><circle cx="49" cy="44" r="3"/><circle cx="69" cy="42" r="3"/><circle cx="60" cy="62" r="3"/></g><path d="M52 75q9 7 18 0" stroke="#6f3128" stroke-width="4" fill="none"/><path d="M60 12V1h12v17" stroke="#e9b52f" stroke-width="7"/><path d="M72 79q17 7 9 23" stroke="#21945e" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M81 101q9-7 16 1" stroke="#31584d" stroke-width="4"/><circle cx="102" cy="105" r="12" fill="#39444d" stroke="#20272d" stroke-width="3"/><path d="m102 89 3 8 8-3-4 8 8 3-8 3 4 8-8-3-3 8-3-8-8 3 4-8-8-3 8-3-4-8 8 3z" fill="#596771"/></g>`,
    ghosty: `<g filter="url(#shadow-ghosty)"><ellipse cx="60" cy="91" rx="38" ry="13" fill="#672e8c"/><path d="M31 55 10 35M89 55l21-20M31 65 7 69M89 65l24 4" stroke="#65bd56" stroke-width="8" stroke-linecap="round"/><path d="M37 60 20 85M83 60l17 25" stroke="#257bbc" stroke-width="9" stroke-linecap="round"/><path d="M30 54Q31 20 60 14q29 6 30 40L80 85H40z" fill="url(#g-ghosty)" stroke="#7b2544" stroke-width="3"/><ellipse cx="47" cy="42" rx="9" ry="11" fill="#ffbe37"/><ellipse cx="73" cy="42" rx="9" ry="11" fill="#ffbe37"/><circle cx="47" cy="43" r="4"/><circle cx="73" cy="43" r="4"/><path d="m43 52 17 11 17-11-5 14 5 13-17-10-17 10 5-13z" fill="#20232b"/><path d="m39 29 8 9 7-12m12 0 7 12 8-9" fill="#28272f"/><path d="M27 91h66" stroke="#9b65ca" stroke-width="4" stroke-linecap="round"/></g>`,
    pommes: `<g filter="url(#shadow-pommes)"><path d="M30 39 22 5l11 12 3-16 10 16 7-17 7 18 10-16 3 17 14-12-7 34" fill="#d93435"/><path d="M28 35h64l-7 59H35z" fill="url(#g-pommes)" stroke="#bd7b10" stroke-width="3"/><path d="M32 57Q42 43 60 47q17-4 28 10l-6 31H38z" fill="#ffe246"/><path d="M31 60 11 71M89 60l20 11M44 93l-7 16M76 93l7 16" stroke="#2373b8" stroke-width="9" stroke-linecap="round"/><ellipse cx="47" cy="59" rx="8" ry="10" fill="#f1d8ff"/><ellipse cx="73" cy="59" rx="8" ry="10" fill="#f1d8ff"/><circle cx="47" cy="60" r="4" fill="#7d3186"/><circle cx="73" cy="60" r="4" fill="#7d3186"/><path d="M38 72q22 19 44 0l-4 22H42z" fill="#b82f32"/><path d="M46 77q14 10 28 0" stroke="#fff0c1" stroke-width="4" fill="none"/><path d="M30 108h60" stroke="#5d2f86" stroke-width="9" stroke-linecap="round"/></g>`,
    vampb: `<g filter="url(#shadow-vampb)"><path d="M28 96 19 63 34 45 86 45l16 18-10 33-19-9-13 13-14-13z" fill="#17191d"/><path d="M24 64 5 48l8 30M96 64l19-16-8 30" fill="#cb2f36"/><path d="m59 7 9 9 14-5 4 14 14 4-6 13 11 10-12 9 4 14-14 2-8 13-13-8-12 8-8-13-14-2 4-14-12-9 11-10-6-13 14-4 4-14 14 5z" fill="url(#g-vampb)" stroke="#245b35" stroke-width="2"/><path d="M85 18 104 4l-2 21" fill="#a96bc7" stroke="#5d3483" stroke-width="2"/><path d="M91 12 99 20" stroke="#e33c4c" stroke-width="3"/><ellipse cx="45" cy="39" rx="9" ry="11" fill="#ffec55"/><ellipse cx="74" cy="39" rx="9" ry="11" fill="#ffec55"/><circle cx="45" cy="41" r="4"/><circle cx="74" cy="41" r="4"/><path d="M39 57q21 18 42 0-3 26-21 26T39 57" fill="#70338c"/><path d="m44 60 6 12 5-11m21-1-6 12-5-11" fill="#fff"/><path d="M37 82h46" stroke="#69452d" stroke-width="8"/><g fill="#b8d76c" stroke="#334b2e" stroke-width="2"><circle cx="43" cy="82" r="7"/><circle cx="60" cy="82" r="7"/><circle cx="77" cy="82" r="7"/></g><path d="M40 81h6m-3-3v6m14-3h6m-3-3v6m14-3h6m-3-3v6" stroke="#334b2e" stroke-width="2"/></g>`,
    hypno: `<g filter="url(#shadow-hypno)"><path d="M34 38 18 10M48 33 44 3M72 33 79 4M87 39l17-25" stroke="#62b44c" stroke-width="7" stroke-linecap="round"/><g fill="#ffe13f" stroke="#b89218" stroke-width="2"><circle cx="18" cy="10" r="8"/><circle cx="44" cy="4" r="7"/><circle cx="79" cy="6" r="7"/><circle cx="104" cy="14" r="8"/></g><path d="M42 81 33 108M78 81l9 27" stroke="#244eaa" stroke-width="8" stroke-linecap="round"/><circle cx="31" cy="108" r="10" fill="#f5d735"/><circle cx="89" cy="108" r="10" fill="#f5d735"/><path d="M25 108q6-8 12 0-6 8-12 0m58 0q6-8 12 0-6 8-12 0" fill="none" stroke="#5c3590" stroke-width="3"/><path d="M30 64 12 78M90 64l18 14" stroke="#8c4a31" stroke-width="8" stroke-linecap="round"/><path d="M31 59h58l-5 31H36z" fill="#f0b52d"/><path d="M60 59h29l-5 31H60z" fill="#5bc0da"/><ellipse cx="60" cy="50" rx="34" ry="30" fill="url(#g-hypno)" stroke="#163e7e" stroke-width="2"/><ellipse cx="47" cy="47" rx="8" ry="10" fill="#e6f4a1"/><ellipse cx="73" cy="47" rx="8" ry="10" fill="#e6f4a1"/><circle cx="47" cy="49" r="4" fill="#202530"/><circle cx="73" cy="49" r="4" fill="#202530"/><path d="M43 64q17 13 34 0" stroke="#673a91" stroke-width="8" fill="none" stroke-linecap="round"/></g>`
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

function addBattleLog(text, tone = '') {
  const log = $('#battle-log');
  const item = document.createElement('li');
  item.className = tone;
  item.textContent = text;
  log.prepend(item);
  while (log.children.length > 6) log.lastElementChild.remove();
}

function renderEffects() {
  const effects = [];
  if (state.burnTurns > 0) effects.push(`<span class="effect-chip danger">🔥 Feuer: ${state.burnTurns}</span>`);
  if (state.enemyWeakTurns > 0) effects.push(`<span class="effect-chip good">↓ Gegner schwach: ${state.enemyWeakTurns}</span>`);
  if (state.enemyStunned > 0) effects.push(`<span class="effect-chip good">✦ Gegner gestoppt: ${state.enemyStunned}</span>`);
  if (state.dodge) effects.push('<span class="effect-chip good">↗ In Sicherheit</span>');
  if (state.exposedHits > 0) effects.push(`<span class="effect-chip good">◎ Schwachstelle: ${state.exposedHits}</span>`);
  if (state.zombieTurns > 0) effects.push(`<span class="effect-chip good">☠ Zombie-Helfer: ${state.zombieTurns}</span>`);
  if (state.enemyCharged) effects.push('<span class="effect-chip danger">! Schwerer Angriff</span>');
  $('#battle-effects').innerHTML = effects.join('');
}

function updateBattleUi() {
  $('#player-health-text').textContent = Math.max(0, state.playerHealth);
  $('#enemy-health-text').textContent = Math.max(0, state.enemyHealth);
  $('#player-health-bar').style.width = `${Math.max(0, state.playerHealth)}%`;
  $('#enemy-health-bar').style.width = `${Math.max(0, state.enemyHealth / state.enemyMaxHealth * 100)}%`;
  attackButton.disabled = state.busy;
  superButton.disabled = state.busy || state.cooldownLeft > 0;
  $('#cooldown-text').textContent = state.cooldownLeft > 0 ? `${state.cooldownLeft}s` : '';
  renderEffects();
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

function hitEnemy(baseDamage, attackName) {
  let damage = baseDamage;
  let suffix = '';
  if (state.exposedHits > 0) {
    damage += 8;
    state.exposedHits -= 1;
    suffix = ' + Schwachstelle';
  }
  damageEnemy(damage, `${attackName}: −${damage}`);
  addBattleLog(`${attackName}${suffix}: ${damage} Schaden.`, 'player');
  return damage;
}

function zombieAssist() {
  if (state.zombieTurns <= 0 || state.enemyHealth <= 0) return;
  state.zombieTurns -= 1;
  damageEnemy(8, 'Zombie-Helfer: −8');
  addBattleLog('Der gerufene Zombie greift zusätzlich an: 8 Schaden.', 'effect');
}

function enemyTurn() {
  if (state.enemyHealth <= 0) return finishBattle(true);

  setTimeout(() => {
    if (state.burnTurns > 0) {
      state.burnTurns -= 1;
      damageEnemy(state.burnDamage, `Feuer: −${state.burnDamage}`);
      addBattleLog(`Das Feuer brennt weiter: ${state.burnDamage} Schaden.`, 'effect');
      if (state.enemyHealth <= 0) return finishBattle(true);
    }

    if (state.enemyStunned > 0) {
      state.enemyStunned -= 1;
      state.busy = false;
      showMessage('Der Gegner setzt aus!');
      addBattleLog('Der Gegner kann sich nicht bewegen und setzt aus.', 'effect');
      updateBattleUi();
      return;
    }

    if (state.dodge) {
      state.dodge = false;
      state.busy = false;
      showMessage('Sicher ausgewichen!');
      addBattleLog('Die Figur ist in Sicherheit. Der Angriff geht daneben.', 'effect');
      updateBattleUi();
      return;
    }

    if (!state.enemyCharged && state.turn > 1 && Math.random() < 0.22) {
      state.enemyCharged = true;
      state.busy = false;
      showMessage('Achtung: Schattensturm!');
      addBattleLog('Der Gegner lädt einen schweren Schattensturm auf.', 'enemy');
      updateBattleUi();
      return;
    }

    const attacks = [
      { name: 'Schattenhieb', damage: 9 + Math.floor(Math.random() * 6) },
      { name: 'Dunkelwelle', damage: 11 + Math.floor(Math.random() * 6) },
      { name: 'Krallenstoß', damage: 8 + Math.floor(Math.random() * 8) }
    ];
    const attack = state.enemyCharged
      ? { name: 'Schattensturm', damage: 21 + Math.floor(Math.random() * 6) }
      : attacks[Math.floor(Math.random() * attacks.length)];
    state.enemyCharged = false;
    const damage = state.enemyWeakTurns > 0 ? Math.ceil(attack.damage / 2) : attack.damage;
    if (state.enemyWeakTurns > 0) state.enemyWeakTurns -= 1;
    state.playerHealth = Math.max(0, state.playerHealth - damage);
    animateHit('#player-avatar');
    showMessage(`${attack.name}: −${damage}`);
    addBattleLog(`${attack.name}: ${damage} Schaden.`, 'enemy');
    state.busy = false;
    updateBattleUi();
    if (state.playerHealth <= 0) finishBattle(false);
  }, 650);
}

function normalAttack() {
  if (state.busy) return;
  state.busy = true;
  state.turn += 1;
  const character = selectedCharacter();
  const roll = Math.floor(Math.random() * 5);

  if (character.id === 'michael') {
    hitEnemy(character.damage + roll, character.attack);
    const healed = Math.min(5, 100 - state.playerHealth);
    state.playerHealth += healed;
    if (healed) addBattleLog(`Vampirbiss gibt ${healed} Leben zurück.`, 'effect');
  } else if (character.id === 'boxi') {
    hitEnemy(14 + roll, `${character.attack} (2 Treffer)`);
  } else if (character.id === 'angst') {
    hitEnemy(13 + roll, character.attack);
    state.enemyWeakTurns = Math.max(state.enemyWeakTurns, 2);
    addBattleLog('Der Angstschrei halbiert die nächsten zwei Gegenangriffe.', 'effect');
  } else if (character.id === 'teufel') {
    hitEnemy(13 + roll, character.attack);
    state.burnTurns = Math.max(state.burnTurns, 3);
    state.burnDamage = Math.max(state.burnDamage, 5);
    addBattleLog('Feuerspucke setzt den Gegner für drei Runden in Brand.', 'effect');
  } else if (character.id === 'abriss') {
    hitEnemy(18 + roll, character.attack);
  } else if (character.id === 'ghosty') {
    hitEnemy(11 + roll, character.attack);
    state.burnTurns = Math.max(state.burnTurns, 3);
    state.burnDamage = Math.max(state.burnDamage, 4);
    addBattleLog('Die Fackel brennt drei Runden weiter.', 'effect');
  } else if (character.id === 'pommes') {
    hitEnemy(20 + roll, character.attack);
  } else if (character.id === 'vampb') {
    hitEnemy(18 + roll, `${character.attack} (3 Schwarmtreffer)`);
  } else {
    hitEnemy(character.damage + roll, character.attack);
  }

  zombieAssist();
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
  state.turn += 1;
  const character = selectedCharacter();

  if (character.id === 'michael') {
    hitEnemy(28, character.super);
    state.dodge = true;
    addBattleLog('Michael fliegt hoch: Der nächste Gegenangriff verfehlt ihn.', 'effect');
  } else if (character.id === 'boxi') {
    hitEnemy(32, `${character.super} (4 Blatttreffer)`);
    state.enemyWeakTurns = Math.max(state.enemyWeakTurns, 2);
    addBattleLog('Der Blätterregen schwächt den Gegner für zwei Runden.', 'effect');
  } else if (character.id === 'angst') {
    hitEnemy(12, character.super);
    state.dodge = true;
    addBattleLog('Mr. Angst Hase teleportiert sich vor dem Gegenangriff weg.', 'effect');
  } else if (character.id === 'teufel') {
    hitEnemy(34, character.super);
    state.burnTurns = Math.max(state.burnTurns, 2);
    state.burnDamage = Math.max(state.burnDamage, 7);
    addBattleLog('Der Teufelsball hinterlässt besonders starkes Feuer.', 'effect');
  } else if (character.id === 'abriss') {
    hitEnemy(40, character.super);
    state.enemyStunned = Math.max(state.enemyStunned, 1);
    addBattleLog('Der Abriss-Salto wirft den Gegner um: Er setzt einmal aus.', 'effect');
  } else if (character.id === 'ghosty') {
    hitEnemy(18, character.super);
    state.exposedHits = 2;
    addBattleLog('Ghosty findet die Spur: Die nächsten zwei Treffer treffen eine Schwachstelle.', 'effect');
  } else if (character.id === 'pommes') {
    hitEnemy(42, `${character.super} (6 × 7)`);
    state.enemyStunned = Math.max(state.enemyStunned, 1);
    addBattleLog('Sechs Explosiv-Pommes verwirren den Gegner.', 'effect');
  } else if (character.id === 'vampb') {
    hitEnemy(24, character.super);
    state.zombieTurns = 3;
    addBattleLog('Ein starker Zombie hilft bei den nächsten drei Angriffen.', 'effect');
  } else if (character.id === 'hypno') {
    hitEnemy(18, character.super);
    state.enemyStunned = 2;
    addBattleLog('Hypnose kontrolliert den Gegner zehn Sekunden lang: zwei Züge fallen aus.', 'effect');
  }

  startCooldown(character.cooldown);
  enemyTurn();
}

function startBattle() {
  clearInterval(state.cooldownTimer);
  state.playerHealth = 100;
  state.enemyMaxHealth = selectedCharacter().rarity === 'Legendär' ? 125 : selectedCharacter().rarity === 'Episch' ? 115 : 105;
  state.enemyHealth = state.enemyMaxHealth;
  state.busy = false;
  state.dodge = false;
  state.enemyStunned = 0;
  state.burnTurns = 0;
  state.burnDamage = 0;
  state.enemyWeakTurns = 0;
  state.exposedHits = 0;
  state.zombieTurns = 0;
  state.enemyCharged = false;
  state.turn = 0;
  state.cooldownLeft = 0;
  const character = selectedCharacter();
  $('#player-name').textContent = character.name;
  $('#player-avatar').innerHTML = avatarSvg(character);
  $('#attack-name').textContent = character.attack;
  $('#super-name').textContent = character.super;
  selectScreen.hidden = true;
  battleScreen.hidden = false;
  resultDialog.hidden = true;
  $('#battle-log').innerHTML = '';
  updateBattleUi();
  showMessage('Kampf!');
  addBattleLog(`${character.name} betritt den dunklen Flur.`, 'player');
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
