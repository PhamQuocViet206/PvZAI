import Plant from './Plant.js';

export default class Sunflower extends Plant {
    constructor(x, y, col, row) {
        super(x, y, col, row);
        this.cost = 50;
        this.cooldown = 10000; // 10 giây mặc định
        this.sunTimer = 0;
        this.swingAngle = 0;
        this.isGlowing = false;
        
        // Biến phụ trợ để main.js nhận biết khi nào sinh Mặt trời
        this.readyToSpawnSun = false;

        // Thêm offset ngẫu nhiên để mỗi cây đung đưa độc lập với nhau
        this.animationOffset = Math.random() * 10000;
    }

    update(deltaTime) {
        this.updateEntity(deltaTime); // Cập nhật hiệu ứng Entity cơ bản
        // Tăng timer đếm giờ
        this.sunTimer += deltaTime;

        // Tính góc lắc lư: Sử dụng hàm sine cộng với offset ngẫu nhiên
        this.swingAngle = Math.sin((Date.now() + this.animationOffset) * 0.003) * 0.12;

        // Sau 20 giây (20000ms), bắt đầu phát sáng
        if (this.sunTimer > 20000) {
            this.isGlowing = true;
        }

        // Sau khi phát sáng thêm khoảng 2 giây (Tổng 22000ms), đặt cờ sẵn sàng sinh mặt trời
        if (this.sunTimer > 22000) {
            this.readyToSpawnSun = true;
            this.sunTimer = 0; // Reset timer cho chu kỳ tiếp theo
            this.isGlowing = false; // Tắt phát sáng
        }
    }

    draw(ctx) {
        // Bóng đổ từ Entity (giữa thân và lá)
        this.drawShadow(ctx, 35);
        
        // Lưu trạng thái Context
        ctx.save();
        
        // Áp dụng hiệu ứng nhận sát thương (Flash)
        this.applyDamageFlash(ctx);
        
        // Dời gốc tọa độ xuống phần gốc rễ (khoảng y + 35) để làm tâm xoay (pivot)
        ctx.translate(this.x, this.y + 35);
        
        // Thu nhỏ kích thước cây
        ctx.scale(0.8, 0.8);
        
        // --- 1. Vẽ 2 lá lớn có viền đen dày (giống hình mẫu) ---
        ctx.fillStyle = '#399f16'; // Xanh lá
        ctx.strokeStyle = '#000000'; // Viền đen
        ctx.lineWidth = 3;

        // Lá trái
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.quadraticCurveTo(-30, 10, -35, -5);
        ctx.quadraticCurveTo(-20, -20, 0, 0);
        ctx.fill();
        ctx.stroke();

        // Lá phải
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.quadraticCurveTo(30, 10, 35, -5);
        ctx.quadraticCurveTo(20, -20, 0, 0);
        ctx.fill();
        ctx.stroke();

        // --- 2. Xoay thân và đầu hoa (Hiệu ứng con lắc) ---
        ctx.rotate(this.swingAngle);

        // Vẽ thân cây (Stem)
        ctx.fillStyle = '#399f16';
        ctx.beginPath();
        ctx.moveTo(-4, -40);
        ctx.lineTo(4, -40);
        ctx.lineTo(4, 5);
        ctx.lineTo(-4, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // --- 3. Dời tâm lên đỉnh cuống để vẽ đầu hoa ---
        ctx.translate(0, -40);

        // Bật hiệu ứng phát sáng nếu đã đủ giờ
        if (this.isGlowing) {
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#FFEB3B';
        }

        // --- 4. Cánh hoa (Petals) ---
        ctx.fillStyle = '#ffce00'; // Vàng cam tươi
        ctx.lineWidth = 3;
        
        const numPetals = 16;
        for (let i = 0; i < numPetals; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / numPetals);
            ctx.beginPath();
            if (ctx.ellipse) {
                ctx.ellipse(0, -26, 7, 10, 0, 0, Math.PI * 2);
            } else {
                ctx.arc(0, -26, 7, 0, Math.PI * 2);
            }
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // --- 5. Khuôn mặt (Face) ---
        ctx.shadowBlur = 0; 
        
        // Gradient cho khuôn mặt (màu nâu sẫm viền ngoài, nâu sáng trung tâm)
        const faceGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 22);
        faceGrad.addColorStop(0, '#9a6b41');
        faceGrad.addColorStop(1, '#653a15');
        
        ctx.fillStyle = faceGrad;
        ctx.beginPath();
        if (ctx.ellipse) {
            ctx.ellipse(0, 0, 24, 20, 0, 0, Math.PI * 2);
        } else {
            ctx.arc(0, 0, 22, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();

        // 2 Mắt hình oval đen
        ctx.fillStyle = '#000000';
        // Mắt trái
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(-8, -4, 3, 6, 0, 0, Math.PI * 2);
        else ctx.arc(-8, -4, 3, 0, Math.PI * 2);
        ctx.fill();
        // Mắt phải
        ctx.beginPath();
        if (ctx.ellipse) ctx.ellipse(8, -4, 3, 6, 0, 0, Math.PI * 2);
        else ctx.arc(8, -4, 3, 0, Math.PI * 2);
        ctx.fill();

        // Highlight (chấm sáng nhỏ ở mắt)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-8, -6, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(8, -6, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Miệng cười
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.bezierCurveTo(-12, 8, 0, 14, 12, 8);
        ctx.stroke();
        
        // Má lúm nhỏ 2 bên
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(-12, 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14, 6); ctx.lineTo(12, 8); ctx.stroke();

        // Khôi phục Context
        ctx.restore();
    }
}
