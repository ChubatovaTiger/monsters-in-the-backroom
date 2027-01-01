const arena = document.querySelector('#arena');
const target = document.querySelector('#target');
const message = document.querySelector('#message');
const startButton = document.querySelector('#start');
const scoreView = document.querySelector('#score');
const bestView = document.querySelector('#best');
const timeView = document.querySelector('#time');

let score = 0;
let timeLeft = 10;
let timer;

function openStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('backroom-game', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('scores');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getBest() {
  const db = await openStore();
  return new Promise((resolve) => {
    const request = db.transaction('scores').objectStore('scores').get('best');
    request.onsuccess = () => resolve(request.result || 0);
    request.onerror = () => resolve(0);
  });
}

async function saveBest(value) {
  const db = await openStore();
  db.transaction('scores', 'readwrite').objectStore('scores').put(value, 'best');
}

function moveTarget() {
  const padding = 10;
  const maxX = arena.clientWidth - target.offsetWidth - padding * 2;
  const maxY = arena.clientHeight - target.offsetHeight - padding * 2;
  target.style.left = `${padding + Math.random() * maxX}px`;
  target.style.top = `${padding + Math.random() * maxY}px`;
}

async function finish() {
  clearInterval(timer);
  target.style.display = 'none';
  const oldBest = Number(bestView.textContent);
  if (score > oldBest) {
    bestView.textContent = score;
    await saveBest(score);
  }
  message.querySelector('p').textContent = `Готово! Твой счёт: ${score}`;
  startButton.textContent = 'Ещё раз';
  message.style.display = 'grid';
}

function start() {
  score = 0;
  timeLeft = 10;
  scoreView.textContent = score;
  timeView.textContent = timeLeft;
  message.style.display = 'none';
  target.style.display = 'block';
  moveTarget();
  clearInterval(timer);
  timer = setInterval(() => {
    timeLeft -= 1;
    timeView.textContent = timeLeft;
    if (timeLeft <= 0) finish();
  }, 1000);
}

target.addEventListener('pointerdown', () => {
  score += 1;
  scoreView.textContent = score;
  moveTarget();
});

startButton.addEventListener('click', start);

getBest().then((best) => { bestView.textContent = best; });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
