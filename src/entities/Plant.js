import Entity from './Entity.js';

export default class Plant extends Entity {
    constructor(x, y, col, row) {
        super(x, y, col, row);
        this.width = 70; // Kích thước cây rộng hơn để hitbox lớn hơn
        this.height = 50;
        this.health = 100;
        this.cost = 100;
        this.cooldown = 10000; // 10 giây mặc định
        this.isGlowing = false;
    }

    // Phương thức mặc định cho update (dành cho Plant cơ bản, dù không thực sự dùng)
    update(deltaTime) {
        this.updateEntity(deltaTime);
    }

    draw(ctx) {
        // Vẽ bóng đổ từ class cha
        this.drawShadow(ctx, 30);
        
        ctx.save();
        // Cập nhật hiệu ứng mất máu
        this.applyDamageFlash(ctx);

        // Vẽ nòng súng (hình chữ nhật nhỏ chìa ra bên phải)
        ctx.fillStyle = '#2E7D32';
        ctx.fillRect(this.x, this.y - 15 - 10, 35, 20);

        // Vẽ thân cây (hình tròn màu xanh)
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 15, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Viền
        ctx.strokeStyle = '#1B5E20';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.restore();
    }
}
