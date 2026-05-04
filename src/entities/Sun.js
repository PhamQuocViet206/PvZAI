export default class Sun {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.isCollected = false;
        
        // Vị trí rơi xuống ngẫu nhiên trên sân cỏ
        this.destY = y + 200 + Math.random() * 300; 
        
        this.velocity = 0.8; // Tốc độ rơi
        this.collectionSpeed = 15; // Tốc độ bay về toolbar khi được thu thập
        
        this.radius = 25;
        this.value = 50; // Giá trị của 1 mặt trời
        this.isDone = false; // Đánh dấu khi đã bay đến đích
        
        // Vòng đời
        this.lifespan = 10000; // 10 giây
        this.age = 0;
        this.opacity = 1;
    }

    update(deltaTime) {
        if (!this.isCollected) {
            // Tăng tuổi
            this.age += deltaTime;
            if (this.age > this.lifespan) {
                // Mờ dần trong 2 giây cuối
                this.opacity -= deltaTime / 2000;
                if (this.opacity <= 0) {
                    this.isDone = true;
                    this.value = 0; // Hết hạn thì không được cộng điểm
                }
            }
            
            // Rơi xuống cho đến khi đạt destY
            if (this.y < this.destY) {
                this.y += (this.velocity * deltaTime) / 16;
            }
        } else {
            // Đã được thu thập thì không bị mờ
            this.opacity = 1;
            // Tính toán khoảng cách và góc bay về phía Toolbar (targetX, targetY)
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Nếu đã tới đích
            if (distance < this.collectionSpeed) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.isDone = true; // Sẵn sàng bị xóa và cộng điểm
            } else {
                // Di chuyển dần về đích
                this.x += (dx / distance) * this.collectionSpeed;
                this.y += (dy / distance) * this.collectionSpeed;
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.opacity);
        ctx.translate(this.x, this.y);
        
        // Cho xoay từ từ (Tuỳ chọn để trông mượt hơn)
        ctx.rotate(Date.now() / 1000);
        
        // Hiệu ứng phát sáng
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#FFEB3B';
        
        // Vẽ hình đa giác 8 cánh
        ctx.fillStyle = '#FFEB3B';
        ctx.strokeStyle = '#F57F17';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        const spikes = 8;
        const outerRadius = this.radius;
        const innerRadius = this.radius * 0.65;
        
        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / spikes;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Vẽ vòng tròn nhỏ ở giữa
        ctx.shadowBlur = 0; // Tắt glow cho vòng tròn trong
        ctx.beginPath();
        ctx.arc(0, 0, innerRadius * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF59D';
        ctx.fill();
        ctx.stroke();
        
        ctx.restore();
    }
}
