const bird = document.getElementById("bird");
const game = document.getElementById("game");
const scoreText = document.getElementById("score");
const bestScoreText = document.getElementById("bestScore");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreText = document.getElementById("finalScoreText");
const restartBtn = document.getElementById("restartBtn");

let birdY = 250;
let velocity = 0;
let gravity = 0.42;
let jumpStrength = -7.6;

let pipes = [];
let score = 0;
let gameRunning = false;
let gameStarted = false;
let canRestart = true;

let animationFrameId = null;
let pipeSpawner = null;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;
bestScoreText.textContent = "Best: " + bestScore;

function getGameWidth() {
  return game.clientWidth;
}

function getGameHeight() {
  return game.clientHeight;
}

function getGroundHeight() {
  return 30;
}

function getBirdSize() {
  return 44;
}

function getBirdX() {
  return 100;
}

function popScoreCards() {
  scoreText.classList.remove("score-pop");
  bestScoreText.classList.remove("score-pop");

  void scoreText.offsetWidth;
  void bestScoreText.offsetWidth;

  scoreText.classList.add("score-pop");
  bestScoreText.classList.add("score-pop");
}

function birdFlapJuice() {
  bird.classList.remove("flap-juice");
  void bird.offsetWidth;
  bird.classList.add("flap-juice");
}

function updateBestDisplay() {
  scoreText.textContent = "Score: " + score;
  bestScoreText.textContent = "Best: " + bestScore;
}

function setBirdIdle(isIdle) {
  if (isIdle) bird.classList.add("idle");
  else bird.classList.remove("idle");
}

function updateBird() {
  bird.style.top = birdY + "px";

  if (!gameRunning) return;

  const rotation = Math.max(-25, Math.min(90, velocity * 4));
  bird.style.transform = `rotate(${rotation}deg)`;
}

function resetBird() {
  birdY = Math.max(140, getGameHeight() * 0.42);
  velocity = 0;
  bird.style.transform = "rotate(0deg)";
  updateBird();
}

function clearPipes() {
  pipes.forEach((pipe) => {
    pipe.topPipe.remove();
    pipe.bottomPipe.remove();
  });
  pipes = [];
}

function createScoreParticles(x, y) {
  const colors = ["spark1", "spark2", "spark3", "spark4"];

  for (let i = 0; i < 10; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle", colors[i % colors.length]);

    particle.style.left = x + "px";
    particle.style.top = y + "px";

    const dx = (Math.random() * 70 - 35) + "px";
    const dy = (Math.random() * 70 - 35) + "px";

    particle.style.setProperty("--dx", dx);
    particle.style.setProperty("--dy", dy);

    game.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 700);
  }
}

function createFloatingScore(x, y) {
  const el = document.createElement("div");
  el.classList.add("floating-score");
  el.textContent = "+1";
  el.style.left = x + "px";
  el.style.top = y + "px";

  game.appendChild(el);

  setTimeout(() => {
    el.remove();
  }, 750);
}

function startGame() {
  if (gameRunning) return;

  gameStarted = true;
  gameRunning = true;
  canRestart = false;

  setBirdIdle(false);
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");

  velocity = jumpStrength;
  birdFlapJuice();

  createPipe();
  pipeSpawner = setInterval(createPipe, 1800);
  animationFrameId = requestAnimationFrame(gameLoop);
}

function flap() {
  if (!canRestart && !gameRunning) return;

  if (!gameStarted) {
    startGame();
    return;
  }

  if (gameRunning) {
    velocity = jumpStrength;
    birdFlapJuice();
  }
}

