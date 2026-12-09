import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Mic, MicOff, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import "./BirthdayCake.css";

const CONFETTI_COLORS = ["#c85e7b", "#d4a359", "#f8e0e6", "#a94162", "#ffd88a", "#e89eb3"];

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function playBirthdayChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const notes = [
    [261.63, 0, 0.75],
    [261.63, 0.75, 0.25],
    [293.66, 1.0, 1.0],
    [261.63, 2.0, 1.0],
    [349.23, 3.0, 1.0],
    [329.63, 4.0, 2.0],

    [261.63, 6.2, 0.75],
    [261.63, 6.95, 0.25],
    [293.66, 7.2, 1.0],
    [261.63, 8.2, 1.0],
    [392.0, 9.2, 1.0],
    [349.23, 10.2, 2.0],

    [261.63, 12.4, 0.75],
    [261.63, 13.15, 0.25],
    [523.25, 13.4, 1.0],
    [440.0, 14.4, 1.0],
    [349.23, 15.4, 1.0],
    [329.63, 16.4, 1.0],
    [293.66, 17.4, 1.8],

    [466.16, 19.4, 0.75],
    [466.16, 20.15, 0.25],
    [440.0, 20.4, 1.0],
    [349.23, 21.4, 1.0],
    [392.0, 22.4, 1.0],
    [349.23, 23.4, 2.4]
  ];

  const beatSec = 0.34;
  const baseTime = ctx.currentTime + 0.08;

  notes.forEach(([freq, beat, dur]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, baseTime + beat * beatSec);

    const start = baseTime + beat * beatSec;
    const stop = start + dur * beatSec + 0.35;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, stop);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(stop + 0.05);
  });

  const melodyEndBeat = notes.reduce((latest, [, beat, duration]) => Math.max(latest, beat + duration), 0);
  return Math.ceil((baseTime - ctx.currentTime + melodyEndBeat * beatSec + 0.4) * 1000);
}

