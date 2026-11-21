const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartButton = document.getElementById("restartButton");

const GROUND_HEIGHT = 112;
const GAME_SPEED = 2;
const GRAVITY = 0.10;
const JUMP_POWER = -4.5;

const PIPE_WIDTH = 52;
const PIPE_HEIGHT = 320;
const PIPE_SPAWN_GAP = 115;

function loadImage(src) {
    const img = new Image();
    img.src = src;
    return img;
}

const bgImg = loadImage("assets/Flappy Bird/background-day.png");
const baseImg = loadImage("assets/Flappy Bird/base.png");
const pipeImg = loadImage("assets/Flappy Bird/pipe-green.png");

const messageImg = loadImage("assets/UI/message.png");
const gameOverImg = loadImage("assets/UI/gameover.png");

const birdSprites = [
    loadImage('assets/Flappy Bird/yellowbird-upflap.png'),
    loadImage('assets/Flappy Bird/yellowbird-midflap.png'),
    loadImage('assets/Flappy Bird/yellowbird-downflap.png'),
    loadImage('assets/Flappy Bird/yellowbird-midflap.png')
];

const numberImgs = [];
for (let i = 0; i <= 9; i++) {
    numberImgs.push(loadImage(`assets/UI/${i}.png`));
}

const sounds = {
    wing: new Audio("assets/Sound Effects/wing.WAV"),
    point: new Audio("assets/Sound Effects/point.WAV"),
    hit: new Audio("assets/Sound Effects/hit.WAV"),
    die: new Audio("assets/Sound Effects/die.WAV"),
    swoosh: new Audio("assets/Sound Effects/swoosh.WAV")
};

function playSound(sound) {
    sound.currentTime = 0; 
    sound.play();
}

const bgMusic = new Audio("assets/Sound Effects/music.mp3");
bgMusic.loop = true; 
bgMusic.volume = 0.3;  


const TOP5_KEY = "flappyBirdTop5";
const LAST_SCORE_KEY = "flappyBirdLastScore";

function getTopScores() {
    const saved = localStorage.getItem(TOP5_KEY);
    return saved ? JSON.parse(saved) : [];
}

function getPreviousScore() {
    const saved = localStorage.getItem(LAST_SCORE_KEY);
    return saved ? Number(saved) : 0;
}

function saveScore(newScore) {
    const scores = getTopScores();
    scores.push(newScore);
    scores.sort(function (a, b) {
        return b - a;
    });

    const top5 = scores.slice(0, 5);
    localStorage.setItem(TOP5_KEY, JSON.stringify(top5));

    return top5;
}

let gameState = "START";
let groundX = 0;
let frameCount = 0;
let pipes = [];
let score = 0;
let topScores = getTopScores();
let previousScore = getPreviousScore();

const bird = {
    x: 60,
    y: 200,
    width: 34,
    height: 24,
    velocity: 0,
    spriteIndex: 0,
}

function flap() {
    bird.velocity = JUMP_POWER;
    playSound(sounds.wing);
}

function handleInput(event) {
    if (event.code === "Space") {
        event.preventDefault();
        if (event.repeat) return;


        if (gameState === "START") {
            gameState = "PLAYING";
            playSound(sounds.swoosh)
            bgMusic.currentTime = 0;
            bgMusic.play();
            flap(); 
        } else if (gameState === "PLAYING") {
            flap();
        }
    }
}

window.addEventListener("keydown", handleInput);

function triggerGameOver() {
    bgMUsic.pause();
    gameState = "GAME_OVER";

    previousScore = getPreviousScore();
    topScores = saveScore(score);
    localStorage.setItem(LAST_SCORE_KEY, String(score));

    window.removeEventListener("keydown", handleInput);

    restartButton.classList.remove("hidden");
    restartButton.addEventListener("click", restartGame);
}

function restartGame() {
    playSound(sounds.swoosh);

    restartButton.removeEventListener("click", restartGame);
    restartButton.classList.add("hidden");


    bird.y = 220;
    bird.velocity = 0;
    bird.spriteIndex = 0;
    pipes = [];
    score = 0;
    frameCount = 0;
    gameState = "START";

    window.addEventListener("keydown", handleInput);
}


function spawnPipe() {
    const groundY = canvas.height - GROUND_HEIGHT;

    const gap = Math.floor(Math.random() * 31) + 120;

    const minTopHeight = 50;
    const maxTopHeight = groundY - gap - minTopHeight;
    const topHeight = Math.floor(Math.random() * (maxTopHeight - minTopHeight + 1)) + minTopHeight;

    pipes.push({
        x: canvas.width,
        topHeight: topHeight,
        gap: gap,
        passed: false
    });
}


function checkPipeCollision(pipe) {
    const padding = 5;
    const birdLeft = bird.x + padding;
    const birdRight = bird.x + bird.width - padding;
    const birdTop = bird.y + padding;
    const birdBottom = bird.y + bird.height - padding;

    const hitHorizontally = birdRight > pipe.x && birdLeft < pipe.x + PIPE_WIDTH;
    const hitTopPipe = birdTop < pipe.topHeight;
    const hitBottomPipe = birdBottom > pipe.topHeight + pipe.gap;

    return hitHorizontally && (hitTopPipe || hitBottomPipe);
}



