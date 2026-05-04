export default class Zombie {
    constructor(x, y, row) {
        this.x = x;
        this.y = y;
        this.row = row; // Hàng trên lưới (0-4)
        this.width = 40;
        this.height = 80;
        this._health = 200;
        this.speed = 0.5; // Giảm tốc độ di chuyển
        this.damagePerSecond = 80; // Sát thương lên cây mỗi giây
        this.state = 'WALKING'; // Có 4 trạng thái: 'IDLE', 'WALKING', 'EATING', 'DYING'
        this.damageFlashTimer = 0;

        // Bộ đếm thời gian cho animation
        this.animationTimer = Math.random() * 1000;
        this.deathTimer = 0;
        this.deathAngle = 0;
    }

    get health() {
        return this._health;
    }

    set health(value) {
        if (value < this._health) {
            this.damageFlashTimer = 150;
        }
        this._health = value;
    }

    update(deltaTime) {
        this.animationTimer += deltaTime;
        if (this.damageFlashTimer > 0) {
            this.damageFlashTimer -= deltaTime;
        }

        if (this.state === 'WALKING') {
            this.x -= this.speed * (deltaTime / 16); // Chuẩn hóa theo deltaTime
        } else if (this.state === 'DYING') {
            this.deathTimer += deltaTime;
            this.deathAngle = Math.min(Math.PI / 1.8, this.deathTimer * 0.0015);
        }
    }

    applyDamageFlash(ctx) {
        if (this.damageFlashTimer > 0) {
            ctx.filter = 'brightness(135%) saturate(110%)';
        } else {
            ctx.filter = 'none';
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y); // Dời tâm về vị trí zombie (giữa ô)
        
        // --- Vẽ bóng dưới chân ---
        ctx.save();
        ctx.translate(0, 35); // Dời xuống mặt đất
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        this.applyDamageFlash(ctx);

        // Tính toán các offset dựa trên animation state
        let bobY = 0; // Đầu và thân nhấp nhô
        let armBobY = 0; // Tay nhấp nhô
        let legSwing = 0; // Chân bước đi
        let bodyBend = 0; // Cúi người khi ăn

        const time = this.animationTimer;

        if (this.state === 'IDLE') {
            bobY = Math.sin(time * 0.005) * 2;
            armBobY = bobY;
        } else if (this.state === 'WALKING') {
            bobY = Math.sin(time * 0.008) * 3;
            armBobY = bobY;
            legSwing = Math.sin(time * 0.008) * 8; // Chân đung đưa biên độ 8px
        } else if (this.state === 'EATING') {
            // Ăn cây: cúi xuống, tay và đầu nhấp nhô mạnh với biên độ lớn
            bobY = Math.sin(time * 0.015) * 6;
            armBobY = Math.sin(time * 0.015) * 12;
            bodyBend = Math.PI / 12; // Cúi về phía trước (trái) một góc nhỏ
            ctx.translate(0, bobY);
            ctx.rotate(-bodyBend); // Cúi người
        }

        // --- BẮT ĐẦU VẼ CHI TIẾT THEO ẢNH ---

        ctx.strokeStyle = '#001a1a'; // Viền đen/xanh cực thẫm cho toàn bộ
        ctx.lineWidth = 2;
        const strokeFill = () => { ctx.fill(); ctx.stroke(); };

        // 1. Chân & Giày
        ctx.fillStyle = '#6b3e10'; // Nâu

        // Giày phải (Background)
        ctx.save();
        ctx.translate(5 + legSwing, 30);
        ctx.beginPath();
        // Hình bán nguyệt làm giày
        ctx.arc(0, 0, 10, Math.PI, 0);
        ctx.lineTo(10, 10);
        ctx.lineTo(-10, 10);
        ctx.closePath();
        strokeFill();
        ctx.restore();

        // Giày trái (Foreground)
        ctx.save();
        ctx.translate(-15 - legSwing, 30);
        ctx.beginPath();
        ctx.arc(0, 0, 10, Math.PI, 0);
        ctx.lineTo(10, 10);
        ctx.lineTo(-10, 10);
        ctx.closePath();
        strokeFill();
        ctx.restore();

        const isDying = this.state === 'DYING';
        
        let headThrowX = 0;
        let headThrowY = 0;
        let headSpin = 0;

        if (isDying) {
            const t = this.deathTimer;
            headThrowX = t * 0.02; // Văng nhẹ ra sau (vẫn trong cùng hàng)

            // Tính toán quỹ đạo rơi với trọng lực g=0.0015, vận tốc ban đầu v0=-0.25
            let y = -0.25 * t + 0.00075 * t * t;
            
            // Mặt đất so với gốc (-40) là khoảng +75.
            if (y < 75) {
                headThrowY = y;
                headSpin = t * 0.01;
            } else {
                // Tới mặt đất, nảy lên một cái nhẹ
                // Tới y=75 tại thời gian t_impact khoảng 524ms
                let tAfter = t - 524;
                // Vận tốc nảy lên v1 = -0.15
                let bounceY = 75 - 0.15 * tAfter + 0.00075 * tAfter * tAfter;
                
                if (bounceY > 75) {
                    headThrowY = 75; // Nằm im trên đất
                    headSpin = 524 * 0.01 + 200 * 0.01; // Giữ nguyên góc xoay cuối
                } else {
                    headThrowY = bounceY;
                    headSpin = t * 0.01; // Tiếp tục xoay khi đang nảy
                }
            }
        }

        const fallAngle = isDying ? this.deathAngle : 0;
        // Thân bẹp dúm lại
        const squish = isDying ? Math.max(0.1, 1 - this.deathTimer * 0.002) : 1;

        if (this.state !== 'EATING' && !isDying) {
            ctx.translate(0, bobY);
        }

        ctx.save();
        if (isDying) {
            ctx.translate(0, 40); 
            ctx.scale(1, squish);
            ctx.translate(0, -40);
            ctx.rotate(fallAngle);
        }

        // 2. Quần (Pants) - Hình chữ nhật xanh đậm
        ctx.fillStyle = '#103040';
        ctx.fillRect(-22, 10, 35, 15);
        ctx.strokeRect(-22, 10, 35, 15);

        // 3. Áo khoác nâu (Coat)
        ctx.fillStyle = '#8b4513';
        ctx.beginPath();
        ctx.moveTo(-15, -25); // Cổ áo
        // Lưng thẳng hơn, giảm độ cong để texture đứng đắn hơn
        ctx.lineTo(13, -25);
        ctx.lineTo(13, 10);
        ctx.lineTo(-22, 10);
        ctx.closePath();
        strokeFill();

        // 4. Cà vạt đỏ (Tie)
        ctx.fillStyle = '#d30000';
        ctx.beginPath();
        ctx.moveTo(-10, -25);
        ctx.lineTo(-2, 5);
        ctx.lineTo(-15, 5);
        ctx.closePath();
        strokeFill();

        // 5. Hai bàn tay tròn (Floating hands)
        ctx.fillStyle = '#405d3a'; // Xanh lá xỉn

        // Tay sau (Phải)
        ctx.beginPath();
        ctx.arc(-22, -2 + armBobY, 8, 0, Math.PI * 2);
        strokeFill();

        // Tay trước (Trái) vươn xa hơn
        ctx.beginPath();
        ctx.arc(-42, -5 + armBobY, 8, 0, Math.PI * 2);
        strokeFill();

        ctx.restore();

        // 6. Đầu (Head)
        ctx.save();
        ctx.translate(-5, -40);
        if (isDying) {
            ctx.translate(headThrowX, headThrowY);
            ctx.rotate(headSpin);
        }

        // Mặt tròn xanh
        ctx.fillStyle = '#405d3a';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        strokeFill();

        // Miệng đỏ bầm
        ctx.fillStyle = '#d30000';
        ctx.beginPath();
        // Hình bán nguyệt lệch trái
        ctx.arc(-14, 15, 10, Math.PI, 0);
        ctx.closePath();
        strokeFill();

        // 2 chiếc răng vuông xám
        ctx.fillStyle = '#808080';
        // Răng trên
        ctx.fillRect(-22, 13, 5, 5);
        ctx.strokeRect(-22, 13, 5, 5);
        // Răng dưới
        ctx.fillRect(-10, 17, 5, 5);
        ctx.strokeRect(-10, 17, 5, 5);

        // Mắt phải (Phía sau)
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(-4, -5, 8, 0, Math.PI * 2);
        strokeFill();

        // Mắt trái (Phía trước, to hơn)
        ctx.beginPath();
        ctx.arc(-18, -6, 11, 0, Math.PI * 2);
        strokeFill();

        ctx.restore();
        ctx.restore();
    }
}
