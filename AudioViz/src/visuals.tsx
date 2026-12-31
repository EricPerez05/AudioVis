export function drawBars(
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    width: number,
    height: number,
) {
    const barCount = 64;
    const pinsPerBar = Math.floor(dataArray.length / barCount);
    const Barwidth = width / barCount;

    for (let i = 0; i < barCount; i++) {
        let sum = 0;
        for (let j = 0; j < pinsPerBar; j++) {
            sum += dataArray[i * pinsPerBar + j];
        }
        const barHeight = (sum / pinsPerBar) / 255 * height;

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