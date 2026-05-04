import Plant from './Plant.js';

export default class Peashooter extends Plant {
    constructor(x, y, col, row) {
        super(x, y, col, row);
        this.cost = 100;
        this.cooldown = 10000;
        
        // Thuộc tính bắn
        this.fireRate = 1500; // 1.5 giây mỗi viên
        this.fireTimer = 0;
        this.readyToFire = false;
        
        // Hiệu ứng giật nòng
        this.recoil = 0; // Giá trị từ 0 đến 1
        
        // Animation đung đưa
        this.animationOffset = Math.random() * 10000;
        this.swingAngle = 0;
    }

    update(deltaTime, zombies) {
        this.updateEntity(deltaTime); // Cập nhật Entity
        
        // Animation lắc lư nhẹ hơn Sunflower
        this.swingAngle = Math.sin((Date.now() + this.animationOffset) * 0.003) * 0.05;

        // Phục hồi nòng súng sau khi giật
        if (this.recoil > 0) {
            this.recoil -= deltaTime * 0.005; // Tốc độ hồi nòng
            if (this.recoil < 0) this.recoil = 0;
        }

        // Logic ngắm bắn
        let targetExists = false;
        if (zombies) {
            for (let z of zombies) {
                // Kiểm tra cùng hàng và zombie đang ở phía trước (bên phải cây)
                if (z.row === this.row && z.x > this.x && z.x < 1300) {
                    targetExists = true;
                    break; // Chỉ cần thấy 1 mục tiêu là đủ
                }
            }
        }

        if (targetExists) {
            this.fireTimer += deltaTime;
            if (this.fireTimer >= this.fireRate) {
                this.fireTimer = 0;
                this.recoil = 1; // Kích hoạt giật nòng
                this.readyToFire = true; // Báo hiệu cho main.js sinh viên đậu
            }
        } else {
            // Nếu không có mục tiêu, từ từ reset timer
            if (this.fireTimer > 0) {
                this.fireTimer -= deltaTime * 0.5;
                if (this.fireTimer < 0) this.fireTimer = 0;
            }
        }
    }

