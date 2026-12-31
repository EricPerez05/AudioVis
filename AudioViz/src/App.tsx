import { useRef, useEffect, useState, type ChangeEvent } from 'react';
import { drawBars, drawWaveform } from './visuals';

type node = 'bars' | 'waveform';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const modeRef = useRef<node>('bars');
  const [mode, setMode] = useState<node>('bars');
  const [hasFile, setHasFile] = useState(false);
  const [isPlaying, setIsPLaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = new Uint8Array(1024);
    let frameId = 0;

    function resize(){
      if (!canvas || !ctx) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(canvas.clientWidth * dpr)
      canvas.height = Math.floor(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame() {
      if (!canvas || !ctx) return;
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, width, height);

        const analyzer = analyzerRef.current;
        if (analyzer) {
          if (modeRef.current === 'bars') {
            analyzer.getByteFrequencyData(data);
            drawBars(ctx, data, width, height);
          } else {
            analyzer.getByteTimeDomainData(data);
            drawWaveform(ctx, data, width, height);
          }
        }
        
        frameId = requestAnimationFrame(frame);
    }
  
    resize();
    frame();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frameId);
    }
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

  function handleModeChange(newMode: node) {
    const next = mode == 'bars' ? 'waveform' : 'bars';
    setMode(next);
    modeRef.current = next;
  }

  function handlePlayPause() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!analyzerRef.current) {
      const audioCTX = new AudioContext();
      const source = audioCTX.createMediaElementSource(audio);
      const analyzer = audioCTX.createAnalyser();
      source.connect(analyzer);
      analyzer.connect(audioCTX.destination);
      analyzer.fftSize = 2048;
      analyzerRef.current = analyzer;
    }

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
        <button type="button" onClick={() => handleModeChange(mode)} disabled={!hasFile}>
          {mode === 'bars' ? 'Waveform' : 'Bars'}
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
