// Garden sounds, synthesized at runtime with WebAudio: a soft pop for
// planting, a splashy sweep for watering, a little chime for harvests, a
// coin ding at the stall and a bell at each new day. No audio files ship
// with the game, and nothing sounds until the player first interacts.

export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, seconds, type, slideTo, delay = 0) {
    if (!ensure()) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0.9, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + seconds);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    plant() {
      tone(320, 0.12, 'sine', 520);
    },
    water() {
      tone(900, 0.28, 'sine', 260);
      tone(1200, 0.2, 'triangle', 420, 0.05);
    },
    harvest() {
      tone(660, 0.1, 'triangle');
      tone(880, 0.12, 'triangle', null, 0.07);
      tone(1320, 0.16, 'sine', null, 0.14);
    },
    shoo() {
      tone(180, 0.14, 'square', 90);
    },
    coin() {
      tone(1046, 0.09, 'square');
      tone(1568, 0.18, 'square', null, 0.07);
    },
    buy() {
      tone(523, 0.09, 'triangle');
      tone(784, 0.14, 'triangle', null, 0.06);
    },
    refused() {
      tone(160, 0.16, 'sawtooth', 120);
    },
    bell() {
      tone(784, 0.4, 'sine');
      tone(1175, 0.3, 'sine', null, 0.02);
    },
    festival() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.24, 'triangle', null, i * 0.11));
    },
  };
}
