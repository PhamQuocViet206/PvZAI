import Plant from './Plant.js';

export default class PotatoMine extends Plant {
    constructor(x, y, col, row) {
        super(x, y, col, row);
        this.cost = 25;
        this.cooldown = 30000; // 30s thời gian chờ giữa 2 lần đặt thẻ bài
        this.health = 300;

        this.isArmed = false;
        this.armTimer = 0;

        this.isExploding = false;
        this.explosionTimer = 0;
    }

    update(deltaTime) {
        super.update(deltaTime);

        if (this.isExploding) {
            this.explosionTimer -= deltaTime;
            if (this.explosionTimer <= 0) {
                this.health = 0; // Kích hoạt bị xóa khỏi mảng plants trong main.js
            }
            return;
        }

        if (!this.isArmed) {
            this.armTimer += deltaTime;
            // Thời gian mọc là 1800 frame ~ 30 giây (mỗi frame trung bình 16.6ms)
            if (this.armTimer >= 10000) {
                this.isArmed = true;
            }
        }
    }

    draw(ctx) {
        if (this.isExploding) {
            this.drawExplosion(ctx);
            return;
        }

        // Vẽ bóng đổ từ class cha
        this.drawShadow(ctx, 25);

        ctx.save();
        this.applyDamageFlash(ctx);

        if (!this.isArmed) {
            // Trạng thái 1: Chưa mọc

            // Vẽ mô đất lún dưới đất
            ctx.fillStyle = '#6d4c41'; // Màu đất
            ctx.beginPath();
            ctx.ellipse(this.x, this.y + 10, 20, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#3e2723';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Chốt nhỏ màu xám (trông giống chốt mìn)
            ctx.fillStyle = '#9e9e9e';
            ctx.fillRect(this.x - 4, this.y - 5, 8, 15);
            ctx.strokeStyle = '#616161';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x - 4, this.y - 5, 8, 15);

            // Đỉnh chốt (núm tròn)
            ctx.beginPath();
            ctx.arc(this.x, this.y - 5, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

        } else {
            // Trạng thái 2: Đã mọc hoàn chỉnh

            // Hiệu ứng sẵn sàng (vàng lấp lánh nhẹ)
            ctx.shadowColor = 'rgba(255, 235, 59, 0.8)';
            ctx.shadowBlur = 15;

            // Thân củ khoai tây tròn màu nâu sáng
            ctx.fillStyle = '#d7ccc8';
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, 22, 18, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 0; // Tắt shadow để vẽ các chi tiết khác rõ nét

            // Viền ngoài khoai tây
            ctx.strokeStyle = '#5d4037';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Vẽ mắt (hai đốm đen)
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(this.x - 8, this.y - 2, 3.5, 0, Math.PI * 2);
            ctx.arc(this.x + 8, this.y - 2, 3.5, 0, Math.PI * 2);
            ctx.fill();

            // Chấm trắng trong mắt tạo độ sâu
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(this.x - 9, this.y - 3, 1.5, 0, Math.PI * 2);
            ctx.arc(this.x + 7, this.y - 3, 1.5, 0, Math.PI * 2);
            ctx.fill();

            // Răng nhỏ
            ctx.fillStyle = 'white';
            ctx.fillRect(this.x + 3, this.y + 6, 4, 5);
            ctx.fillRect(this.x + 8, this.y + 6, 4, 5);
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x + 3, this.y + 6, 4, 5);
            ctx.strokeRect(this.x + 8, this.y + 6, 4, 5);

            // Vẽ chân đế của đèn LED
            ctx.fillStyle = '#bdbdbd';
            ctx.fillRect(this.x - 3, this.y - 25, 6, 8);
            ctx.strokeRect(this.x - 3, this.y - 25, 6, 8);

            // Đèn LED đỏ nhấp nháy trên đỉnh
            // Thay đổi trạng thái blink mỗi 200ms
            const blink = Math.floor(Date.now() / 200) % 2 === 0;
            ctx.fillStyle = blink ? '#ff5252' : '#8e0000';
            ctx.beginPath();
            ctx.arc(this.x, this.y - 28, 5, 0, Math.PI * 2);
            ctx.fill();
            if (blink) {
                ctx.shadowColor = 'red';
                ctx.shadowBlur = 10;
                ctx.fill();
                ctx.shadowBlur = 0;
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    drawExplosion(ctx) {
        ctx.save();

        // Vòng tròn lửa cam lan rộng
        ctx.fillStyle = 'rgba(255, 152, 0, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 60, 0, Math.PI * 2);
        ctx.fill();

        // Vòng tròn đỏ mạnh bên trong
        ctx.fillStyle = 'rgba(244, 67, 54, 0.9)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 40, 0, Math.PI * 2);
        ctx.fill();

        // Lõi vàng rực rỡ
        ctx.fillStyle = 'rgba(255, 235, 59, 1)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
        ctx.fill();

        // Chữ SPUDOW! màu trắng rực rỡ
        ctx.fillStyle = 'white';
        ctx.font = 'bold 36px "Arial Black", Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'red';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillText('SPUDOW!', this.x, this.y - 20);

        ctx.restore();
    }

    explode(zombiesArray) {
        this.isExploding = true;
        this.explosionTimer = 500; // Tồn tại 0.5 giây

        // Gây 1800 damage cho tất cả zombie đang đứng trong CÙNG Ô LƯỚI
        for (const zombie of zombiesArray) {
            // Kiểm tra zombie có nằm trong cùng 1 cell không (bán kính nổ lớn hơn một chút để trúng zombie kích nổ)
            const isSameCell = zombie.row === this.row && 
                             Math.abs(zombie.x - this.x) < 60;
            
            if (zombie.state !== 'DYING' && isSameCell) {
                zombie.health -= 1800;
                if (zombie.health <= 0) {
                    zombie.state = 'DYING';
                    zombie.health = 0;
                }
            }
        }
    }
}
