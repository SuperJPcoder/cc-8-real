const player = document.getElementById('player');
const gameContainer = document.getElementById('game-container');
const scoreElement = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

let playerY, velocity, score, isGameRunning, pipes, animationId, pipeTimer;

// Game physics
const gravity = 0.35;
const jump = -7;
const pipeSpeed = 5; // Updated to pixels so speed is identical on phone and laptop
const spawnRate = 1500;

function startGame() {
    playerY = gameContainer.offsetHeight / 2;
    velocity = 0;
    score = 0;
    isGameRunning = true;
    
    // Clear pipes
    if (pipes) {
        pipes.forEach(p => p.el.remove());
    }
    pipes = [];
    
    scoreElement.innerText = '0';
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    
    cancelAnimationFrame(animationId);
    clearTimeout(pipeTimer);
    
    gameLoop();
    pipeTimer = setTimeout(spawnPipe, 1000); 
}

function flap() {
    if (isGameRunning) velocity = jump;
}

// Controls
window.addEventListener('keydown', (e) => { 
    if (e.code === 'Space') flap(); 
});

gameContainer.addEventListener('mousedown', (e) => { 
    if (e.target.tagName === 'BUTTON') return; // Ignore if clicking the start/restart buttons
    e.preventDefault(); 
    flap(); 
});

gameContainer.addEventListener('touchstart', (e) => { 
    if (e.target.tagName === 'BUTTON') return; // Ignore if tapping the start/restart buttons
    e.preventDefault(); 
    flap(); 
}, {passive: false});

function gameLoop() {
    if (!isGameRunning) return;

    velocity += gravity;
    playerY += velocity;
    player.style.top = playerY + 'px';

    // Floor/Ceiling Collision
    if (playerY < 0 || playerY + player.offsetHeight > gameContainer.offsetHeight) {
        endGame();
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        let p = pipes[i];
        let currentLeft = parseFloat(p.el.style.left);
        
        // Move pipes based on pixels instead of vw
        currentLeft -= pipeSpeed;
        p.el.style.left = currentLeft + 'px';

        if (checkCollision(player, p.el)) {
            endGame();
        }

        // Passed pipe check (using pixels)
        if (!p.passed && currentLeft < 50) {
            p.passed = true;
            if (p.type === 'top') { 
                score++;
                scoreElement.innerText = score;
            }
        }

        // Remove pipe when it goes off screen
        if (currentLeft < -100) {
            p.el.remove();
            pipes.splice(i, 1);
        }
    }

    animationId = requestAnimationFrame(gameLoop);
}

function spawnPipe() {
    if (!isGameRunning) return;

    const gap = 170; 
    const minHeight = 50;
    const maxHeight = gameContainer.offsetHeight - gap - minHeight;
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;

    // Set spawn position outside the right edge of the screen using pixels
    const spawnPosition = window.innerWidth + 50 + 'px';

    const topPipe = document.createElement('div');
    topPipe.className = 'pipe';
    topPipe.style.height = topHeight + 'px';
    topPipe.style.top = '0';
    topPipe.style.left = spawnPosition;
    gameContainer.appendChild(topPipe);

    const bottomPipe = document.createElement('div');
    bottomPipe.className = 'pipe';
    bottomPipe.style.height = (gameContainer.offsetHeight - topHeight - gap) + 'px';
    bottomPipe.style.bottom = '0';
    bottomPipe.style.left = spawnPosition;
    gameContainer.appendChild(bottomPipe);

    pipes.push(
        { el: topPipe, passed: false, type: 'top' },
        { el: bottomPipe, passed: false, type: 'bottom' }
    );

    pipeTimer = setTimeout(spawnPipe, spawnRate);
}

function checkCollision(playerObj, pipeObj) {
    const p = playerObj.getBoundingClientRect();
    const b = pipeObj.getBoundingClientRect();

    return !(
        p.top + 5 > b.bottom ||
        p.bottom - 5 < b.top ||
        p.right - 5 < b.left ||
        p.left + 5 > b.right
    );
}

function endGame() {
    if (!isGameRunning) return;
    isGameRunning = false;
    clearTimeout(pipeTimer);
    finalScoreElement.innerText = score;
    gameOverScreen.style.display = 'flex';
}

pipes = [];
isGameRunning = false;

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);