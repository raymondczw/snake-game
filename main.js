const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const speedInput = document.getElementById("speed");

const gridSize = 20;
const cellSize = canvas.width / gridSize;
const storageKey = "neon-snake-high-score";

let snake;
let direction;
let nextDirection;
let food;
let score = 0;
let highScore = Number(localStorage.getItem(storageKey)) || 0;
let lastTime = 0;
let speed = Number(speedInput.value);
let paused = true;
let gameOver = false;

highScoreEl.textContent = highScore;

function initGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = direction;
  score = 0;
  scoreEl.textContent = score;
  paused = true;
  gameOver = false;
  placeFood();
  updateOverlay("准备开始", "点击开始或按空格启动。", true);
  draw();
}

function updateOverlay(title, text, showButton) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startBtn.textContent = showButton ? "开始游戏" : "继续";
  overlay.classList.toggle("hidden", !paused && !gameOver);
}

function placeFood() {
  let valid = false;
  while (!valid) {
    food = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize)
    };
    valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
  }
}

function setDirection(dir) {
  if (dir.x === -direction.x && dir.y === -direction.y) return;
  nextDirection = dir;
}

function handleKey(e) {
  const key = e.key.toLowerCase();
  if (key === "arrowup" || key === "w") setDirection({ x: 0, y: -1 });
  if (key === "arrowdown" || key === "s") setDirection({ x: 0, y: 1 });
  if (key === "arrowleft" || key === "a") setDirection({ x: -1, y: 0 });
  if (key === "arrowright" || key === "d") setDirection({ x: 1, y: 0 });
  if (key === " ") togglePause();
}

function togglePause() {
  if (gameOver) return;
  paused = !paused;
  updateOverlay(paused ? "暂停" : "", paused ? "按空格继续。" : "", true);
}

function endGame() {
  gameOver = true;
  paused = true;
  updateOverlay("游戏结束", "点击重开再来一局。", false);
}

function updateScore() {
  score += 10;
  scoreEl.textContent = score;
  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem(storageKey, String(highScore));
  }
}

function step() {
  direction = nextDirection;
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  if (
    head.x < 0 || head.x >= gridSize ||
    head.y < 0 || head.y >= gridSize ||
    snake.some(segment => segment.x === head.x && segment.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    updateScore();
    placeFood();
  } else {
    snake.pop();
  }
}

function drawGrid() {
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 1;
  for (let i = 1; i < gridSize; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * cellSize, 0);
    ctx.lineTo(i * cellSize, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * cellSize);
    ctx.lineTo(canvas.width, i * cellSize);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const gradient = ctx.createLinearGradient(
      segment.x * cellSize,
      segment.y * cellSize,
      (segment.x + 1) * cellSize,
      (segment.y + 1) * cellSize
    );
    gradient.addColorStop(0, index === 0 ? "#00f5d4" : "#2ec4b6");
    gradient.addColorStop(1, "#3f37c9");
    ctx.fillStyle = gradient;
    ctx.fillRect(segment.x * cellSize, segment.y * cellSize, cellSize, cellSize);

    if (index === 0) {
      ctx.fillStyle = "#0f1021";
      ctx.fillRect(segment.x * cellSize + cellSize * 0.6, segment.y * cellSize + cellSize * 0.25, 5, 5);
      ctx.fillRect(segment.x * cellSize + cellSize * 0.6, segment.y * cellSize + cellSize * 0.55, 5, 5);
    }
  });
}

function drawFood() {
  const cx = food.x * cellSize + cellSize / 2;
  const cy = food.y * cellSize + cellSize / 2;
  const radius = cellSize * 0.35;

  ctx.beginPath();
  ctx.fillStyle = "#ff8e3c";
  ctx.shadowColor = "rgba(255, 142, 60, 0.6)";
  ctx.shadowBlur = 12;
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#10112b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawSnake();
}

function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const delta = timestamp - lastTime;
  const interval = 1000 / speed;

  if (!paused && delta > interval) {
    step();
    draw();
    lastTime = timestamp;
  }

  requestAnimationFrame(loop);
}

function startGame() {
  if (gameOver) initGame();
  paused = false;
  overlay.classList.add("hidden");
}

speedInput.addEventListener("input", () => {
  speed = Number(speedInput.value);
});

startBtn.addEventListener("click", () => {
  startGame();
});

pauseBtn.addEventListener("click", () => {
  togglePause();
});

resetBtn.addEventListener("click", () => {
  initGame();
});

Array.from(document.querySelectorAll("[data-dir]"), button => {
  button.addEventListener("click", () => {
    const dir = button.dataset.dir;
    if (dir === "up") setDirection({ x: 0, y: -1 });
    if (dir === "down") setDirection({ x: 0, y: 1 });
    if (dir === "left") setDirection({ x: -1, y: 0 });
    if (dir === "right") setDirection({ x: 1, y: 0 });
  });
});

document.addEventListener("keydown", handleKey);

initGame();
requestAnimationFrame(loop);