function update() {
    const groundY = canvas.height - GROUND_HEIGHT;

    if (gameState === "START") {
        frameCount++;

        groundX -= GAME_SPEED;
        if (groundX <= -canvas.width) groundX = 0;

        bird.y = 220 + Math.sin(frameCount * 0.1) * 5;
        if (frameCount % 8 === 0) {
            bird.spriteIndex = (bird.spriteIndex + 1) % birdSprites.length;
        }
        return;
    }

    if (gameState === "PLAYING") {
        frameCount++;

        groundX -= GAME_SPEED;
        if (groundX <= -canvas.width) groundX = 0;

        bird.velocity += GRAVITY;
        bird.y += bird.velocity;

        if (bird.y < 0) {
            bird.y = 0;
            bird.velocity = 0;
        }

        if (bird.y + bird.height >= groundY) {
            bird.y = groundY - bird.height + 3;
            playSound(sounds.hit);
            triggerGameOver();
            return;
        }

        if (frameCount % 6 === 0) {
            bird.spriteIndex = (bird.spriteIndex + 1) % birdSprites.length;
        }

        if (frameCount % PIPE_SPAWN_GAP === 0) {
            spawnPipe();
        }

        for (let i = 0; i < pipes.length; i++) {
            const pipe = pipes[i];
            pipe.x -= GAME_SPEED;

            if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
                pipe.passed = true;
                score++;
                playSound(sounds.point);
            }

            if (checkPipeCollision(pipe)) {
                bgMusic.pause();
                playSound(sounds.hit);
                playSound(sounds.die);
                bird.velocity = 0;
                gameState = "DYING";
                return;
            }
        }

        pipes = pipes.filter(function (pipe) {
            return pipe.x + PIPE_WIDTH > 0;
        });
        return;
    }

    if (gameState === "DYING") {
        bird.velocity += GRAVITY * 1.4;
        bird.y += bird.velocity;

        if (bird.y + bird.height >= groundY) {
            bird.y = groundY - bird.height + 3;
            triggerGameOver();
        }
    }
}


function drawPipes() {
    pipes.forEach(function(pipe) {
        ctx.save();
        ctx.translate(pipe.x + PIPE_WIDTH / 2, pipe.topHeight);
        ctx.scale(1, -1);
        ctx.drawImage(pipeImg, -PIPE_WIDTH / 2, 0, PIPE_WIDTH, PIPE_HEIGHT);
        ctx.restore();

        const bottomPipeY = pipe.topHeight + pipe.gap;
        ctx.drawImage(pipeImg, pipe.x, bottomPipeY, PIPE_WIDTH, PIPE_HEIGHT);
    });
}


function drawBird() {
    let angle = 0;

    if (gameState === "PLAYING" || gameState === "DYING") {
        angle = bird.velocity * 0.12;
        if (angle < -0.45) angle = -0.45;
        if (angle > Math.PI / 2) angle = Math.PI / 2;
    } else if (gameState === "GAME_OVER") {
        angle = Math.PI / 2;
    }

    const currentSprite = birdSprites[bird.spriteIndex];

    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    ctx.rotate(angle);
    ctx.drawImage(currentSprite, -bird.width / 2, -bird.height / 2, bird.width, bird.height);
    ctx.restore();
}

function drawScore() {
    const scoreStr = String(score);
    const digitWidth = 20;
    const DigitHeight = 30;
    const spacing = 2;
    const margin = 12;

    const totalWidth = scoreStr.length * (digitWidth + spacing);
    let currentX = canvas.width - margin - totalWidth;


    for (let i = 0; i < scoreStr.length; i++) {
        const digit = Number(scoreStr[i]);
        ctx.drawImage(numberImgs[digit], currentX, margin, digitWidth, DigitHeight);
        currentX += digitWidth + spacing;
    }
}

function drawGameOverPanel() {
    ctx.drawImage(gameOverImg, (canvas.width - 192) / 2, 45, 192, 42);

    const boxX = 29;
    const boxY = 100;
    const boxW = 230;
    const boxH = 215;

    ctx.fillStyle = "#ded895";
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    const bestScore = topScores.length > 0 ? topScores[0] : 0;

    ctx.fillStyle = "#ffffff"; 
    ctx.textAlign = "center";

    ctx.font = "bold 15px Arial";
    ctx.fillText(`Twój wynik: ${score}`, canvas.width / 2, boxY + 24);
    ctx.fillText(`Najlepszy wynik: ${bestScore}`, canvas.width / 2, boxY + 46);
    ctx.fillText(`Poprzednia gra: ${previousScore}`, canvas.width / 2, boxY + 68);

    ctx.font = "bold 13px Arial";
    ctx.fillText("--- TOP 5 WYNIKÓW ---", canvas.width / 2, boxY + 96);

    ctx.font = "13px Arial";
    topScores.forEach(function (itemScore, index) {
        ctx.fillText(`${index + 1}. miejsce: ${itemScore} pkt`, canvas.width / 2, boxY + 118 + index * 18);
    });
}

function draw() {
    ctx.clearRect(0,0 , canvas.width, canvas.height);

    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

    drawPipes();

    const groundY = canvas.height - GROUND_HEIGHT;
    ctx.drawImage(baseImg, groundX, groundY, canvas.width, GROUND_HEIGHT);
    ctx.drawImage(baseImg, groundX + canvas.width, groundY, canvas.width, GROUND_HEIGHT);
    drawBird();
    drawScore();  

    if (gameState === "START") {
        ctx.drawImage(messageImg, (canvas.width - 184) / 2, 70, 184, 267);
    }

    if (gameState === "GAME_OVER") {
        drawGameOverPanel();
    }
}

function gameLoop() {
    update();
    draw();

    requestAnimationFrame(gameLoop);
}

gameLoop(); 