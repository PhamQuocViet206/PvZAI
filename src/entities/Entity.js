export default class Entity {
    constructor(x, y, col, row) {
        this.x = x;
        this.y = y;
        this.col = col;
        this.row = row;
        this._health = 100;
        this.maxHealth = 100;
        this.damageFlashTimer = 0;
    }

    get health() { return this._health; }
    set health(value) {
        // Nếu máu giảm, kích hoạt hiệu ứng flash
        if (value < this._health) {
            this.damageFlashTimer = 150; // Sáng lên trong 150ms
        }
        this._health = value;
    }

    updateEntity(deltaTime) {
        if (this.damageFlashTimer > 0) {
            this.damageFlashTimer -= deltaTime;
        }
    }

    drawShadow(ctx, yOffset = 35) {
        ctx.save();
        ctx.translate(this.x, this.y + yOffset);
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        // Hình bầu dục đen mờ dưới chân
        ctx.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    applyDamageFlash(ctx) {
        if (this.damageFlashTimer > 0) {
            // Sáng lên nhẹ khi bị trúng đòn
            ctx.filter = 'brightness(135%) saturate(110%)';
        } else {
            ctx.filter = 'none';
        }
    }
}
