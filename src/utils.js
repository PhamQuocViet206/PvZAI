export function drawWarningText(ctx, text, color, scale, x, y, shake = false) {
    ctx.save();
    let currentX = x;
    let currentY = y;
    
    if (shake) {
        currentX += Math.random() * 6 - 3;
        currentY += Math.random() * 6 - 3;
    }

    ctx.translate(currentX, currentY);
    ctx.scale(scale, scale);
    
    ctx.fillStyle = color;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 4;
    // Sử dụng font kinh dị kiểu creepster hoặc fallback sang Courier New
    ctx.font = 'bold 70px "Creepster", "Courier New", Courier, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Đổ bóng (shadow)
    ctx.shadowColor = 'black';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    
    ctx.strokeText(text, 0, 0);
    ctx.fillText(text, 0, 0);
    
    ctx.restore();
}
