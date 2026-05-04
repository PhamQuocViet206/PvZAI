import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants.js';
import { 
    optionBtn, speedBtn, levelButtons, backBtn, 
    plantToolbar, shovelBtn, pauseMenu 
} from '../uiElements.js';
import Peashooter from '../entities/Peashooter.js';
import Sunflower from '../entities/Sunflower.js';
import PotatoMine from '../entities/PotatoMine.js';

export default class UIManager {
    constructor(ctx) {
        this.ctx = ctx;
    }

    drawOptionButton() {
        const { ctx } = this;
        ctx.fillStyle = '#7f8c8d'; 
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(optionBtn.x, optionBtn.y, optionBtn.width, optionBtn.height, 8);
        } else {
            ctx.fillRect(optionBtn.x, optionBtn.y, optionBtn.width, optionBtn.height);
        }
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = '28px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚙', optionBtn.x + optionBtn.width / 2, optionBtn.y + optionBtn.height / 2 + 2);
    }

    drawSpeedButton(gameSpeedMultiplier) {
        const { ctx } = this;
        ctx.fillStyle = gameSpeedMultiplier === 2 ? '#f39c12' : '#7f8c8d';
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(speedBtn.x, speedBtn.y, speedBtn.width, speedBtn.height, 8);
        } else {
            ctx.fillRect(speedBtn.x, speedBtn.y, speedBtn.width, speedBtn.height);
        }
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(gameSpeedMultiplier === 2 ? '▶▶' : '▶', speedBtn.x + speedBtn.width / 2, speedBtn.y + speedBtn.height / 2 + 2);
    }

    drawToolbar(sunCount, selectedPlant, levelManager) {
        const { ctx } = this;
        ctx.fillStyle = 'rgba(139, 69, 19, 0.8)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(plantToolbar.x, plantToolbar.y, plantToolbar.width, plantToolbar.height, 10);
        else ctx.fillRect(plantToolbar.x, plantToolbar.y, plantToolbar.width, plantToolbar.height);
        ctx.fill();

        const sunIconX = plantToolbar.x + 40;
        const sunIconY = plantToolbar.y + plantToolbar.height / 2;
        
        ctx.save();
        ctx.translate(sunIconX, sunIconY);
        ctx.scale(0.8, 0.8);
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#FFEB3B';

        ctx.fillStyle = '#FFF176';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#FBC02D';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#FFF176';
        ctx.strokeStyle = '#FBC02D';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 4);
            ctx.beginPath();
            ctx.moveTo(15, -4);
            ctx.lineTo(22, 0);
            ctx.lineTo(15, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();

        ctx.fillStyle = 'black';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sunCount, plantToolbar.x + 40, plantToolbar.y + plantToolbar.height / 2 + 1);

        plantToolbar.slots.forEach(slot => {
            const levelRequirementMet = !slot.requiredLevel || (levelManager && levelManager.currentLevelNumber >= slot.requiredLevel);
            if (!levelRequirementMet) return;
            
            const isAvailable = sunCount >= slot.cost && (slot.currentCooldown || 0) <= 0;
            
            ctx.fillStyle = isAvailable ? '#8D6E63' : '#5D4037';
            if (selectedPlant === slot.type) {
                ctx.fillStyle = '#D7CCC8';
            }
            if (ctx.roundRect) ctx.roundRect(slot.x, slot.y, slot.width, slot.height, 5);
            else ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
            ctx.fill();

            ctx.strokeStyle = '#3e2723';
            ctx.lineWidth = 2;
            if (ctx.roundRect) {
                ctx.beginPath();
                ctx.roundRect(slot.x, slot.y, slot.width, slot.height, 5);
                ctx.stroke();
            } else {
                ctx.strokeRect(slot.x, slot.y, slot.width, slot.height);
            }

            if (!slot.previewInstance) {
                if (slot.type === 'Sunflower') slot.previewInstance = new Sunflower(0, 0, 0, 0);
                else if (slot.type === 'Peashooter') slot.previewInstance = new Peashooter(0, 0, 0, 0);
                else if (slot.type === 'PotatoMine') {
                    slot.previewInstance = new PotatoMine(0, 0, 0, 0);
                    slot.previewInstance.isArmed = true; 
                }
            }

            if (slot.previewInstance) {
                if (slot.previewInstance.update) {
                    slot.previewInstance.update(16);
                    if (!slot.previewInstance.animationOffset) {
                        slot.previewInstance.animationOffset = Math.random() * 10000;
                    }
                    slot.previewInstance.readyToSpawnSun = false;
                    slot.previewInstance.sunTimer = 0;
                    slot.previewInstance.swingAngle = Math.sin((Date.now() + slot.previewInstance.animationOffset) * 0.003) * 0.12;
                    slot.previewInstance.isGlowing = false;
                }

                ctx.save();
                ctx.translate(slot.x + slot.width / 2, slot.y + 28);
                ctx.scale(0.4, 0.4); 
                
                slot.previewInstance.x = 0;
                slot.previewInstance.y = 0;
                
                if (!isAvailable) {
                    ctx.globalAlpha = 0.5;
                }
                
                slot.previewInstance.draw(ctx);
                ctx.restore();
            }

            if ((slot.currentCooldown || 0) > 0 && slot.previewInstance) {
                const cooldownRatio = slot.currentCooldown / slot.previewInstance.cooldown;
                ctx.fillStyle = 'rgba(80, 80, 80, 0.7)'; 
                if (ctx.roundRect) {
                    ctx.beginPath();
                    ctx.roundRect(slot.x, slot.y, slot.width, slot.height * cooldownRatio, 5);
                    ctx.fill();
                } else {
                    ctx.fillRect(slot.x, slot.y, slot.width, slot.height * cooldownRatio);
                }
            }

            ctx.fillStyle = isAvailable ? 'white' : '#FFCDD2';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'right';
            ctx.fillText(slot.cost, slot.x + slot.width - 2, slot.y + slot.height - 2);
        });
    }

    drawShovelIcon(drawX, drawY) {
        const { ctx } = this;
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(Math.PI / 4); 
        
        ctx.fillStyle = '#8D6E63'; 
        ctx.fillRect(-4, -20, 8, 30);
        
        ctx.fillStyle = '#9E9E9E'; 
        ctx.beginPath();
        ctx.moveTo(-15, 10);
        ctx.lineTo(15, 10);
        ctx.lineTo(0, 30);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#616161';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#5D4037';
        ctx.fillRect(-10, -25, 20, 6);

        ctx.restore();
    }

    drawShovelButton(isShovelSelected) {
        const { ctx } = this;
        ctx.fillStyle = 'rgba(139, 69, 19, 0.8)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(shovelBtn.x, shovelBtn.y, shovelBtn.width, shovelBtn.height, 10);
        else ctx.fillRect(shovelBtn.x, shovelBtn.y, shovelBtn.width, shovelBtn.height);
        ctx.fill();

        if (isShovelSelected) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            if (ctx.roundRect) ctx.roundRect(shovelBtn.x, shovelBtn.y, shovelBtn.width, shovelBtn.height, 10);
            else ctx.fillRect(shovelBtn.x, shovelBtn.y, shovelBtn.width, shovelBtn.height);
            ctx.fill();
        }

        ctx.strokeStyle = isShovelSelected ? '#FFEB3B' : '#3e2723';
        ctx.lineWidth = isShovelSelected ? 3 : 2;
        if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(shovelBtn.x, shovelBtn.y, shovelBtn.width, shovelBtn.height, 10);
            ctx.stroke();
        } else {
            ctx.strokeRect(shovelBtn.x, shovelBtn.y, shovelBtn.width, shovelBtn.height);
        }

        this.drawShovelIcon(shovelBtn.x + shovelBtn.width / 2, shovelBtn.y + shovelBtn.height / 2);
    }

    drawPauseMenu() {
        const { ctx } = this;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.fillStyle = '#ecf0f1';
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(pauseMenu.x, pauseMenu.y, pauseMenu.width, pauseMenu.height, 15);
        } else {
            ctx.fillRect(pauseMenu.x, pauseMenu.y, pauseMenu.width, pauseMenu.height);
        }
        ctx.fill();

        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = '#2c3e50';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TẠM DỪNG', pauseMenu.x + pauseMenu.width / 2, pauseMenu.y + 40);

        function drawCanvasBtn(btn) {
            ctx.fillStyle = '#3498db'; 
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
            } else {
                ctx.fillRect(btn.x, btn.y, btn.width, btn.height);
            }
            ctx.fill();

            ctx.fillStyle = 'white';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(btn.text, btn.x + btn.width / 2, btn.y + btn.height / 2);
        }

        drawCanvasBtn(pauseMenu.btnResume);
        drawCanvasBtn(pauseMenu.btnMainMenu);
    }

    drawProgressBar(progress, currentLevelNumber) {
        const { ctx } = this;
        const barWidth = 200;
        const barHeight = 20;
        const x = CANVAS_WIDTH - barWidth - 160; 
        const y = CANVAS_HEIGHT - 35;

        ctx.fillStyle = '#fce29f';
        ctx.strokeStyle = '#3e2723';
        ctx.lineWidth = 4;
        ctx.font = 'bold 22px Arial';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const textLevel = `Level ${currentLevelNumber || 1}`;
        ctx.strokeText(textLevel, x - 15, y + barHeight / 2);
        ctx.fillText(textLevel, x - 15, y + barHeight / 2);

        ctx.fillStyle = '#3e414f';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, barWidth, barHeight, 5);
        else ctx.fillRect(x, y, barWidth, barHeight);
        ctx.fill();
        ctx.strokeStyle = '#1e1f26';
        ctx.lineWidth = 2;
        ctx.stroke();

        const headX = x + barWidth - barWidth * progress; 
        const greenWidth = barWidth * progress;
        
        const greenGrad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        greenGrad.addColorStop(0, '#8ced34');
        greenGrad.addColorStop(1, '#539610');
        
        if (greenWidth > 2) {
            ctx.fillStyle = greenGrad;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(headX, y + 2, greenWidth - 2, barHeight - 4, 3);
            else ctx.fillRect(headX, y + 2, greenWidth - 2, barHeight - 4);
            ctx.fill();
        }

        ctx.fillStyle = '#3e414f';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x + barWidth/2 - 50, y + barHeight, 100, 12, 3);
        else ctx.fillRect(x + barWidth/2 - 50, y + barHeight, 100, 12);
        ctx.fill();
        
        ctx.fillStyle = '#575f7a';
        ctx.font = 'bold 8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('LEVEL PROGRESS', x + barWidth/2, y + barHeight + 6);

        ctx.save();
        ctx.translate(headX, y + barHeight / 2);
        ctx.scale(0.8, 0.8);
        
        ctx.fillStyle = '#5b7553';
        ctx.beginPath();
        ctx.arc(0, -2, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#001a1a';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(-2, 8, 10, 0, Math.PI);
        ctx.fillStyle = '#3a4f32';
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(-6, -4, 4, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(-6, -4, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(4, -5, 5.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(4, -5, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    drawLevelSelect() {
        const { ctx } = this;
        ctx.fillStyle = '#2E7D32';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.fillStyle = '#1b5e20';
        ctx.fillRect(0, 0, CANVAS_WIDTH, 150);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 50px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CHỌN MÀN CHƠI', CANVAS_WIDTH / 2, 75);
        
        levelButtons.forEach(btn => {
            ctx.fillStyle = '#f39c12';
            if (ctx.roundRect) {
                ctx.beginPath();
                ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
                ctx.fill();
            } else {
                ctx.fillRect(btn.x, btn.y, btn.width, btn.height);
            }
            ctx.fillStyle = 'white';
            ctx.font = 'bold 24px Arial';
            ctx.fillText('Level ' + btn.level, btn.x + btn.width / 2, btn.y + btn.height / 2);
        });
        
        ctx.fillStyle = '#e74c3c';
        if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(backBtn.x, backBtn.y, backBtn.width, backBtn.height, 8);
            ctx.fill();
        } else {
            ctx.fillRect(backBtn.x, backBtn.y, backBtn.width, backBtn.height);
        }
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('BACK', backBtn.x + backBtn.width / 2, backBtn.y + backBtn.height / 2);
    }
}
