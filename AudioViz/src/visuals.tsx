export function drawBars(
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    width: number,
    height: number,
) {
    const barCount = 64;
    const Barwidth = width / barCount;
    for (let i = 0; i < barCount; i++) {
        let sum = 0;
        const start = Math.floor(4 * Math.pow(dataArray.length / 4, i / barCount));
        const end = Math.max(Math.floor(4 * Math.pow(dataArray.length / 4, (i + 1) / barCount)), start + 1);
        for (let j = start; j < end; j++) {
            sum += dataArray[j];
        }
        const barHeight = (sum / (end - start)) / 255 * height;

        ctx.fillStyle = `hsl(${(i / barCount) * 360}, 100%, 50%)`;
        ctx.fillRect(i * Barwidth, height - barHeight, Barwidth, barHeight);
    }
}

export function drawWaveform(
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    width: number,
    height: number,
) {
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let i = 0; i < dataArray.length; i++) {
        const x = (i / dataArray.length) * width;
        const y = (dataArray[i] / 255) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
}