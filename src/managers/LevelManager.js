import Zombie from '../entities/Zombie.js';
import ConeheadZombie from '../entities/ConeheadZombie.js';
import Trophy from '../entities/Trophy.js';
import { CANVAS_WIDTH, GRID_START_Y, CELL_HEIGHT, ROWS } from '../constants.js';

export default class LevelManager {
    constructor(zombiesArray) {
        this.activeZombies = zombiesArray; // Tham chiếu mảng zombies từ main.js
        
        this.levelData = null;
        this.waves = [];
        this.currentWaveIndex = 0;
        
        this.initialTotalHealth = 0;
        this.trophy = null;
        this.trophySpawned = false;
        
        this.timeSinceWaveStart = 0;
        this.currentWaveZombies = [];
        this.isWaitingForNextWave = false;
        this.nextWaveCountdown = 0;
        
        // Pre-game and Warnings
        this.isPreGame = true;
        this.preGameTimer = 20000; // 20 seconds
        this.showZombiesComingWarning = false;
        this.warningTimer = 0;
        
        this.showFinalWaveWarning = false;
        this.finalWaveTimer = 0;
    }

    async loadLevel(levelNumber) {
        this.currentLevelNumber = levelNumber;
        try {
            const response = await fetch(`res/levels/level${levelNumber}.json?v=${Date.now()}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.levelData = await response.json();
            this.waves = this.levelData.waves || [];
        } catch (error) {
            console.error("Failed to load level:", error);
            // Mặc định nếu lỗi
            this.waves = [
                {
                    zombies: [
                        { type: 'normal', row: 2, delay: 2000 },
                        { type: 'normal', row: 3, delay: 6000 },
                        { type: 'normal', row: 1, delay: 10000 }
                    ]
                }
            ];
        }
    }

    startLevel() {
        this.currentWaveIndex = 0;
        this.trophy = null;
        this.trophySpawned = false;
        this.spawnWave();
    }

    spawnWave() {
        if (this.currentWaveIndex >= this.waves.length) return;
        
        const waveInfo = this.waves[this.currentWaveIndex];
        // Sao chép danh sách zombies để xử lý pop dần
        this.currentWaveZombies = [...waveInfo.zombies];
        this.timeSinceWaveStart = 0;
        this.isWaitingForNextWave = false;
        
        // Final Wave Warning trigger
        if (this.currentWaveIndex > 0 && this.currentWaveIndex === this.waves.length - 1) {
            this.showFinalWaveWarning = true;
            this.finalWaveTimer = 0;
        }
        
        let waveHealth = 0;
        for (const z of this.currentWaveZombies) {
            waveHealth += (z.type === 'conehead' ? 500 : 200);
        }
        
        this.initialTotalHealth = waveHealth;
    }

    checkProgress(deltaTime) {
        if (this.trophySpawned) return;
        
        // 1. Pre-game Logic
        if (this.isPreGame) {
            this.preGameTimer -= deltaTime;
            if (this.preGameTimer <= 0) {
                this.isPreGame = false;
                this.showZombiesComingWarning = true;
                this.warningTimer = 2000; // 2 seconds
            }
            return; // Chưa spawn zombie
        }
        
        if (this.showZombiesComingWarning) {
            this.warningTimer -= deltaTime;
            if (this.warningTimer <= 0) {
                this.showZombiesComingWarning = false;
                this.timeSinceWaveStart = 0; // Reset lại thời gian bắt đầu wave 1
            }
            return; // Chờ dòng chữ biến mất mới spawn
        }
        
        // 2. Final Wave Warning Logic
        if (this.showFinalWaveWarning) {
            this.finalWaveTimer += deltaTime;
            if (this.finalWaveTimer > 3000) { // Hiện 3 giây
                this.showFinalWaveWarning = false;
            }
        }

        // Xử lý spawn zombie theo delay
        this.timeSinceWaveStart += deltaTime;
        for (let i = this.currentWaveZombies.length - 1; i >= 0; i--) {
            const zInfo = this.currentWaveZombies[i];
            if (this.timeSinceWaveStart >= zInfo.delay) {
                const y = GRID_START_Y + zInfo.row * CELL_HEIGHT + CELL_HEIGHT / 2;
                const x = CANVAS_WIDTH + 50; 
                
                let zombie;
                if (zInfo.type === 'conehead') {
                    zombie = new ConeheadZombie(x, y, zInfo.row);
                } else {
                    zombie = new Zombie(x, y, zInfo.row);
                }
                
                this.activeZombies.push(zombie);
                
                this.currentWaveZombies.splice(i, 1);
            }
        }

        let currentHealth = 0;
        let livingCount = 0;
        
        // Tính máu các zombie trên sân
        for (const zombie of this.activeZombies) {
            if (zombie.state !== 'DYING') {
                currentHealth += zombie.health;
                livingCount++;
            }
        }

        // Tính máu các zombie chưa xuất hiện trong wave hiện tại
        for (const z of this.currentWaveZombies) {
            currentHealth += (z.type === 'conehead' ? 500 : 200);
        }

        // Kiểm tra logic rơi cúp (Kết thúc màn)
        if (this.currentWaveIndex === this.waves.length - 1) {
            if (livingCount === 0 && this.currentWaveZombies.length === 0) {
                this.trophySpawned = true;
                let spawnX = CANVAS_WIDTH / 2;
                let spawnY = GRID_START_Y + 200;
                
                if (this.activeZombies.length > 0) {
                    const lastDead = this.activeZombies[this.activeZombies.length - 1];
                    spawnX = lastDead.x;
                    spawnY = lastDead.y;
                }
                
                this.trophy = new Trophy(spawnX, spawnY);
            }
            return;
        }

        // Logic sinh đợt tiếp theo
        if (this.isWaitingForNextWave) {
            this.nextWaveCountdown -= deltaTime;
            if (this.nextWaveCountdown <= 0) {
                this.spawnNextWave();
            }
        } else {
            if (currentHealth <= this.initialTotalHealth * 0.5 && this.currentWaveIndex < this.waves.length - 1) {
                this.isWaitingForNextWave = true;
                this.nextWaveCountdown = 3000; // Đợi 3s trước khi bắt đầu wave mới
            }
        }
    }

    spawnNextWave() {
        this.currentWaveIndex++;
        this.spawnWave();
    }

    getProgress() {
        let totalLevelHealth = 0;
        for (let wave of this.waves) {
            totalLevelHealth += wave.zombies.length * 200; 
        }

        let unspawnedHealth = 0;
        for (let i = this.currentWaveIndex + 1; i < this.waves.length; i++) {
            unspawnedHealth += this.waves[i].zombies.length * 200;
        }
        unspawnedHealth += this.currentWaveZombies.length * 200;

        let activeHealth = 0;
        for (const zombie of this.activeZombies) {
            if (zombie.state !== 'DYING') {
                activeHealth += zombie.health;
            }
        }

        const currentLevelHealth = unspawnedHealth + activeHealth;
        let progress = 1 - (currentLevelHealth / (totalLevelHealth || 1));
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;
        
        return progress;
    }
}
