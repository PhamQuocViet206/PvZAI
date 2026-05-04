import Zombie from './Zombie.js';

export default class ConeheadZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row);
        this.armor = 300;
        
        this.coneFalling = false;
        this.coneFallTimer = 0;
        this.coneDead = false;
    }

    get health() {
        return super.health;
    }

    set health(value) {
        if (value < super.health) {
            const damage = super.health - value;
            if (this.armor > 0) {
                this.armor -= damage;
                if (this.armor < 0) {
                    super.health = super.health + this.armor; 
                    this.armor = 0;
                } else {
                    this.damageFlashTimer = 150;
                }
            } else {
                super.health = value;
            }
        } else {
            super.health = value;
        }
    }

    update(deltaTime) {
        super.update(deltaTime);

        if (this.armor <= 0 && !this.coneFalling && !this.coneDead) {
            this.coneFalling = true;
            this.coneFallTimer = 0;
        }

        if (this.coneFalling) {
            this.coneFallTimer += deltaTime;
            if (this.coneFallTimer > 1000) { 
                this.coneDead = true;
                this.coneFalling = false;
            }
        }
    }

    drawCone(ctx) {
        ctx.save();
        
        // Dời lên đỉnh đầu (bán kính đầu là 26)
        ctx.translate(0, -22); 
        
        ctx.fillStyle = '#ff6600'; // Cam rực rỡ
        ctx.strokeStyle = '#001a1a';
        ctx.lineWidth = 2;
        
        // Hình dáng cọc (Tam giác)
        ctx.beginPath();
        ctx.moveTo(0, -35); // Đỉnh cọc
        ctx.lineTo(15, 5);  // Góc phải dưới
        ctx.lineTo(-15, 5); // Góc trái dưới
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Vạch kẻ trắng ở giữa
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.moveTo(-9, -10);
        ctx.lineTo(9, -10);
        ctx.lineTo(12, 0);
        ctx.lineTo(-12, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Đế cọc
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.ellipse(0, 5, 20, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Nứt vỡ khi armor <= 150
        if (this.armor <= 150 && this.armor > 0) {
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-5, -20);
            ctx.lineTo(0, -15);
            ctx.lineTo(-3, -10);
            ctx.lineTo(2, -5);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(8, -10);
            ctx.lineTo(5, -5);
            ctx.lineTo(8, 0);
            ctx.stroke();
        }

        ctx.restore();
    }

    draw(ctx) {
        // Vẽ toàn bộ phần thân Zombie gốc
        super.draw(ctx);
        
        if (this.coneDead) return;

        ctx.save();
        ctx.translate(this.x, this.y); 

        // Nếu cọc đang rơi, vẽ nó mờ dần và văng đi
        if (this.coneFalling) {
            const t = this.coneFallTimer;
            let dropX = t * 0.05;
            let dropY = -0.2 * t + 0.001 * t * t; 
            let dropAngle = t * 0.005;
            let opacity = Math.max(0, 1 - (t / 1000));
            
            ctx.globalAlpha = opacity;
            
            // Dời lên ngang đầu để rơi từ đó
            let bobY = 0;
            const time = this.animationTimer;
            if (this.state === 'IDLE') bobY = Math.sin(time * 0.005) * 2;
            else if (this.state === 'WALKING') bobY = Math.sin(time * 0.008) * 3;
            else if (this.state === 'EATING') bobY = Math.sin(time * 0.015) * 6;
            
            ctx.translate(-5 + dropX, -40 + bobY + dropY);
            ctx.rotate(dropAngle);
            this.drawCone(ctx);
            
            ctx.restore();
            return;
        }

        // Tính toán lại transform của đầu để cọc lấp đúng chỗ
        const time = this.animationTimer;
        let bobY = 0;
        let bodyBend = 0;

        if (this.state === 'IDLE') {
            bobY = Math.sin(time * 0.005) * 2;
        } else if (this.state === 'WALKING') {
            bobY = Math.sin(time * 0.008) * 3;
        } else if (this.state === 'EATING') {
            bobY = Math.sin(time * 0.015) * 6;
            bodyBend = Math.PI / 12;
            ctx.translate(0, bobY);
            ctx.rotate(-bodyBend);
        }

        const isDying = this.state === 'DYING';
        if (this.state !== 'EATING' && !isDying) {
            ctx.translate(0, bobY);
        }

        ctx.translate(-5, -40);

        if (isDying) {
            const t = this.deathTimer;
            let headThrowX = t * 0.02;
            let headThrowY = 0;
            let headSpin = 0;
            let y = -0.25 * t + 0.00075 * t * t;
            
            if (y < 75) {
                headThrowY = y;
                headSpin = t * 0.01;
            } else {
                let tAfter = t - 524;
                let bounceY = 75 - 0.15 * tAfter + 0.00075 * tAfter * tAfter;
                if (bounceY > 75) {
                    headThrowY = 75;
                    headSpin = 524 * 0.01 + 200 * 0.01;
                } else {
                    headThrowY = bounceY;
                    headSpin = t * 0.01;
                }
            }
            ctx.translate(headThrowX, headThrowY);
            ctx.rotate(headSpin);
        }

        this.drawCone(ctx);
        ctx.restore();
    }
}
