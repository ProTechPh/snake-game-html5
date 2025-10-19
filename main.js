// Game constants
const CANVAS_SIZE = 540;
const GRID_SIZE = 20;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;
const INITIAL_SPEED = 100;
const SPEED_INCREMENT = 2;

// Game variables
let canvas, ctx;
let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let gameLoop;
let score = 0;
let highScore = 0;
let gameRunning = false;
let isPaused = false;
let currentSpeed = INITIAL_SPEED;

// Initialize game
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    
    // Load high score from localStorage
    highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
    updateScore();
    
    // Event listeners
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.addEventListener('keydown', handleKeyPress);
}

// Start the game
function startGame() {
    if (gameRunning && !isPaused) return;
    
    if (!gameRunning) {
        // Reset game state
        snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        currentSpeed = INITIAL_SPEED;
        updateScore();
        spawnFood();
        gameRunning = true;
        isPaused = false;
    } else if (isPaused) {
        isPaused = false;
    }
    
    // Hide overlay
    document.getElementById('gameOverlay').classList.add('hidden');
    
    // Start game loop
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, currentSpeed);
}

// Update game state
function update() {
    if (isPaused) return;
    
    // Update direction
    direction = { ...nextDirection };
    
    // Calculate new head position
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Check wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // Check self collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        updateScore();
        spawnFood();
        
        // Increase speed slightly
        if (score % 50 === 0) {
            currentSpeed = Math.max(50, currentSpeed - SPEED_INCREMENT);
            clearInterval(gameLoop);
            gameLoop = setInterval(update, currentSpeed);
        }
    } else {
        // Remove tail
        snake.pop();
    }
    
    // Draw everything
    draw();
}

// Draw game
function draw() {
    // Clear canvas
    ctx.fillStyle = '#0f0f1e';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    
    // Draw grid (subtle)
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
        const gradient = ctx.createLinearGradient(
            segment.x * CELL_SIZE,
            segment.y * CELL_SIZE,
            (segment.x + 1) * CELL_SIZE,
            (segment.y + 1) * CELL_SIZE
        );
        
        if (index === 0) {
            // Head - brighter
            gradient.addColorStop(0, '#7c3aed');
            gradient.addColorStop(1, '#a855f7');
        } else {
            // Body - gradient fade
            const opacity = 1 - (index / snake.length) * 0.5;
            gradient.addColorStop(0, `rgba(124, 58, 237, ${opacity})`);
            gradient.addColorStop(1, `rgba(168, 85, 247, ${opacity})`);
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(
            segment.x * CELL_SIZE + 2,
            segment.y * CELL_SIZE + 2,
            CELL_SIZE - 4,
            CELL_SIZE - 4
        );
        
        // Add shine effect to head
        if (index === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(
                segment.x * CELL_SIZE + 4,
                segment.y * CELL_SIZE + 4,
                CELL_SIZE / 2,
                CELL_SIZE / 4
            );
        }
    });
    
    // Draw food with glow
    const foodGradient = ctx.createRadialGradient(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        0,
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2
    );
    foodGradient.addColorStop(0, '#f59e0b');
    foodGradient.addColorStop(0.7, '#f97316');
    foodGradient.addColorStop(1, '#ea580c');
    
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // Add highlight to food
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(
        food.x * CELL_SIZE + CELL_SIZE / 2 - 3,
        food.y * CELL_SIZE + CELL_SIZE / 2 - 3,
        CELL_SIZE / 6,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// Spawn food at random position
function spawnFood() {
    do {
        food = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

// Handle keyboard input
function handleKeyPress(e) {
    if (!gameRunning) {
        if (e.code === 'Space' || e.code === 'Enter') {
            startGame();
            e.preventDefault();
        }
        return;
    }
    
    // Pause game
    if (e.code === 'Space') {
        isPaused = !isPaused;
        if (isPaused) {
            showOverlay('Game Paused', 'Press SPACE to continue');
        } else {
            document.getElementById('gameOverlay').classList.add('hidden');
        }
        e.preventDefault();
        return;
    }
    
    // Direction controls (prevent opposite direction)
    switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            e.preventDefault();
            break;
        case 'ArrowDown':
        case 'KeyS':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            e.preventDefault();
            break;
        case 'ArrowLeft':
        case 'KeyA':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            e.preventDefault();
            break;
        case 'ArrowRight':
        case 'KeyD':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            e.preventDefault();
            break;
    }
}

// Show overlay with custom message
function showOverlay(title, text) {
    const overlay = document.getElementById('gameOverlay');
    const overlayTitle = overlay.querySelector('.overlay-title');
    const overlayText = overlay.querySelector('.overlay-text');
    const startBtn = document.getElementById('startBtn');
    
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    startBtn.textContent = gameRunning ? 'Continue' : 'Start Game';
    
    overlay.classList.remove('hidden');
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        updateScore();
        showOverlay('🎉 New High Score! 🎉', `You scored ${score} points! Click to play again`);
    } else {
        showOverlay('Game Over!', `You scored ${score} points! Click to try again`);
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('highScore').textContent = highScore;
}

// Initialize game when page loads
window.addEventListener('load', init);
