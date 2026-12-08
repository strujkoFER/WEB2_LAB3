/* Constants */
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 700;

const BRICK_ROWS = 5;
const BRICK_COLUMNS = 10;
const TOTAL_BRICKS = BRICK_ROWS * BRICK_COLUMNS;

const BALL_SPEED = 3;
const BALL_SIZE = 20;

const PADDLE_WIDTH = 200;
const PADDLE_HEIGHT = 15;
const PADDLE_SPEED = 5;

const BRICK_WIDTH = 61.5;
const BRICK_HEIGHT = 27;
const BRICK_GAP_X = 35;
const BRICK_GAP_Y = 22;
const BRICK_START_X = 35;
const BRICK_START_Y = 70;

/* 60 degrees */
const MAX_ANGLE = Math.PI / 3;

const OPTIMISATION_BORDER_HEIGHT = CANVAS_HEIGHT - 150;

const BRICK_COLORS = [
  "rgb(153, 51, 0)", // Brown
  "rgb(255, 0, 0)", // Red
  "rgb(255, 153, 204)", // Pink
  "rgb(0, 255, 0)", // Green
  "rgb(255, 255, 153)", // Yellow
];

/* Game state statuses:
 READY,
 PLAYING,
 GAMEOVER,
 WIN
*/

let gameState = "READY";

let score = 0;

let bestScore = Number(localStorage.getItem("breakoutBestScore")) || 0;

let bricks = [];

/* x and y are the top-left coordinates */
const ball = {
  x: CANVAS_WIDTH / 2,
  y: CANVAS_HEIGHT - 55,
  directionX: 0,
  directionY: 0,
};

const paddle = {
  x: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
  y: CANVAS_HEIGHT - 35,
  leftDirection: false,
  rightDirection: false,
  speed: PADDLE_SPEED,
};

/*
const brick = {
  x: int,
  y: int,
  color: BRICK_COLORS[i],
  alive: true | false,
};
*/

function createBricks() {
  bricks = [];

  for (let row = 0; row < BRICK_ROWS; row++) {
    for (let col = 0; col < BRICK_COLUMNS; col++) {
      bricks.push({
        x: BRICK_START_X + col * (BRICK_WIDTH + BRICK_GAP_X),
        y: BRICK_START_Y + row * (BRICK_HEIGHT + BRICK_GAP_Y),
        color: BRICK_COLORS[row],
        alive: true,
      });
    }
  }
}

function startGame() {
  let direction = Math.random() < 0.5 ? -1 : 1;

  ball.directionX = (direction * BALL_SPEED) / Math.sqrt(2);
  ball.directionY = -BALL_SPEED / Math.sqrt(2);

  gameState = "PLAYING";
}

function resetGame() {
  score = 0;

  paddle.x = (CANVAS_WIDTH - PADDLE_WIDTH) / 2;

  ball.x = CANVAS_WIDTH / 2;

  ball.y = CANVAS_HEIGHT - 55;

  ball.directionX = 0;
  ball.directionY = 0;

  createBricks();

  gameState = "READY";
}

function movePaddle() {
  if (paddle.leftDirection) {
    paddle.x -= paddle.speed;
  }

  if (paddle.rightDirection) {
    paddle.x += paddle.speed;
  }

  if (paddle.x < 0) {
    paddle.x = 0;
  }

  if (paddle.x + PADDLE_WIDTH > CANVAS_WIDTH) {
    paddle.x = CANVAS_WIDTH - PADDLE_WIDTH;
  }

  /* Starting position of the ball before the game starts */
  if (gameState === "READY") {
    ball.x = paddle.x + PADDLE_WIDTH / 2 - BALL_SIZE / 2;
  }
}

function moveBall() {
  ball.x += ball.directionX;
  ball.y += ball.directionY;

  if (ball.x <= 0) {
    ball.x = 0;
    ball.directionX = -ball.directionX;
  }

  if (ball.x + BALL_SIZE >= CANVAS_WIDTH) {
    ball.x = CANVAS_WIDTH - BALL_SIZE;
    ball.directionX = -ball.directionX;
  }

  if (ball.y <= 0) {
    ball.y = 0;
    ball.directionY = -ball.directionY;
  }

  if (ball.y > CANVAS_HEIGHT) {
    gameState = "GAMEOVER";

    if (score > bestScore) {
      bestScore = score;

      localStorage.setItem("breakoutBestScore", bestScore);
    }
    return;
  }

  checkPaddleCollision();

  checkBrickCollision();
}

function checkPaddleCollision() {
  /* Skip collision check if the ball is far from the paddle */
  if (ball.y < OPTIMISATION_BORDER_HEIGHT) {
    return;
  }

  /* Usually assigments would take more time, but for explaining purposes and readablitiy we do it here, but not for bricks */
  let ballBottom = ball.y + BALL_SIZE;
  let ballRight = ball.x + BALL_SIZE;
  let ballTop = ball.y;
  let ballLeft = ball.x;
  let paddleTop = paddle.y;
  let paddleBottom = paddle.y + PADDLE_HEIGHT;
  let paddleLeft = paddle.x;
  let paddleRight = paddle.x + PADDLE_WIDTH;

  if (
    ballBottom >= paddleTop &&
    ballBottom <= paddleBottom &&
    ballRight >= paddleLeft &&
    ballLeft <= paddleRight &&
    ball.directionY > 0
  ) {
    let paddleCenterX = paddle.x + PADDLE_WIDTH / 2;
    let ballCenterX = ball.x + BALL_SIZE / 2;

    /* between -1 and 1, where -1 is the left edge of the paddle, 0 is the center, and 1 is the right edge */
    let hitPosition = (ballCenterX - paddleCenterX) / (PADDLE_WIDTH / 2);

    let angle = hitPosition * MAX_ANGLE;

    let currentSpeed = Math.sqrt(
      ball.directionX * ball.directionX + ball.directionY * ball.directionY,
    );

    ball.directionX = currentSpeed * Math.sin(angle);
    ball.directionY = -currentSpeed * Math.cos(angle);

    ball.y = paddleTop - BALL_SIZE;
  }
}

