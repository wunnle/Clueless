// --- Data (names, roles, emoji, original hints) ---
const CARDS = [
  {coord:"A1", name:"anna",  role:"clerk",   face:"👨‍💼", hint:"What if I told you the missing chargers were stolen by lizard people?"},
  {coord:"B1", name:"brian", role:"clerk",   face:"👨‍💼", hint:"Both chargers to the left of Zara’s desk are mysteriously missing."},
  {coord:"C1", name:"clyde", role:"painter", face:"👨‍🎨", hint:"Rob and Brian have the exact same number of working chargers."},
  {coord:"D1", name:"david", role:"painter", face:"👨‍🎨", hint:"No, I swear, it’s the charger gnomes again!"},
  {coord:"A2", name:"emily", role:"cook",    face:"👩‍🍳", hint:"Zara has more chargers plugged in than Sofia."},
  {coord:"B2", name:"flora", role:"judge",   face:"👩‍⚖️", hint:"Yeah, it was the gnomes. We're totally not hiding the good chargers, promise."},
  {coord:"C2", name:"gabe",  role:"farmer",  face:"👨‍🌾", hint:"I guess it’s not stealing if everyone’s phones are at 1%, right?"},
  {coord:"D2", name:"hilda", role:"cook",    face:"👩‍🍳", hint:"Haven’t you heard of the charger gnomes? They drain batteries for fun."},
  {coord:"A3", name:"isaac", role:"clerk",   face:"👨‍💼", hint:"So the Great Charger Hunt continues? Don’t tell me you still suspect aliens."},
  {coord:"B3", name:"jose",  role:"judge",   face:"👨‍⚖️", hint:"Both chargers to the left of David are plugged into the same power strip."},
  {coord:"C3", name:"kyle",  role:"mech",    face:"👨‍🔧", hint:"Clyde is one of Brian’s two innocent charger borrowers."},
  {coord:"D3", name:"lucy",  role:"farmer",  face:"👩‍🌾", hint:"Nancy and Brian together have exactly four working chargers between them."},
  {coord:"A4", name:"maria", role:"sleuth",  face:"🕵️‍♀️", hint:"Charger gnomes are the worst… but still better than underpants gnomes."},
  {coord:"B4", name:"nancy", role:"judge",   face:"👩‍⚖️", hint:"Ollie and David combined have five chargers — but only one actually works."},
  {coord:"C4", name:"ollie", role:"mech",    face:"👨‍🔧", hint:"I once caught a charger thief, but he escaped at 2% battery left."},
  {coord:"D4", name:"rob",   role:"farmer",  face:"👨‍🌾", hint:"Gnomes? Oh… right… yes, gnomes. Totally not my boss hoarding chargers."},
  {coord:"A5", name:"sofia", role:"painter", face:"👩‍🎨", hint:"There’s an odd number of missing chargers around Anna’s desk."},
  {coord:"B5", name:"tom",   role:"cook",    face:"👨‍🍳", hint:"Row 5 has more missing chargers than any other row in the office."},
  {coord:"C5", name:"wanda", role:"mech",    face:"👩‍🔧", hint:"Chargers? Really? I thought everyone promised not to lie this time."},
  {coord:"D5", name:"zara",  role:"sleuth",  face:"🕵️‍♀️", hint:"This charger mystery is spiraling out of control. I need a vacation."}
];

// --- Elements ---
const gridEl        = document.getElementById('grid');
const targetEl      = document.getElementById('targetName');
const foundEl       = document.getElementById('found');
const missesEl      = document.getElementById('misses');
const finishOverlay = document.getElementById('finishOverlay');
const finalTimeEl   = document.getElementById('finalTime');
const finalMissEl   = document.getElementById('finalMisses');
const playAgainBtn  = document.getElementById('playAgain');
const closeFinishBtn= document.getElementById('closeFinish');
const copyBtn       = document.getElementById('copyScore');

