import { useRef, useEffect, useState, type ChangeEvent } from 'react';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [hasFile, setHasFile] = useState(false);
  const [isPlaying, setIsPLaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function draw() {
      if (!canvas || !ctx) return;

      // The size the canvas has on the page, set by the CSS
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;

      // Changing the size resets the context, so size first, then transform, then draw
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Blank background
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, width, height);
    }

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const audio = audioRef.current;
    if (!file || !audio) return;
    
    if (audio.src) URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(file);
    setHasFile(true);
    setIsPLaying(false);
  }
  function handlePlayPause() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused){
      audio.play().catch((error) => {console.error('Error playing audio:', error)});
    } else {
        audio.pause();
      }
    }


  return (
    <div className="layout">
      <aside className="sidebar">
        
        <h2>Audio Visualizer</h2>
        <label htmlFor="audio-file">Choose an audio file</label>
        <input id="audio-file" type="file" accept="audio/*" onChange={handleFileChange} />
        <button type="button" onClick={handlePlayPause} disabled={!hasFile}> 
        {isPlaying ? 'Pause' : 'Play'} 

        </button>
        <audio
        ref = {audioRef}
        onPlay={() => setIsPLaying(true)}
        onPause={() => setIsPLaying(false)}
        />

      </aside>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
}

export default App;
