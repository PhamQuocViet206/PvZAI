import { COLS, ROWS, CELL_WIDTH, CELL_HEIGHT, GRID_START_X, GRID_START_Y, GRID_WIDTH, GRID_HEIGHT } from '../constants.js';
import { levelButtons, backBtn, optionBtn, speedBtn, shovelBtn, plantToolbar, pauseMenu } from '../uiElements.js';

export default class InputHandler {
    constructor(game) {
        this.game = game;
    }

    handleMouseMove(x, y) {
        this.game.mouseX = x;
        this.game.mouseY = y;
    }

    handleClick(x, y) {
        const { game } = this;
        
        if (game.gameState === 'LEVEL_SELECT') {
            for (const btn of levelButtons) {
                if (x >= btn.x && x <= btn.x + btn.width && y >= btn.y && y <= btn.y + btn.height) {
                    game.startGame(btn.level);
                    return;
                }
            }
            
            if (x >= backBtn.x && x <= backBtn.x + backBtn.width && y >= backBtn.y && y <= backBtn.y + backBtn.height) {
                game.openMenu();
                return;
            }
        } else if (game.gameState === 'PLAYING') {
            if (game.levelManager && game.levelManager.trophy && game.levelManager.trophy.checkClick(x, y)) {
                game.winLevel();
                return;
            }

            for (let i = game.entityManager.suns.length - 1; i >= 0; i--) {
                const sun = game.entityManager.suns[i];
                if (!sun.isCollected) {
                    const dx = x - sun.x;
                    const dy = y - sun.y;
                    if (Math.sqrt(dx*dx + dy*dy) <= sun.radius) {
                        sun.isCollected = true;
                        return; 
                    }
                }
            }
            
            if (x >= optionBtn.x && x <= optionBtn.x + optionBtn.width && y >= optionBtn.y && y <= optionBtn.y + optionBtn.height) {
                game.pauseGame();
                return;
            }

            if (x >= speedBtn.x && x <= speedBtn.x + speedBtn.width && y >= speedBtn.y && y <= speedBtn.y + speedBtn.height) {
                game.toggleSpeed();
                return;
            }

            if (x >= shovelBtn.x && x <= shovelBtn.x + shovelBtn.width && y >= shovelBtn.y && y <= shovelBtn.y + shovelBtn.height) {
                game.isShovelSelected = !game.isShovelSelected; 
                if (game.isShovelSelected) game.selectedPlant = null; 
                return;
            }

            plantToolbar.slots.forEach(slot => {
                if (x >= slot.x && x <= slot.x + slot.width && y >= slot.y && y <= slot.y + slot.height) {
                    const levelRequirementMet = !slot.requiredLevel || (game.levelManager && game.levelManager.currentLevelNumber >= slot.requiredLevel);
                    if (game.sunCount >= slot.cost && (slot.currentCooldown || 0) <= 0 && levelRequirementMet) {
                        game.selectedPlant = slot.type;
                        game.isShovelSelected = false; 
                    }
                }
            });

            if ((game.selectedPlant || game.isShovelSelected) && x >= GRID_START_X && x <= GRID_START_X + GRID_WIDTH && y >= GRID_START_Y && y <= GRID_START_Y + GRID_HEIGHT) {
                const col = Math.floor((x - GRID_START_X) / CELL_WIDTH);
                const row = Math.floor((y - GRID_START_Y) / CELL_HEIGHT);

                if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
                    const existingPlant = game.entityManager.getPlantAt(col, row);
                    
                    if (game.isShovelSelected) {
                        if (existingPlant) {
                            game.entityManager.removePlant(existingPlant);
                            game.isShovelSelected = false; 
                        }
                    } else if (game.selectedPlant) {
                        if (!existingPlant) {
                            const slotInfo = plantToolbar.slots.find(s => s.type === game.selectedPlant);
                            if (slotInfo && game.sunCount >= slotInfo.cost) {
                                game.sunCount -= slotInfo.cost;
                                game.entityManager.addPlant(game.selectedPlant, col, row);
                                
                                const usedSlot = plantToolbar.slots.find(s => s.type === game.selectedPlant);
                                if (usedSlot && usedSlot.previewInstance) {
                                    usedSlot.currentCooldown = usedSlot.previewInstance.cooldown;
                                }

                                game.selectedPlant = null; 
                            }
                        }
                    }
                }
            }
        } else if (game.gameState === 'PAUSED') {
            const rBtn = pauseMenu.btnResume;
            if (x >= rBtn.x && x <= rBtn.x + rBtn.width && y >= rBtn.y && y <= rBtn.y + rBtn.height) {
                game.resumeGame();
            }
            
            const mBtn = pauseMenu.btnMainMenu;
            if (x >= mBtn.x && x <= mBtn.x + mBtn.width && y >= mBtn.y && y <= mBtn.y + mBtn.height) {
                game.openMenu();
            }
        }
    }
}
