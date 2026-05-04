export default class Trophy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 80;
        this.particles = [];
        this.time = 0;
        
        // Rơi nhẹ xuống đất
        this.targetY = y + 20; // Rơi xuống 20px
        this.vy = -3; // Nảy nhẹ lên
        this.gravity = 0.2;
        this.isLanded = false;
    }

    update(deltaTime) {
        this.time += deltaTime;
        
        if (!this.isLanded) {
            this.y += this.vy;
            this.vy += this.gravity;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.isLanded = true;
            }
        }

        // Tạo particles lấp lánh (Sparkle particles)
        if (Math.random() < 0.3) {
            this.particles.push({
                x: this.x + (Math.random() - 0.5) * 80,
                y: this.y + (Math.random() - 0.5) * 80,
                life: 1.0,
                speedY: -0.5 - Math.random() * 0.5,
                size: Math.random() * 3 + 1
            });
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.y += p.speedY;
            p.life -= deltaTime * 0.001;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Hiệu ứng phát sáng
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#FFD700';

        // --- Vẽ hình chiếc cúp ---
        ctx.fillStyle = '#FFD700'; // Vàng kim
        ctx.strokeStyle = '#B8860B'; // Vàng sẫm
        ctx.lineWidth = 3;

        // Đế cúp
        ctx.fillRect(-20, 30, 40, 10);
        ctx.strokeRect(-20, 30, 40, 10);
        
        // Cổ cúp
        ctx.beginPath();
        ctx.moveTo(-10, 30);
        ctx.lineTo(-5, 10);
        ctx.lineTo(5, 10);
        ctx.lineTo(10, 30);
        ctx.fill();
        ctx.stroke();

        // Bầu cúp
        ctx.beginPath();
        ctx.arc(0, -10, 20, 0, Math.PI, false); // Nửa dưới
        ctx.lineTo(-25, -25);
        ctx.lineTo(25, -25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền trên cúp
        ctx.fillStyle = '#FFF8DC';
        ctx.beginPath();
        ctx.ellipse(0, -25, 25, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 2 Quai cúp
        ctx.beginPath();
        ctx.arc(-25, -10, 12, -Math.PI/2, Math.PI/2, true);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(25, -10, 12, -Math.PI/2, Math.PI/2, false);
        ctx.stroke();

        ctx.restore();

        // Vẽ particles lấp lánh
        ctx.save();
        for (let p of this.particles) {
            ctx.fillStyle = `rgba(255, 255, 255, ${p.life})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'white';
            ctx.beginPath();
            // Hình thoi nhỏ lấp lánh
            ctx.moveTo(p.x, p.y - p.size);
            ctx.lineTo(p.x + p.size/2, p.y);
            ctx.lineTo(p.x, p.y + p.size);
            ctx.lineTo(p.x - p.size/2, p.y);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    checkClick(px, py) {
        // Tọa độ click bounding box đơn giản
        return px >= this.x - 40 && px <= this.x + 40 &&
               py >= this.y - 40 && py <= this.y + 50;
    }
}
