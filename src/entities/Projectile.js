export default class Projectile {
    constructor(x, y, row) {
        this.x = x;
        this.y = y;
        this.row = row;
        this.speed = 4;
        this.damage = 20; // 5 viên đạn sẽ giết 1 zombie (máu 100)
        this.radius = 8;
        this.markedForDeletion = false;
    }

    update() {
        this.x += this.speed;
        
        // Đánh dấu xóa nếu bay ra khỏi mép phải màn hình
        if (this.x > 1300) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Vẽ viên đậu xanh
        ctx.fillStyle = '#7CB342';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Viền đậm
        ctx.strokeStyle = '#33691E';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Vệt sáng (Highlight) tạo độ bóng 3D
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(this.x - 2, this.y - 2, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    checkCollision(zombie) {
        // Kiểm tra va chạm (cùng hàng và giao nhau trục X)
        if (zombie.row === this.row) {
            const leftDist = this.x + this.radius;
            const rightDist = this.x - this.radius;
            const zombieLeft = zombie.x - zombie.width / 2;
            const zombieRight = zombie.x + zombie.width / 2;

            if (leftDist > zombieLeft && rightDist < zombieRight) {
                return true;
            }
        }
        return false;
    }
}
