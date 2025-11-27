let audioCtx: AudioContext | null = null;

const getCtx = () => {
  if (!audioCtx) {
    // Create AudioContext only after user interaction is expected usually, 
    // but here we init lazily
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

export const playSound = (type: 'hire' | 'reject' | 'tick' | 'gameover') => {
  try {
    const ctx = getCtx();
    // Resume context if suspended (browser policy)
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'hire') {
      // Pleasant high-pitch ding (Sine wave)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      
      osc.start(now);
      osc.stop(now + 0.4);
    } 
    else if (type === 'reject') {
      // Lower pitched thud (Triangle wave softened)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.15);
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      
      osc.start(now);
      osc.stop(now + 0.25);
    } 
    else if (type === 'tick') {
      // Woodblock style click (high sine burst)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      
      gain.gain.setValueAtTime(0.05, now); // Very quiet
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'gameover') {
      // Small fanfare chord effect
      const notes = [440, 554, 659]; // A major
      notes.forEach((freq, i) => {
        const oscNode = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscNode.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscNode.type = 'triangle';
        oscNode.frequency.value = freq;
        
        gainNode.gain.setValueAtTime(0.1, now + i * 0.1);
        gainNode.gain.linearRampToValueAtTime(0, now + i * 0.1 + 1.5);
        
        oscNode.start(now + i * 0.1);
        oscNode.stop(now + i * 0.1 + 1.5);
      });
      // Don't use the main osc for this custom chord
      return; 
    }
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};