    draw(ctx) {
        // Bóng đổ từ Entity
        this.drawShadow(ctx, 35);

        ctx.save();
        
        // Hiệu ứng damage flash
        this.applyDamageFlash(ctx);
        
        // Dời gốc tọa độ xuống rễ
        ctx.translate(this.x, this.y + 35);
        
        // Thu nhỏ kích thước cây
        ctx.scale(0.8, 0.8);
        
        const colorLightGreen = '#8ce034';
        const colorMedGreen = '#4cc03b';
        const colorDarkGreen = '#072e00';
        
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.lineWidth = 3;

        // --- 1. Vẽ 4 lá lớn dưới gốc ---
        // Hàm vẽ một lá gai góc
        function drawLeaf(context, x, y, scaleX, scaleY, rotation) {
            context.save();
            context.translate(x, y);
            context.rotate(rotation);
            context.scale(scaleX, scaleY);
            
            context.fillStyle = colorMedGreen;
            context.strokeStyle = colorDarkGreen;
            
            context.beginPath();
            context.moveTo(0, 0);
            context.quadraticCurveTo(15, -15, 30, -5);
            context.quadraticCurveTo(40, 5, 35, 20);
            context.quadraticCurveTo(15, 15, 0, 0);
            context.fill();
            context.stroke();
            
            // Gân lá
            context.lineWidth = 2;
            context.beginPath();
            context.moveTo(0, 0);
            context.quadraticCurveTo(15, -2, 25, 5);
            context.stroke();
            
            context.restore();
        }
        
        // Vẽ 4 lá gốc (các hướng khác nhau)
        drawLeaf(ctx, 0, 0, -0.9, 0.9, Math.PI / 6);   // Trái sau
        drawLeaf(ctx, 0, 0, 0.9, 0.9, -Math.PI / 6);   // Phải sau
        drawLeaf(ctx, 0, 2, -1.1, 1.1, Math.PI / 10);  // Trái trước
        drawLeaf(ctx, 0, 2, 1.1, 1.1, -Math.PI / 10);  // Phải trước

        // --- 2. Xoay thân và đầu theo hiệu ứng ---
        ctx.rotate(this.swingAngle);

        // --- 3. Thân cây (Stem) uốn cong ---
        ctx.fillStyle = '#1c881c';
        ctx.strokeStyle = colorDarkGreen;
        ctx.beginPath();
        ctx.moveTo(-5, 5);
        ctx.bezierCurveTo(-15, -10, -10, -25, -2, -45);
        ctx.lineTo(8, -45);
        ctx.bezierCurveTo(2, -25, 5, -10, 5, 5);
        ctx.fill();
        ctx.stroke();

        // Dời lên đỉnh cuống
        ctx.translate(0, -45);

        if (this.isGlowing) {
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#FFEB3B';
        }

        // --- 4. Lá sau đầu (Leaf behind head) ---
        ctx.fillStyle = colorMedGreen;
        ctx.beginPath();
        ctx.moveTo(-15, -5);
        ctx.quadraticCurveTo(-40, -25, -55, -5);
        ctx.quadraticCurveTo(-35, 15, -15, 5);
        ctx.fill(); 
        ctx.stroke();
        
        // Gân lá sau đầu
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.quadraticCurveTo(-35, -5, -45, -5);
        ctx.stroke();
        ctx.lineWidth = 3;

        // --- Cổ áo (Collar) ---
        ctx.fillStyle = '#1c881c';
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(2, 2, 8, 4, 0, 0, Math.PI*2);
        else ctx.arc(2, 2, 6, 0, Math.PI*2);
        ctx.fill(); 
        ctx.stroke();

        // --- 5. Quả đầu (Head) ---
        ctx.fillStyle = colorLightGreen;
        ctx.beginPath();
        if (ctx.ellipse) {
            ctx.ellipse(-2, -5, 28, 26, -Math.PI / 12, 0, Math.PI * 2);
        } else {
            ctx.arc(-2, -5, 26, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();

        // Highlight trên đầu (Đốm sáng oval)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        if (ctx.ellipse) {
            ctx.ellipse(-14, -18, 10, 6, -Math.PI / 8, 0, Math.PI * 2);
        } else {
            ctx.arc(-14, -18, 8, 0, Math.PI * 2);
        }
        ctx.fill();

        // --- 6. Ống bắn (Snout) ---
        const snoutEndX = 38 - this.recoil * 10;
        
        // Fill che lấp viền phải của Head để tạo cảm giác liền mạch
        ctx.fillStyle = colorLightGreen;
        ctx.beginPath();
        ctx.moveTo(10, -22); 
        ctx.lineTo(snoutEndX, -18);
        ctx.lineTo(snoutEndX, 15);
        ctx.lineTo(10, 22); 
        ctx.fill();
        
        // Viền trên nòng súng
        ctx.beginPath();
        ctx.moveTo(18, -19); // Mép đầu
        ctx.quadraticCurveTo((18 + snoutEndX)/2, -18.5, snoutEndX, -18);
        ctx.stroke();
        
        // Viền dưới nòng súng
        ctx.beginPath();
        ctx.moveTo(19, 14); // Mép đầu
        ctx.quadraticCurveTo((19 + snoutEndX)/2, 14.5, snoutEndX, 15);
        ctx.stroke();

        // Miệng / Lỗ nòng súng
        ctx.fillStyle = '#3a871f'; // Vành ngoài đậm hơn
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(snoutEndX, -1.5, 7, 16.5, 0, 0, Math.PI * 2);
        else ctx.arc(snoutEndX, -1.5, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Lỗ trong đen
        ctx.fillStyle = '#0a1a08';
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(snoutEndX + 1, -1.5, 4, 13, 0, 0, Math.PI * 2);
        else ctx.arc(snoutEndX + 1, -1.5, 8, 0, Math.PI * 2);
        ctx.fill();

        // --- 7. Hai Mắt ---
        ctx.fillStyle = '#000000';
        ctx.shadowBlur = 0; // Tắt glow
        
        // Mắt trái
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(6, -9, 4.5, 7, Math.PI / 10, 0, Math.PI * 2);
        else ctx.arc(6, -9, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Mắt phải (Xa hơn)
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(18, -10, 3.5, 6, Math.PI / 10, 0, Math.PI * 2);
        else ctx.arc(18, -10, 4, 0, Math.PI * 2);
        ctx.fill();

        // Chấm sáng (Highlight) trong mắt
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(4.5, -11, 1.8, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(16.5, -11.5, 1.5, 0, Math.PI*2); ctx.fill();

        ctx.restore();
    }
}
