// --- Data (roles, emojis, quotes, coords) ---
const CARDS = [
  {coord:"A1", name:"anna",  role:"clerk",   face:"👨‍💼", hint:"What if I told you… the chargers were taken by lizard people?"},
  {coord:"B1", name:"brian", role:"clerk",   face:"👨‍💼", hint:"Both suspects to Zara’s left are totally plugged into this."},
  {coord:"C1", name:"clyde", role:"painter", face:"👨‍🎨", hint:"Rob and Brian drained the same number of chargers nearby."},
  {coord:"D1", name:"david", role:"painter", face:"👨‍🎨", hint:"No, I’m telling you… it’s the charger gnomes!"},
  {coord:"A2", name:"emily", role:"cook",    face:"👩‍🍳", hint:"Zara has more fully charged neighbors than Sofia."},
  {coord:"B2", name:"flora", role:"judge",   face:"👩‍⚖️", hint:"It was the gnomes, I swear! We’re not covering up any battery crimes."},
  {coord:"C2", name:"gabe",  role:"farmer",  face:"👨‍🌾", hint:"It’s not lying if the charger theory is hypothetical… right?"},
  {coord:"D2", name:"hilda", role:"cook",    face:"👩‍🍳", hint:"Haven’t you heard? Charger gnomes… they snack on USB-C cables!"},
  {coord:"A3", name:"isaac", role:"clerk",   face:"👨‍💼", hint:"So, the great charger hunt continues? Still ignoring the alien theory, huh?"},
  {coord:"B3", name:"jose",  role:"judge",   face:"👨‍⚖️", hint:"Both suspects left of David are shockingly well-connected."},
  {coord:"C3", name:"kyle",  role:"mech",    face:"👨‍🔧", hint:"Clyde’s one of Brian’s two innocent charging buddies."},
  {coord:"D3", name:"lucy",  role:"farmer",  face:"👩‍🌾", hint:"Nancy and Brian together have four fully charged friends."},
  {coord:"A4", name:"maria", role:"sleuth",  face:"🕵️‍♀️", hint:"Charger gnomes are the worst… right after underpants gnomes."},
  {coord:"B4", name:"nancy", role:"judge",   face:"👩‍⚖️", hint:"Ollie and David have five innocent chargers around them."},
  {coord:"C4", name:"ollie", role:"mech",    face:"👨‍🔧", hint:"I caught one once… but it fully charged and bolted!"},
  {coord:"D4", name:"rob",   role:"farmer",  face:"👨‍🌾", hint:"Gnomes? Nah, it was the boss who—oh. Right. Gnomes. Pesky cable thieves."},
  {coord:"A5", name:"sofia", role:"painter", face:"👩‍🎨", hint:"Anna’s surrounded by an odd number of dead batteries."},
  {coord:"B5", name:"tom",   role:"cook",    face:"👨‍🍳", hint:"Row 5’s got the most fully charged suspects in the case."},
  {coord:"C5", name:"wanda", role:"mech",    face:"👩‍🔧", hint:"Gnomes? Seriously? I thought we all agreed to tell the charging truth!"},
  {coord:"D5", name:"zara",  role:"sleuth",  face:"🕵️‍♀️", hint:"This charger case is spiraling out of control… I need a power nap."}
];

// --- Elements ---
const gridEl        = document.getElementById('grid');
const startBtn      = document.getElementById('startBtn');
const timerEl       = document.getElementById('timer');
const targetEl      = document.getElementById('targetName');
const foundEl       = document.getElementById('found');
const missesEl      = document.getElementById('misses');
const finishOverlay = document.getElementById('finishOverlay');
const finalTimeEl   = document.getElementById('finalTime');
const finalMissEl   = document.getElementById('finalMisses');
const playAgainBtn  = document.getElementById('playAgain');
const closeFinishBtn= document.getElementById('closeFinish');

// --- Utils ---
const $all = (sel, root=document) => Array.from(root.querySelectorAll(sel));
function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
function fmt(ms){ const t=Math.max(0,Math.floor(ms)); const m=Math.floor(t/60000); const s=Math.floor((t%60000)/1000); const ms3=String(t%1000).padStart(3,'0'); return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${ms3}`; }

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

// --- Render board ---
function renderBoard(){
  gridEl.innerHTML = '';
  CARDS.forEach(c => gridEl.appendChild(makeCard(c)));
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
  $all('.card').forEach(el => {
    el.style.outline = '';
    el.classList.remove('consumed');
    el.removeAttribute('aria-disabled');
  });

  state.started = true;
  state.startAt = performance.now();
  state.order   = shuffle(CARDS.map(c => c.name));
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

// --- Click handler ---
function onCardClick(e) {
  if (!state.started) return;

  const card = e.currentTarget;
  const name = card.querySelector('.name h3')?.textContent?.trim().toLowerCase();
  if (!name || state.found.has(name)) return;

  if (name === state.target) {
    state.found.add(name);
    foundEl.textContent = String(state.found.size);

    const face = card.querySelector('.face')?.textContent || '';
    const profession = card.querySelector('.profession')?.textContent || '';
    const coord = card.querySelector('.coord')?.textContent || '';
    const tagColor = card.querySelector('.tag')?.className || 'tag color-0';
    const hint = CARDS.find(c => c.name === name)?.hint || face;

    const properName = card.querySelector('.name h3')?.textContent || name;

    card.innerHTML = `
      <div class="card-back innocent">
        <div class="speech-bubble">Correct!</div>
        <p class="face">${face}</p>
        <div class="name"><h3 class="name">${properName}</h3></div>
        <p class="profession">${profession}</p>
        <hr>
        <p class="hint">${hint}</p>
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

const copyBtn = document.getElementById("copyScore");
const feedbackEl = document.getElementById("copyFeedback");

copyBtn.addEventListener("click", () => {
  const time = finalTime.textContent.trim();
  const misses = finalMisses.textContent.trim();
  const total = CARDS.length;
  const found = total - parseInt(misses, 10);

  const score = `⚡ Find The Name Results ⚡\n` +
                `Time: ${time}\n` +
                `✅ Found: ${found}/${total}\n` +
                `❌ Misses: ${misses}\n` +
                `Play at: https://clueless.wunnle.dev`;

  navigator.clipboard.writeText(score).then(() => {
    feedbackEl.style.display = "block";
    setTimeout(() => feedbackEl.style.display = "none", 1500);
  }).catch(() => {
    alert("Failed to copy results 😢");
  });
});

// --- Wire up ---
playAgainBtn.addEventListener('click', () => {
  finishOverlay.style.display = 'none';
  document.querySelector('.card-grid-container')?.classList.add('in-progress');
  document.querySelector('.card-grid-container')?.classList.remove('completed');
  startGame();
});
closeFinishBtn.addEventListener('click', () => { finishOverlay.style.display = 'none'; });

window.addEventListener('DOMContentLoaded', () => {
  renderBoard();
  startGame(); // ✅ auto-starts immediately
});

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
  body.className = saved;
  if (themeSelector) themeSelector.value = saved;
}

function applyTheme(theme) {
  body.classList.remove(...themes.map(t => t.split(" ")).flat());
  const [themeName, mode] = theme.split(" ");
  body.classList.add(themeName, mode);
  localStorage.setItem('theme', theme);
}

if (themeSelector) {
  themeSelector.addEventListener('change', e => {
    applyTheme(e.target.value);
  });
}

loadTheme();