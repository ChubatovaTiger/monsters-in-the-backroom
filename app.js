const arena = document.querySelector('#arena');
const target = document.querySelector('#target');
const message = document.querySelector('#message');
const startButton = document.querySelector('#start');
const scoreView = document.querySelector('#score');
const bestView = document.querySelector('#best');
const timeView = document.querySelector('#time');
const exportButton = document.querySelector('#export-save');
const importButton = document.querySelector('#import-save');
const saveFileInput = document.querySelector('#save-file');
const saveStatus = document.querySelector('#save-status');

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
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('scores', 'readwrite');
    transaction.objectStore('scores').put(value, 'best');
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

function makeSaveData() {
  return {
    version: 1,
    game: 'monsters-in-the-backroom',
    best: Number(bestView.textContent) || 0,
    exportedAt: new Date().toISOString()
  };
}

async function exportSave() {
  const contents = JSON.stringify(makeSaveData(), null, 2);
  const file = new File([contents], 'monsters-backroom-save.json', { type: 'application/json' });

  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ title: 'Monsters in the backroom — сохранение', files: [file] });
      saveStatus.textContent = 'Сохранение передано.';
      return;
    }

    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
    saveStatus.textContent = 'Файл сохранения скачан.';
  } catch (error) {
    if (error.name !== 'AbortError') saveStatus.textContent = 'Не удалось сохранить файл.';
  }
}

async function importSave(file) {
  try {
    const data = JSON.parse(await file.text());
    const validBest = Number.isInteger(data.best) && data.best >= 0;
    if (data.version !== 1 || data.game !== 'monsters-in-the-backroom' || !validBest) {
      throw new Error('Invalid save');
    }

    await saveBest(data.best);
    bestView.textContent = data.best;
    saveStatus.textContent = `Сохранение загружено. Рекорд: ${data.best}`;
  } catch {
    saveStatus.textContent = 'Этот файл не похож на сохранение игры.';
  } finally {
    saveFileInput.value = '';
  }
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
exportButton.addEventListener('click', exportSave);
importButton.addEventListener('click', () => saveFileInput.click());
saveFileInput.addEventListener('change', () => {
  const [file] = saveFileInput.files;
  if (file) importSave(file);
});

getBest().then((best) => { bestView.textContent = best; });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