export default function BirthdayCake({
  candleCount = 6,
  recipientName = "Kaju katli",
  onContinue,
  onBack,
  onAudioPriorityChange = () => {}
}) {
  const safeCount = clamp(candleCount, 1, 12);

  const [litCandles, setLitCandles] = useState(() => Array.from({ length: safeCount }, () => true));
  const [isWindy, setIsWindy] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micNote, setMicNote] = useState("");
  const [chimeEnabled, setChimeEnabled] = useState(true);

  const litRef = useRef(litCandles);
  litRef.current = litCandles;

  const holdRafRef = useRef(null);
  const micRafRef = useRef(null);
  const micStreamRef = useRef(null);
  const micCtxRef = useRef(null);
  const celebratedRef = useRef(false);
  const chimeTimerRef = useRef(null);

  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const confettiRafRef = useRef(null);

  const remaining = litCandles.filter(Boolean).length;
  const allOut = remaining === 0;
  const isBlowing = holding || micActive;

  useEffect(() => {
    onAudioPriorityChange(isBlowing ? "blowing" : "idle");
    return () => onAudioPriorityChange("idle");
  }, [isBlowing, onAudioPriorityChange]);

  const stopMic = useCallback(() => {
    cancelAnimationFrame(micRafRef.current);
    setMicActive(false);
    setIsWindy(false);
    setMicLevel(0);

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
  }, []);

  const launchConfetti = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const originX = window.innerWidth / 2;
    const originY = Math.min(window.innerHeight * 0.45, 360);

    for (let i = 0; i < 95; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particlesRef.current.push({
        x: originX,
        y: originY,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        gravity: 0.16,
        drag: 0.985,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        alpha: 1,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]
      });
    }
  }, []);

  // Confetti canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= 0.0055;

        if (p.alpha <= 0 || p.y > window.innerHeight + 40) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      confettiRafRef.current = requestAnimationFrame(tick);
    };

    confettiRafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(confettiRafRef.current);
    };
  }, []);

  // Trigger celebration once all candles are out
  useEffect(() => {
    if (allOut && !celebratedRef.current) {
      celebratedRef.current = true;
      stopMic();
      cancelAnimationFrame(holdRafRef.current);
      setHolding(false);
      setHoldProgress(0);
      setIsWindy(false);
      launchConfetti();
      if (chimeEnabled) {
        onAudioPriorityChange("chime-start");
        const chimeDuration = playBirthdayChime();
        if (chimeDuration > 0) {
          chimeTimerRef.current = window.setTimeout(() => {
            onAudioPriorityChange("chime-end");
            chimeTimerRef.current = null;
          }, chimeDuration);
        } else {
          onAudioPriorityChange("chime-end");
        }
      }
    }
  }, [allOut, chimeEnabled, launchConfetti, onAudioPriorityChange, stopMic]);

  // Cleanup mic & animations on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(holdRafRef.current);
      window.clearTimeout(chimeTimerRef.current);
      onAudioPriorityChange("idle");
      onAudioPriorityChange("chime-end");
      stopMic();
    };
  }, [onAudioPriorityChange, stopMic]);

  const extinguishCandle = useCallback((index) => {
    setLitCandles((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      return next;
    });
  }, []);

  const extinguishRandomLit = useCallback(() => {
    setLitCandles((prev) => {
      const litIndices = prev.reduce((acc, lit, i) => (lit ? [...acc, i] : acc), []);
      if (!litIndices.length) return prev;
      const pick = litIndices[Math.floor(Math.random() * litIndices.length)];
      const next = [...prev];
      next[pick] = false;
      return next;
    });
  }, []);

  const relightCandles = () => {
    celebratedRef.current = false;
    setLitCandles(Array.from({ length: safeCount }, () => true));
    setMicNote("");
    setHoldProgress(0);
  };

  /* Hold-to-blow */
  const startHold = (e) => {
    if (allOut) return;
    if (e.type === "keydown" && e.key !== " " && e.key !== "Enter") return;
    if (e.type === "keydown") e.preventDefault();

    cancelAnimationFrame(holdRafRef.current);
    setHolding(true);
    setIsWindy(true);
    setMicNote("");

    const durationMs = 1100;
    const startTime = performance.now();
    let blownSteps = 0;
    const initialLit = litRef.current.filter(Boolean).length;

    const tick = (now) => {
      const progress = clamp((now - startTime) / durationMs, 0, 1);
      setHoldProgress(progress * 100);

      const targetBlown = Math.floor(progress * initialLit);
      while (blownSteps < targetBlown) {
        extinguishRandomLit();
        blownSteps++;
      }

      if (progress < 1 && litRef.current.some(Boolean)) {
        holdRafRef.current = requestAnimationFrame(tick);
      } else {
        cancelHold();
      }
    };

    holdRafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    cancelAnimationFrame(holdRafRef.current);
    setHolding(false);
    setIsWindy(false);
    setHoldProgress(0);
  };

  /* Microphone blow detection */
  const toggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicNote("Microphone isn't supported here — tap candles or hold the blow button!");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      audioCtx.createMediaStreamSource(stream).connect(analyser);

      micStreamRef.current = stream;
      micCtxRef.current = audioCtx;
      setMicActive(true);
      setMicNote("");

      const data = new Uint8Array(analyser.frequencyBinCount);
      let lastBlow = 0;

      const monitor = (now) => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
        setMicLevel(clamp((avg / 75) * 100, 0, 100));
        setIsWindy(avg > 20);

        if (avg > 34 && now - lastBlow > 170) {
          extinguishRandomLit();
          lastBlow = now;
        }
        micRafRef.current = requestAnimationFrame(monitor);
      };

      micRafRef.current = requestAnimationFrame(monitor);
    } catch {
      setMicNote("Mic permission declined — tap candles or hold the blow button!");
      stopMic();
    }
  };

  const statusMessage = allOut
    ? `All candles blown out! Happy Birthday, ${recipientName} ✨`
    : micNote
      ? micNote
      : remaining < safeCount
        ? `${remaining} candle${remaining === 1 ? "" : "s"} still glowing… keep blowing!`
        : "Tap each candle flame, hold the blow button, or use your microphone. आँखा चिम्म गरेर wish माग्नुहोस् ♡";

  return (
    <section className="cake-page page-enter" aria-labelledby="cake-heading">
      <canvas ref={canvasRef} className="cake-confetti-canvas" aria-hidden="true" />

      <div className="eyebrow">
        <Sparkles size={13} /> MAKE A BIRTHDAY WISH <Sparkles size={13} />
      </div>
      <h2 id="cake-heading">Close your eyes &amp; blow out the candles</h2>
      <p className="script-line">make a wish, {recipientName} ♡</p>
      <p className="section-subtitle cake-status" aria-live="polite">
        {statusMessage}
      </p>

      <div className="cake-chime-row">
        <button
          type="button"
          className="plain-button cake-chime-toggle"
          onClick={() => setChimeEnabled((v) => !v)}
          aria-pressed={chimeEnabled}
        >
          {chimeEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          <span>{chimeEnabled ? "Birthday chime on" : "Birthday chime muted"}</span>
        </button>
      </div>

      <div className="cake-stage">
        <div className={`cake-halo ${allOut ? "is-extinguished" : ""}`} aria-hidden="true" />

        <div className="candles-row" role="group" aria-label="Birthday candles">
          {litCandles.map((isLit, i) => (
            <button
              key={i}
              type="button"
              className={`candle ${!isLit ? "is-out" : ""} ${isLit && isWindy ? "is-windy" : ""}`}
              onClick={() => extinguishCandle(i)}
              aria-label={isLit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} blown out`}
            >
              <span className="candle__flame" aria-hidden="true" />
              <span className="candle__smoke" aria-hidden="true" />
              <span className="candle__wick" aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="cake" aria-hidden="true">
          <div className="cake__tier cake__tier--top">
            <div className="cake__frosting" />
            <div className="cake__drip cake__drip--1" />
            <div className="cake__drip cake__drip--2" />
            <div className="cake__drip cake__drip--3" />
            <div className="cake__drip cake__drip--4" />
            <div className="cake__sprinkles">
              <span /><span /><span /><span /><span /><span />
            </div>
          </div>
          <div className="cake__tier cake__tier--bottom">
            <div className="cake__frosting cake__frosting--bottom" />
            <div className="cake__drip cake__drip--b1" />
            <div className="cake__drip cake__drip--b2" />
            <div className="cake__drip cake__drip--b3" />
            <div className="cake__drip cake__drip--b4" />
            <div className="cake__drip cake__drip--b5" />
            <div className="cake__ribbon" />
          </div>
          <div className="cake__plate" />
          <div className="cake__pedestal" />
        </div>
      </div>

      <div className="cake-controls">
        {!allOut ? (
          <>
            <button
              type="button"
              className="pill-button cake-hold-btn"
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onKeyDown={startHold}
              onKeyUp={cancelHold}
            >
              <span
                className="cake-hold-btn__fill"
                style={{ width: `${holdProgress}%` }}
                aria-hidden="true"
              />
              <span className="cake-hold-btn__text">
                {holding ? "Blowing… keep holding!" : "Hold to Blow Out Candles"}
              </span>
            </button>

            <button
              type="button"
              className={`outline-button cake-mic-btn ${micActive ? "is-listening" : ""}`}
              onClick={toggleMic}
            >
              {micActive ? <MicOff size={15} /> : <Mic size={15} />}
              <span>{micActive ? "Stop Mic" : "Use Mic to Blow"}</span>
            </button>
          </>
        ) : (
          <button type="button" className="outline-button" onClick={relightCandles}>
            <RotateCcw size={14} /> Relight Candles
          </button>
        )}
      </div>

      {micActive && !allOut && (
        <p className="mic-meter" aria-live="polite">
          Listening for your breath…
          <span className="mic-meter__bar">
            <i style={{ width: `${micLevel}%` }} />
          </span>
        </p>
      )}

      {allOut && (
        <article className="cake-wish-card page-enter" aria-live="polite">
          <div className="cake-wish-card__seal" aria-hidden="true">✦</div>
          <h3>Your wish is tucked safely into the stars ✨</h3>
          <p>
            तिमीले मागेका हरेक मीठा सपना पूरा होऊन्। May this year wrap you in gentle mornings,
            effortless laughter, and all the love you bring into my world. ♡
          </p>
          {onContinue && (
            <button type="button" className="pill-button" onClick={onContinue}>
              Open your final note <ChevronRight size={16} />
            </button>
          )}
        </article>
      )}

      {!allOut && onContinue && (
        <button type="button" className="plain-button cake-skip-btn" onClick={onContinue}>
          Continue to final note <ChevronRight size={14} />
        </button>
      )}

      {onBack && (
        <button type="button" className="text-back" onClick={onBack}>
          <ChevronLeft size={15} /> go back
        </button>
      )}
    </section>
  );
}