function createPipe() {
  if (!gameRunning) return;

  const groundHeight = getGroundHeight();
  const playableHeight = getGameHeight() - groundHeight;
  const gameWidth = getGameWidth();

  let gap;
  let minTopHeight;
  let maxTopHeight;

  if (score < 5) {
    gap = 200;
    minTopHeight = 80;
    maxTopHeight = Math.max(170, playableHeight * 0.35);
  } else if (score < 15) {
    gap = 180;
    minTopHeight = 90;
    maxTopHeight = Math.max(200, playableHeight * 0.42);
  } else {
    gap = 160;
    minTopHeight = 100;
    maxTopHeight = Math.max(220, playableHeight * 0.48);
  }

  maxTopHeight = Math.min(maxTopHeight, playableHeight - gap - 80);

  const topHeight =
    Math.floor(Math.random() * (maxTopHeight - minTopHeight + 1)) + minTopHeight;

  const bottomHeight = playableHeight - topHeight - gap;

  const topPipe = document.createElement("div");
  topPipe.classList.add("pipe", "top");
  topPipe.style.height = topHeight + "px";
  topPipe.style.left = gameWidth + "px";
  topPipe.style.top = "0px";

  const topCap = document.createElement("div");
  topCap.classList.add("pipe-cap");
  topPipe.appendChild(topCap);

  const bottomPipe = document.createElement("div");
  bottomPipe.classList.add("pipe", "bottom");
  bottomPipe.style.height = bottomHeight + "px";
  bottomPipe.style.left = gameWidth + "px";
  bottomPipe.style.bottom = groundHeight + "px";

  const bottomCap = document.createElement("div");
  bottomCap.classList.add("pipe-cap");
  bottomPipe.appendChild(bottomCap);

  game.appendChild(topPipe);
  game.appendChild(bottomPipe);

  pipes.push({
    x: gameWidth,
    topPipe,
    bottomPipe,
    counted: false
  });
}

function isColliding(a, b) {
  return (
    a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top
  );
}

function endGame() {
  gameRunning = false;
  gameStarted = false;

  clearInterval(pipeSpawner);
  cancelAnimationFrame(animationFrameId);

  bird.style.transform = "rotate(90deg)";
  finalScoreText.textContent = "Score: " + score;
  gameOverScreen.classList.remove("hidden");

  if (score > bestScore) {
    bestScore = score;
  }

  localStorage.setItem("bestScore", bestScore);
  updateBestDisplay();

  setTimeout(() => {
    canRestart = true;
    setBirdIdle(true);
  }, 400);
}

function resetGame() {
  clearInterval(pipeSpawner);
  cancelAnimationFrame(animationFrameId);

  clearPipes();
  document.querySelectorAll(".particle").forEach((particle) => particle.remove());
  document.querySelectorAll(".floating-score").forEach((el) => el.remove());

  score = 0;
  updateBestDisplay();
  resetBird();

  gameRunning = false;
  gameStarted = false;
  canRestart = true;

  startScreen.classList.remove("hidden");
  gameOverScreen.classList.add("hidden");
  setBirdIdle(true);
}

function gameLoop() {
  if (!gameRunning) return;

  gravity = score < 5 ? 0.40 : score < 15 ? 0.43 : 0.47;

  velocity += gravity;
  birdY += velocity;

  updateBird();

  const birdRect = bird.getBoundingClientRect();
  const birdSize = getBirdSize();
  const groundLimit = getGameHeight() - getGroundHeight();

  if (birdY <= 0 || birdY + birdSize >= groundLimit) {
    endGame();
    return;
  }

  for (let pipe of pipes) {
    const speed = score < 5 ? 2.3 : score < 15 ? 2.8 : 3.3;
    pipe.x -= speed;

    pipe.topPipe.style.left = pipe.x + "px";
    pipe.bottomPipe.style.left = pipe.x + "px";

    const topRect = pipe.topPipe.getBoundingClientRect();
    const bottomRect = pipe.bottomPipe.getBoundingClientRect();

    if (isColliding(birdRect, topRect) || isColliding(birdRect, bottomRect)) {
      endGame();
      return;
    }

    if (!pipe.counted && pipe.x + 66 < getBirdX()) {
      score++;
      pipe.counted = true;

      if (score > bestScore) {
        bestScore = score;
      }

      updateBestDisplay();
      popScoreCards();
      createScoreParticles(getBirdX() + 50, birdY + 22);
      createFloatingScore(getBirdX() + 45, birdY - 8);
    }
  }

  pipes = pipes.filter((pipe) => {
    if (pipe.x + 66 < 0) {
      pipe.topPipe.remove();
      pipe.bottomPipe.remove();
      return false;
    }
    return true;
  });

  animationFrameId = requestAnimationFrame(gameLoop);
}

game.addEventListener("click", flap);
game.addEventListener("touchstart", (e) => {
  e.preventDefault();
  flap();
}, { passive: false });

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    flap();
  }
});

restartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  resetGame();
});

window.addEventListener("resize", () => {
  if (!gameRunning) {
    resetBird();
  }
});

resetBird();
updateBestDisplay();
setBirdIdle(true);