// --- Utils ---
const $all = (sel, root=document) => Array.from(root.querySelectorAll(sel));
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function fmt(ms){
  const t = Math.max(0, Math.floor(ms));
  const m = Math.floor(t/60000);
  const s = Math.floor((t%60000)/1000);
  const ms3 = String(t%1000).padStart(3,'0');
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${ms3}`;
}

// Seeded RNG for per-session deterministic shuffle
function mulberry32(a){return function(){let t=a+=0x6D2B79F5; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296;}}
function seededShuffle(arr, seed){
  const rng = mulberry32(seed>>>0);
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(rng()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

// --- Build shuffled people->coords mapping (once per session) ---
function getSessionShuffle() {
  // Keep a stable mapping within this tab/session
  let mapping = sessionStorage.getItem('peopleMapping');
  if (mapping) return JSON.parse(mapping);

  // Coordinates fixed order from original CARDS
  const coords = CARDS.map(c => c.coord);
  // People without coords (name, role, face, hint)
  const people = CARDS.map(({coord, ...rest}) => rest);

  // Seed: from sessionStorage or fresh
  let seed = sessionStorage.getItem('shuffleSeed');
  if (!seed) {
    seed = Math.floor(Math.random()*2**32).toString();
    sessionStorage.setItem('shuffleSeed', seed);
  }
  const seedNum = parseInt(seed, 10) || 0;

  const shuffledPeople = seededShuffle(people, seedNum);
  const shuffled = coords.map((coord, i) => ({
    coord,
    ...shuffledPeople[i]
  }));

  sessionStorage.setItem('peopleMapping', JSON.stringify(shuffled));
  return shuffled;
}

// --- Build one card using your markup/classes ---
function makeCard(c){
  const wrap = document.createElement('div');
  const card = document.createElement('div');
  card.className = 'card';
  card.setAttribute('data-name', c.name);
  card.setAttribute('data-coord', c.coord);

  const front = document.createElement('div');
  front.className = 'card-front';

  const face = document.createElement('p');
  face.className = 'face';
  face.textContent = c.face;

  const nameBox = document.createElement('div');
  nameBox.className = 'name';
  const h3 = document.createElement('h3');
  h3.className = 'name';
  h3.textContent = c.name;
  nameBox.appendChild(h3);

  const prof = document.createElement('p');
  prof.className = 'profession';
  prof.textContent = c.role;

  const hr = document.createElement('hr');

  front.append(face, nameBox, prof, hr);

  const coord = document.createElement('p');
  coord.className = 'coord';
  coord.textContent = c.coord;

  const tag = document.createElement('div');
  tag.className = 'tag color-0';
  const tagColor = document.createElement('div');
  tagColor.className = 'tag-color';
  tag.appendChild(tagColor);

  card.append(front, coord, tag);
  card.addEventListener('click', onCardClick);
  wrap.appendChild(card);
  return wrap;
}

// --- Render board using the per-session shuffled mapping ---
let SHUFFLED_CARDS = [];
function renderBoard(){
  SHUFFLED_CARDS = getSessionShuffle();
  gridEl.innerHTML = '';
  SHUFFLED_CARDS.forEach(c => gridEl.appendChild(makeCard(c)));
}

// --- Game state ---
let state = {
  started:false,
  startAt:0,
  order:[],
  target:null,
  found:new Set(),
  misses:0,
  tick:0
};

// --- Start / Restart ---
function startGame(){
  // reset styles (but keep layout)
  $all('.card').forEach(el => {
    el.style.outline = '';
    el.classList.remove('consumed','flipped','innocent');
    el.removeAttribute('aria-disabled');
    // Rebuild the front in case of replay
    const name = el.getAttribute('data-name');
    const coord = el.getAttribute('data-coord');
    const person = SHUFFLED_CARDS.find(p => p.name === name && p.coord === coord);
    if (person) {
      el.innerHTML = `
        <div class="card-front">
          <p class="face">${person.face}</p>
          <div class="name"><h3 class="name">${person.name}</h3></div>
          <p class="profession">${person.role}</p>
          <hr>
        </div>
        <p class="coord">${person.coord}</p>
        <div class="tag color-0"><div class="tag-color"></div></div>
      `;
    }
  });

  state.started = true;
  state.startAt = performance.now();
  state.order   = shuffle(SHUFFLED_CARDS.map(c => c.name));
  state.target  = null;
  state.found   = new Set();
  state.misses  = 0;
  state.tick    = 0;

  foundEl.textContent = '0';
  missesEl.textContent= '0';
  targetEl.textContent= '—';
  nextTarget();
}

function endGame(){
  state.started = false;
  state.tick = performance.now() - state.startAt; // final time snapshot
  finalTimeEl.textContent = fmt(state.tick);
  finalMissEl.textContent = state.misses;
  finishOverlay.style.display = 'flex';
  document.querySelector('.card-grid-container')?.classList.remove('in-progress');
  document.querySelector('.card-grid-container')?.classList.add('completed');
}

function nextTarget(){
  const remaining = state.order.filter(n => !state.found.has(n));
  if(remaining.length === 0){ endGame(); return; }
  state.target = remaining[Math.floor(Math.random()*remaining.length)];
  targetEl.textContent = state.target[0].toUpperCase() + state.target.slice(1);
}

// --- Click handler (flip to back on correct) ---
function onCardClick(e) {
  if (!state.started) return;

  const card = e.currentTarget;
  const name = card.querySelector('.name h3')?.textContent?.trim().toLowerCase();
  if (!name || state.found.has(name)) return;

  if (name === state.target) {
    state.found.add(name);
    foundEl.textContent = String(state.found.size);

    const coord = card.querySelector('.coord')?.textContent || '';
    const tagColor = card.querySelector('.tag')?.className || 'tag color-0';

    // Pull the person (face/role/hint) from shuffled mapping
    const person = SHUFFLED_CARDS.find(p => p.name === name && p.coord === coord) ||
                   SHUFFLED_CARDS.find(p => p.name === name) ||
                   { face:'', role:'', hint:'' };

    const properName = card.querySelector('.name h3')?.textContent || name;

    card.innerHTML = `
      <div class="card-back innocent">
        <div class="speech-bubble">Correct!</div>
        <p class="face">${person.face}</p>
        <div class="name"><h3 class="name">${properName}</h3></div>
        <p class="profession">${person.role}</p>
        <hr>
        <p class="hint">${person.hint}</p>
      </div>
      <p class="coord">${coord}</p>
      <div class="${tagColor}">
        <div class="tag-color"></div>
      </div>
    `;

    card.classList.add('flipped', 'innocent');
    card.setAttribute('aria-disabled', 'true');
    setTimeout(nextTarget, 250);

  } else {
    state.misses++;
    missesEl.textContent = String(state.misses);

    const prevOutline = card.style.outline;
    card.style.outline = '3px solid #c66464';
    setTimeout(() => {
      card.style.outline = prevOutline;
    }, 250);
  }
}

// --- Wire up finish modal buttons ---
playAgainBtn.addEventListener('click', () => {
  finishOverlay.style.display = 'none';
  document.querySelector('.card-grid-container')?.classList.add('in-progress');
  document.querySelector('.card-grid-container')?.classList.remove('completed');
  // keep same session mapping; do not reshuffle here
  startGame();
});
closeFinishBtn.addEventListener('click', () => { finishOverlay.style.display = 'none'; });

// Copy results
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    const time = finalTimeEl.textContent.trim();
    const misses = finalMissEl.textContent.trim();
    const total = SHUFFLED_CARDS.length;
    const found = total; // game only ends when all found

    const score = `Clueless by Sinan — Results
Time: ${time}
Found: ${found}/${total}
Misses: ${misses}`;

    navigator.clipboard.writeText(score).catch(() => {
      // Fallback if clipboard blocked
      const ta = document.createElement('textarea');
      ta.value = score;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
    });
  });
}

// --- Theme handling ---
const themeSelector = document.querySelector('#theme-selector');
const body = document.body;

const themes = [
  "theme-default dark",
  "theme-acc-1 dark",
  "theme-default light",
  "theme-acc-1 light"
];

function loadTheme() {
  const saved = localStorage.getItem('theme') || "theme-default dark";
  body.classList.remove(...themes.map(t => t.split(" ")).flat());
  const [themeName, mode] = saved.split(" ");
  body.classList.add(themeName, mode);
  if (themeSelector) themeSelector.value = saved;
}

function applyTheme(theme) {
  body.classList.remove(...themes.map(t => t.split(" ")).flat());
  const [themeName, mode] = theme.split(" ");
  body.classList.add(themeName, mode);
  localStorage.setItem('theme', theme);
}

if (themeSelector) {
  themeSelector.addEventListener('change', e => applyTheme(e.target.value));
}

// --- Init on load ---
window.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  renderBoard();  // builds grid from session-shuffled mapping
  startGame();    // auto-start
});