import { 
    COLS, ROWS, CELL_WIDTH, CELL_HEIGHT, 
    GRID_WIDTH, GRID_HEIGHT, 
    GRID_START_X, GRID_START_Y, 
    CANVAS_WIDTH, CANVAS_HEIGHT 
} from './constants.js';
import LevelManager from './managers/LevelManager.js';
import UIManager from './managers/UIManager.js';
import EntityManager from './managers/EntityManager.js';
import InputHandler from './managers/InputHandler.js';
import { plantToolbar } from './uiElements.js';
import { drawWarningText } from './utils.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const menuScreen = document.getElementById('menu-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const instructionsModal = document.getElementById('modal-instructions');

const btnStart = document.getElementById('btn-start');
const btnInstructions = document.getElementById('btn-instructions');
const btnCloseInstructions = document.getElementById('btn-close-instructions');
const btnRestart = document.getElementById('btn-restart');

const lawnImage = new Image();
lawnImage.src = 'res/lawn.png';

class Game {
    constructor() {
        this.gameState = 'MENU';
        this.lastTime = 0;
        this.gameSpeedMultiplier = 1;
        
        this.sunCount = 200;
        this.selectedPlant = null;
        this.isShovelSelected = false;
        this.mouseX = 0;
        this.mouseY = 0;

        this.scaleFactor = 1;
        this.offsetX = 0;
        this.offsetY = 0;

        this.levelManager = null;
        this.uiManager = new UIManager(ctx);
        this.entityManager = new EntityManager();
        this.inputHandler = new InputHandler(this);

        this.init();
    }

    resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        this.scaleFactor = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
        this.offsetX = (window.innerWidth - CANVAS_WIDTH * this.scaleFactor) / 2;
        this.offsetY = (window.innerHeight - CANVAS_HEIGHT * this.scaleFactor) / 2;
    }

    init() {
        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();

        btnStart.addEventListener('click', () => {
            this.gameState = 'LEVEL_SELECT';
            menuScreen.classList.add('hidden');
            gameoverScreen.classList.add('hidden');
        });
        btnInstructions.addEventListener('click', () => instructionsModal.classList.add('active'));
        btnCloseInstructions.addEventListener('click', () => instructionsModal.classList.remove('active'));
        btnRestart.addEventListener('click', () => this.startGame(1));

        canvas.addEventListener('click', (event) => {
            const rect = canvas.getBoundingClientRect();
            const rawX = event.clientX - rect.left;
            const rawY = event.clientY - rect.top;
            const logicalX = (rawX - this.offsetX) / this.scaleFactor;
            const logicalY = (rawY - this.offsetY) / this.scaleFactor;
            this.inputHandler.handleClick(logicalX, logicalY);
        });

        canvas.addEventListener('mousemove', (event) => {
            const rect = canvas.getBoundingClientRect();
            const rawX = event.clientX - rect.left;
            const rawY = event.clientY - rect.top;
            const logicalX = (rawX - this.offsetX) / this.scaleFactor;
            const logicalY = (rawY - this.offsetY) / this.scaleFactor;
            this.inputHandler.handleMouseMove(logicalX, logicalY);
        });

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    async startGame(levelNumber = 1) {
        menuScreen.classList.add('hidden');
        gameoverScreen.classList.add('hidden');
        
        this.sunCount = 200;
        this.selectedPlant = null;
        this.isShovelSelected = false;
        this.gameSpeedMultiplier = 1;
        
        this.entityManager = new EntityManager();
        this.levelManager = new LevelManager(this.entityManager.zombies);
        
        await this.levelManager.loadLevel(levelNumber);
        this.levelManager.startLevel();
        
        this.gameState = 'PLAYING';
    }

    openMenu() {
        this.gameState = 'MENU';
        menuScreen.classList.remove('hidden');
    }

    pauseGame() {
        this.gameState = 'PAUSED';
    }

    resumeGame() {
        this.gameState = 'PLAYING';
    }

    toggleSpeed() {
        this.gameSpeedMultiplier = this.gameSpeedMultiplier === 1 ? 2 : 1;
    }

    winLevel() {
        this.gameState = 'LEVEL_COMPLETE';
        setTimeout(() => {
            this.openMenu();
        }, 3000);
    }

    gameOver() {
        this.gameState = 'GAMEOVER';
        gameoverScreen.classList.remove('hidden');
    }

    addSun(amount) {
        this.sunCount += amount;
    }

    drawProfessionalBackground() {
        ctx.save();
        if (lawnImage.complete && lawnImage.naturalWidth > 0) {
            ctx.drawImage(lawnImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else {
            ctx.fillStyle = '#8D6E63'; 
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }

        const loseLineX = GRID_START_X - CELL_WIDTH / 2;
        ctx.strokeStyle = 'rgba(244, 67, 54, 0.4)'; 
        ctx.lineWidth = 4;
        ctx.setLineDash([15, 10]);
        ctx.beginPath();
        ctx.moveTo(loseLineX, GRID_START_Y);
        ctx.lineTo(loseLineX, GRID_START_Y + GRID_HEIGHT);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    drawPlayingState() {
        this.drawProfessionalBackground();
        
        this.entityManager.projectiles.forEach(p => p.draw(ctx));
        this.entityManager.plants.forEach(plant => plant.draw(ctx));
        this.entityManager.zombies.forEach(z => z.draw(ctx));

        if (this.levelManager && this.levelManager.trophy) {
            this.levelManager.trophy.draw(ctx);
        }

        this.uiManager.drawToolbar(this.sunCount, this.selectedPlant, this.levelManager);
        this.uiManager.drawShovelButton(this.isShovelSelected);
        this.uiManager.drawOptionButton();
        this.uiManager.drawSpeedButton(this.gameSpeedMultiplier);
        
        if (this.levelManager) {
            this.uiManager.drawProgressBar(this.levelManager.getProgress(), this.levelManager.currentLevelNumber);
        }
        
        ctx.textBaseline = 'alphabetic';
        this.entityManager.suns.forEach(sun => sun.draw(ctx));

        if (this.levelManager) {
            if (this.levelManager.showZombiesComingWarning) {
                drawWarningText(ctx, 'THE ZOMBIES ARE COMING!', '#e74c3c', 1.0, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, true);
            }
            if (this.levelManager.showFinalWaveWarning) {
                let scale = 1 + this.levelManager.finalWaveTimer / 1000;
                drawWarningText(ctx, 'FINAL WAVE', '#e74c3c', scale, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, false);
            }
        }

        if (this.isShovelSelected) {
            ctx.globalAlpha = 0.8;
            this.uiManager.drawShovelIcon(this.mouseX, this.mouseY);
            ctx.globalAlpha = 1.0;
        }
    }

    updateLogic(deltaTime) {
        // Cooldown for toolbar
        plantToolbar.slots.forEach(slot => {
            if ((slot.currentCooldown || 0) > 0) {
                slot.currentCooldown -= deltaTime;
                if (slot.currentCooldown < 0) slot.currentCooldown = 0;
            }
        });

        const gameContext = {
            plantToolbar,
            addSun: (val) => this.addSun(val),
            gameOver: () => this.gameOver(),
            levelManager: this.levelManager
        };

        this.entityManager.update(deltaTime, gameContext);

        if (this.levelManager) {
            this.levelManager.checkProgress(deltaTime);
            if (this.levelManager.trophy) {
                this.levelManager.trophy.update(deltaTime);
            }
        }
    }

    gameLoop(timestamp) {
        const rawDeltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        const deltaTime = rawDeltaTime * this.gameSpeedMultiplier;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(this.offsetX, this.offsetY);
        ctx.scale(this.scaleFactor, this.scaleFactor);

        if (this.gameState === 'MENU') {
            ctx.fillStyle = '#2E7D32';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
        } else if (this.gameState === 'LEVEL_SELECT') {
            this.uiManager.drawLevelSelect();
            
        } else if (this.gameState === 'PLAYING') {
            this.updateLogic(deltaTime);
            this.drawPlayingState();
            
        } else if (this.gameState === 'PAUSED') {
            this.drawPlayingState();
            this.uiManager.drawPauseMenu();
            
        } else if (this.gameState === 'GAMEOVER') {
            this.drawPlayingState(); 
        } else if (this.gameState === 'LEVEL_COMPLETE') {
            this.drawPlayingState();
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            ctx.fillStyle = '#FFD700';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            ctx.font = 'bold 80px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.strokeText('LEVEL COMPLETE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
            ctx.fillText('LEVEL COMPLETE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        }

        ctx.restore();
        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// Start game instance
const gameInstance = new Game();