function checkBrickCollision() {
  /* Skip collision check if the ball is far from the bricks */
  if (ball.y > OPTIMISATION_BORDER_HEIGHT) {
    return;
  }

  for (let brick of bricks) {
    if (!brick.alive) {
      continue;
    }

    if (
      ball.x < brick.x + BRICK_WIDTH &&
      ball.x + BALL_SIZE > brick.x &&
      ball.y < brick.y + BRICK_HEIGHT &&
      ball.y + BALL_SIZE > brick.y
    ) {
      if (ball.directionX > 0) {
        overlapX = ball.x + BALL_SIZE - brick.x;
      } else {
        overlapX = brick.x + BRICK_WIDTH - ball.x;
      }

      if (ball.directionY > 0) {
        overlapY = ball.y + BALL_SIZE - brick.y;
      } else {
        overlapY = brick.y + BRICK_HEIGHT - ball.y;
      }

      if (Math.abs(overlapX - overlapY) < 2) {
        ball.directionX *= -1;
        ball.directionY *= -1;

        let speed = Math.sqrt(
          ball.directionX * ball.directionX + ball.directionY * ball.directionY,
        );

        speed = Math.min(speed * 1.05, 6);

        let currentAngle = Math.atan2(ball.directionY, ball.directionX);

        ball.directionX = speed * Math.cos(currentAngle);
        ball.directionY = speed * Math.sin(currentAngle);
      } else if (overlapX < overlapY) {
        ball.directionX *= -1;
      } else {
        ball.directionY *= -1;
      }

      brick.alive = false;

      score++;

      if (score === TOTAL_BRICKS) {
        gameState = "WIN";

        if (score > bestScore) {
          bestScore = score;

          localStorage.setItem("breakoutBestScore", bestScore);
        }
      }

      break;
    }
  }
}

function draw3DRect(x, y, width, height, color) {
  if (!color) {
    color = "white";
  }

  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);

  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(x, y, width, 3);
  ctx.fillRect(x, y, 3, height);

  ctx.fillStyle = "rgba(84, 84, 84, 0.5)";
  ctx.fillRect(x, y + height - 3, width, 3);
  ctx.fillRect(x + width - 3, y, 3, height);
}

function drawBricks() {
  for (let brick of bricks) {
    if (brick.alive) {
      draw3DRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT, brick.color);
    }
  }
}

function drawBall() {
  draw3DRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE, null);
}

function drawPaddle() {
  draw3DRect(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT, null);
}

function drawScore() {
  ctx.fillStyle = "white";

  ctx.font = "bold 18px Helvetica, Verdana";

  ctx.textAlign = "left";

  ctx.fillText("Score: " + score, 20, 20);

  ctx.textAlign = "right";

  ctx.fillText("Best: " + bestScore, CANVAS_WIDTH - 100, 20);
}

function drawStartScreen() {
  ctx.textAlign = "center";

  ctx.fillStyle = "white";

  ctx.font = "bold 36px Helvetica, Verdana";

  ctx.fillText("BREAKOUT", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

  ctx.font = "bold italic 18px Helvetica, Verdana";

  ctx.fillText(
    "Press SPACE to begin",
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT / 2 + 10 + 24 /* font 18 is 24 px */,
  );
}

function drawGameOver() {
  ctx.textAlign = "center";

  ctx.fillStyle = "yellow";

  ctx.font = "bold 40px Helvetica, Verdana";

  ctx.fillText("GAME OVER", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

  /*
  ctx.font = "bold italic 18px Helvetica, Verdana";

  ctx.fillText(
    "Press SPACE to restart",
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT / 2 + 25,
  );
  */
}

function drawWinScreen() {
  ctx.textAlign = "center";

  ctx.fillStyle = "yellow";

  ctx.font = "bold 40px Helvetica, Verdana";

  ctx.fillText("VICTORY", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

  /*
  ctx.font = "bold italic 18px Helvetica, Verdana";

  ctx.fillText(
    "Press SPACE to restart",
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT / 2 + 25,
  );
  */
}

function gameLoop() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  movePaddle();

  if (gameState === "PLAYING") {
    moveBall();
  }

  drawBricks();
  drawPaddle();
  drawBall();
  drawScore();

  if (gameState === "READY") {
    drawStartScreen();
  }

  if (gameState === "GAMEOVER") {
    drawGameOver();
  }

  if (gameState === "WIN") {
    drawWinScreen();
  }

  requestAnimationFrame(gameLoop);
}

/* Event listeners for keyboard input */
document.addEventListener("keydown", function (event) {
  if (
    event.code === "Space" ||
    event.code === "ArrowLeft" ||
    event.code === "ArrowRight"
  ) {
    event.preventDefault();
  }

  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    paddle.leftDirection = true;
  }

  if (event.code === "ArrowRight" || event.code === "KeyD") {
    paddle.rightDirection = true;
  }

  if (event.code === "Space") {
    if (gameState === "READY") {
      startGame();
    } else if (gameState === "GAMEOVER" || gameState === "WIN") {
      resetGame();
      startGame();
    }
  }
});

document.addEventListener("keyup", function (event) {
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    paddle.leftDirection = false;
  }

  if (event.code === "ArrowRight" || event.code === "KeyD") {
    paddle.rightDirection = false;
  }
});

/* Initialise the game */
createBricks();
gameLoop();
