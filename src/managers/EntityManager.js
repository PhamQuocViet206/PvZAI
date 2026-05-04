import Peashooter from '../entities/Peashooter.js';
import Sunflower from '../entities/Sunflower.js';
import PotatoMine from '../entities/PotatoMine.js';
import Sun from '../entities/Sun.js';
import Projectile from '../entities/Projectile.js';
import { GRID_START_X, GRID_WIDTH, GRID_START_Y, CELL_WIDTH, CELL_HEIGHT } from '../constants.js';

export default class EntityManager {
    constructor() {
        this.plants = [];
        this.zombies = [];
        this.suns = [];
        this.projectiles = [];
        this.lastSunSpawn = 0;
    }

    addPlant(type, col, row) {
        const plantCenterX = GRID_START_X + col * CELL_WIDTH + CELL_WIDTH / 2;
        const plantCenterY = GRID_START_Y + row * CELL_HEIGHT + CELL_HEIGHT / 2;
        
        if (type === 'Sunflower') {
            this.plants.push(new Sunflower(plantCenterX, plantCenterY, col, row));
        } else if (type === 'Peashooter') {
            this.plants.push(new Peashooter(plantCenterX, plantCenterY, col, row));
        } else if (type === 'PotatoMine') {
            this.plants.push(new PotatoMine(plantCenterX, plantCenterY, col, row));
        }
    }

    getPlantAt(col, row) {
        return this.plants.find(p => p.col === col && p.row === row);
    }

    removePlant(plant) {
        this.plants = this.plants.filter(p => p !== plant);
    }

    update(deltaTime, gameContext) {
        // 1. Update Plants
        for (let i = this.plants.length - 1; i >= 0; i--) {
            const plant = this.plants[i];
            if (plant.update) {
                plant.update(deltaTime, this.zombies);
                
                if (plant.health <= 0) {
                    this.plants.splice(i, 1);
                    continue;
                }
                
                if (plant.readyToSpawnSun) {
                    plant.readyToSpawnSun = false;
                    const targetX = gameContext.plantToolbar.x + 40;
                    const targetY = gameContext.plantToolbar.y + gameContext.plantToolbar.height / 2;
                    const newSun = new Sun(plant.x, plant.y, targetX, targetY);
                    newSun.destY = plant.y + 20; 
                    this.suns.push(newSun);
                }
                
                if (plant.readyToFire) {
                    plant.readyToFire = false;
                    this.projectiles.push(new Projectile(plant.x + 30, plant.y - 10, plant.row));
                }
            }
        }

        // 2. Update Projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.update();
            
            for (let j = this.zombies.length - 1; j >= 0; j--) {
                const z = this.zombies[j];
                if (z.state === 'DYING') continue;
                
                if (p.checkCollision(z)) {
                    z.health -= p.damage;
                    p.markedForDeletion = true;
                    if (z.health <= 0) {
                        z.state = 'DYING';
                        z.health = 0;
                    }
                    break;
                }
            }
            if (p.markedForDeletion) {
                this.projectiles.splice(i, 1);
            }
        }

        // 3. Update Suns
        for (let i = this.suns.length - 1; i >= 0; i--) {
            const sun = this.suns[i];
            sun.update(deltaTime);
            if (sun.isDone) {
                gameContext.addSun(sun.value);
                this.suns.splice(i, 1);
            }
        }

        // 4. Update Zombies
        for (let i = this.zombies.length - 1; i >= 0; i--) {
            const z = this.zombies[i];
            if (z.state === 'DYING') {
                z.update(deltaTime);
                if (z.deathTimer > 2000) {
                    this.zombies.splice(i, 1);
                }
                continue;
            }

            let isEating = false;
            for (let j = this.plants.length - 1; j >= 0; j--) {
                const p = this.plants[j];
                const plantHitRange = Math.max(p.width * 0.8, 45);
                if (z.row === p.row && z.x > p.x - plantHitRange && z.x < p.x + plantHitRange) {
                    if (p.constructor.name === 'PotatoMine' && p.isArmed && !p.isExploding) {
                        p.explode(this.zombies);
                        break;
                    } else if (!p.isExploding) {
                        isEating = true;
                        z.state = 'EATING';
                        p.health -= z.damagePerSecond * (deltaTime / 1000);
                        if (p.health <= 0) {
                            this.plants.splice(j, 1);
                        }
                        break;
                    }
                }
            }
            
            if (z.state !== 'DYING') {
                if (!isEating) z.state = 'WALKING';
            }
            z.update(deltaTime);

            if (z.x < GRID_START_X - CELL_WIDTH / 2) {
                gameContext.gameOver();
                return;
            }
        }

        // 5. Random sun drops
        this.lastSunSpawn += deltaTime;
        if (this.lastSunSpawn > 5000) {
            this.lastSunSpawn = 0;
            const randomX = GRID_START_X + Math.random() * GRID_WIDTH;
            const startY = -50;
            const targetX = gameContext.plantToolbar.x + 40;
            const targetY = gameContext.plantToolbar.y + gameContext.plantToolbar.height / 2;
            this.suns.push(new Sun(randomX, startY, targetX, targetY));
        }
    }
}
