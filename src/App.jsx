import { useCallback, useEffect, useRef, useState } from "react";
import {
  Heart, Sparkles, ChevronRight, ChevronLeft, Music2,
  Flower2, MailOpen, Stars, RotateCcw,
  Play, Pause, Headphones, Cake
} from "lucide-react";
import BirthdayCake from "./BirthdayCake.jsx";
import yourSmileImg from "./assets/your-smile.webp";
import ourLittleMomentsImg from "./assets/our-little-moments.jpg";
import theWayYouAreImg from "./assets/the-way-you-are.jpg";

const CONFIG = {
  herName: "Kaju katli",
  nickname: "My favourite person",
  yourName: "Sir",
  intro: "Aaja ko din timro lagi — because someone as special as you deserves a little magic. I made this tiny world just for you. खोल्न तयार छौ?",
  letter: `Happy birthday, Kaju katli. ♡

If I could give you one thing today, it would be the chance to see yourself through my eyes. You would see someone kind, beautiful, funny, and wonderfully unique — someone who makes ordinary moments feel special.

तिमी मेरो लागि कति खास छौ भनेर शब्दमा भन्न सधैं सजिलो हुँदैन। तर आज म तिमीलाई सम्झाउन चाहन्छु: तिमी जस्तो छौ, त्यस्तै नै एकदमै special छौ।

I hope this new year of your life brings you peaceful days, brave dreams, unexpected happiness, and a thousand little reasons to smile. May you always feel appreciated, understood, and loved.

Thank you for being you. Happy birthday, my favourite person. आजको दिन तिम्रो मुस्कान जस्तै सुन्दर होस्। ♡`,
  memories: [
    { title: "Your smile", text: "तिम्रो मुस्कानले साधारण दिनलाई पनि राम्रो बनाइदिन्छ। My favourite view, always.", emoji: "🌷", image: yourSmileImg },
    { title: "Our little moments", text: "The random talks, silly jokes, and tiny moments that become favourite memories.", emoji: "🧸", image: ourLittleMomentsImg },
    { title: "The way you are", text: "तिमी जस्तो छौ, त्यस्तै नै खास छौ। Never stop being your lovely self.", emoji: "💗", image: theWayYouAreImg },
  ],
  wishes: [
    { title: "A wish for joy", text: "May your days be full of the kind of happiness that reaches your eyes. तिम्रो हरेक दिन खुशीले भरियोस्।", flower: "🌸" },
    { title: "A wish for dreams", text: "May you be brave enough to chase every dream your heart holds. तिम्रा सबै सपना पूरा हुँदै जाऊन्।", flower: "🌼" },
    { title: "A wish for love", text: "May you always feel safe, valued, understood, and deeply loved. तिमीले सधैं माया महसुस गर्न पाऊ।", flower: "🌷" },
  ],
};

const petals = ["✿", "✧", "♡", "❀", "✦", "·", "❋", "♡", "✿", "✧", "❀", "·", "♡", "✿", "♥", "♡", "♥", "✧"];

function FloatingDecor() {
  return (
    <div className="floating-decor" aria-hidden="true">
      {petals.map((p, i) => <span key={i} style={{ "--i": i }}>{p}</span>)}
    </div>
  );
}

function Envelope({ onOpen }) {
  return (
    <button className="envelope-button" onClick={onOpen} aria-label="Open your birthday letter">
      <div className="envelope">
        <div className="envelope-flap" />
        <div className="envelope-paper"><Heart size={22} fill="currentColor" /></div>
        <div className="envelope-front" />
        <div className="wax-seal"><Heart size={19} fill="currentColor" /></div>
      </div>
      <span className="envelope-hint">tap to open your little surprise · खोल्नुहोस् ♡</span>
    </button>
  );
}

function App() {
  const [step, setStep] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [activeMemory, setActiveMemory] = useState(0);
  const [revealedWishes, setRevealedWishes] = useState([]);
  const [showFinal, setShowFinal] = useState(false);
  const [extraPage, setExtraPage] = useState("");
  const [quizAnswers, setQuizAnswers] = useState({});
  const [birthdayDate, setBirthdayDate] = useState(() => localStorage.getItem("kajuBirthdayDate") || "");
  const [secretOpen, setSecretOpen] = useState(false);
  const [bouquetBloomed, setBouquetBloomed] = useState(false);
  const [clockNow, setClockNow] = useState(Date.now());
  const audioRef = useRef(null);
  const audioPriorityRef = useRef({ blowing: false, chime: false });
  const musicInputRef = useRef(null);
  const handleAudioPriorityChange = useCallback((priority) => {
    if (priority === "chime-start") audioPriorityRef.current.chime = true;
    else if (priority === "chime-end") audioPriorityRef.current.chime = false;
    else audioPriorityRef.current.blowing = priority === "blowing";

    if (!audioRef.current) return;
    audioRef.current.volume = audioPriorityRef.current.chime
      ? 0
      : audioPriorityRef.current.blowing ? 0.2 : 1;
  }, []);

  const [musicUrl, setMusicUrl] = useState(`${import.meta.env.BASE_URL}music/our-song.mp3`);
  const [musicName, setMusicName] = useState("Our Song");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);


  const openBirthdayLetter = () => {
    setLetterOpen(true);
    if (musicUrl) {
      const playPromise = audioRef.current?.play();
      if (playPromise) {
        playPromise
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      } else {
        setPlaying(true);
      }
    }
    next();
  };

  useEffect(() => {
    return () => {
      if (musicUrl?.startsWith("blob:")) URL.revokeObjectURL(musicUrl);
    };
  }, [musicUrl]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (playing && musicUrl) {
      audioRef.current.play().catch(() => setPlaying(false));
    } else {
      audioRef.current.pause();
    }
  }, [playing, musicUrl]);

  const next = () => {
    setStep((s) => Math.min(s + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const previous = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const restart = () => {
    setStep(0);
    setLetterOpen(false);
    setActiveMemory(0);
    setRevealedWishes([]);
    setShowFinal(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addMusic = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (musicUrl?.startsWith("blob:")) URL.revokeObjectURL(musicUrl);
    const url = URL.createObjectURL(file);
    setMusicUrl(url);
    setMusicName(file.name);
    setPlaying(false);
    event.target.value = "";
  };
  const openExtraPage = (page) => { setExtraPage(page); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const closeExtraPage = () => { setExtraPage(""); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const updateBirthdayDate = (value) => {
    setBirthdayDate(value);
    if (value) localStorage.setItem("kajuBirthdayDate", value);
    else localStorage.removeItem("kajuBirthdayDate");
  };
  const countdownText = () => {
    if (!birthdayDate) return null;
    const now = new Date(clockNow);
    const target = new Date(`${birthdayDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    if (target < new Date(now.getFullYear(), now.getMonth(), now.getDate())) target.setFullYear(now.getFullYear() + 1);
    const diff = Math.max(0, target.getTime() - now.getTime());
    return { days: Math.floor(diff / 86400000), hours: Math.floor((diff % 86400000) / 3600000), minutes: Math.floor((diff % 3600000) / 60000), seconds: Math.floor((diff % 60000) / 1000) };
  };

  const toggleMusic = () => {
    if (!musicUrl) {
      musicInputRef.current?.click();
      return;
    }
    setPlaying((v) => !v);
  };

  return (
    <main className="site-shell">
      <FloatingDecor />
      <header className="topbar">
        <button className="brand" onClick={restart} aria-label="Return to the beginning">
          <span className="brand-mark"><Heart size={14} fill="currentColor" /></span>
          a little something for you
        </button>
        <div className="top-actions">
          <input ref={musicInputRef} className="hidden-input" type="file" accept="audio/*" onChange={addMusic} aria-label="Choose background music" />
          <button className={`music-toggle ${playing ? "is-on" : ""}`} onClick={toggleMusic} title={musicUrl ? "Play or pause your chosen music" : "Choose an audio file from your device"}>
            {playing ? <Pause size={15} /> : musicUrl ? <Play size={15} /> : <Music2 size={15} />}
            <span>{playing ? "Pause music" : musicUrl ? "Play music" : "Add music"}</span>
          </button>
          {musicUrl && <button className="icon-button" onClick={() => musicInputRef.current?.click()} aria-label="Change music"><Headphones size={15} /></button>}
          {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="auto" />}
        </div>
      </header>

      <nav className="extra-nav" aria-label="More birthday pages">
        <button className={!extraPage && step === 4 ? "nav-active" : ""} onClick={() => { setExtraPage(""); setStep(4); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Birthday cake</button>
        <button className={extraPage === "story" ? "nav-active" : ""} onClick={() => openExtraPage("story")}>Our story</button>
        <button className={extraPage === "reasons" ? "nav-active" : ""} onClick={() => openExtraPage("reasons")}>Reasons I adore you</button>
        <button className={extraPage === "quiz" ? "nav-active" : ""} onClick={() => openExtraPage("quiz")}>Little quiz</button>
        <button className={extraPage === "countdown" ? "nav-active" : ""} onClick={() => openExtraPage("countdown")}>Countdown</button>
        <button className={extraPage === "bouquet" ? "nav-active" : ""} onClick={() => openExtraPage("bouquet")}>Flower bouquet</button>
        <button className={extraPage === "secret" ? "nav-active" : ""} onClick={() => openExtraPage("secret")}>Secret note</button>
        {extraPage && <button className="nav-return" onClick={closeExtraPage}>Back to birthday surprise</button>}
      </nav>

      {!extraPage && <div className="progress-wrap" aria-label={`Surprise ${step + 1} of 6`}>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${((step + 1) / 6) * 100}%` }} /></div>
        <span>{String(step + 1).padStart(2, "0")} / 06</span>
      </div>}

      {!extraPage && step === 0 && (
        <section className="hero page-enter" id="home">
          <div className="eyebrow"><Sparkles size={13} /> MADE WITH SO MUCH LOVE <Sparkles size={13} /></div>
          <div className="tiny-heart">♡</div>
          <h1>Hey, {CONFIG.herName}<span className="pink-period">.</span></h1>
          <p className="script-line">{CONFIG.nickname}, happy birthday</p>
          <div className="bear" role="img" aria-label="Cute teddy bear">🧸</div>
          <p className="hero-copy">{CONFIG.intro}</p>
          <Envelope onOpen={openBirthdayLetter} />
          <div className="bottom-note"><Heart size={12} fill="currentColor" /> YOUR DAY, YOUR LITTLE MAGIC <Heart size={12} fill="currentColor" /></div>
        </section>
      )}

      {!extraPage && step === 1 && (
        <section className="letter-page page-enter">
          <div className="eyebrow"><Heart size={13} fill="currentColor" /> A NOTE FOR YOU · तिम्रो लागि</div>
          <div className="sticker">૮ ˶ᵔ ᵕ ᵔ˶ ა</div>
          <h2>Happy Birthday</h2>
          <p className="script-line">My {CONFIG.herName} ♡</p>
          <p className="letter-intro">A little letter for my favourite person. तिमी मेरो लागि धेरै खास छौ।</p>
          <article className={`letter-card ${letterOpen ? "letter-card-open" : ""}`}>
            <div className="card-corner corner-one">✿</div><div className="card-corner corner-two">✿</div>
            {!letterOpen ? (
              <div className="letter-closed">
                <MailOpen size={28} strokeWidth={1.3} />
                <p>There are a few things<br />I want you to know...</p>
                <button className="pill-button" onClick={() => setLetterOpen(true)}>Read your letter 💌 </button>
              </div>
            ) : (
              <div className="letter-content page-enter">
                {CONFIG.letter.split("\n\n").map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                <p className="signature">With lots of love, ♡<br /><span>{CONFIG.yourName}</span></p>
                <button className="pill-button" onClick={next}>There's more for you <ChevronRight size={16} /></button>
              </div>
            )}
          </article>
          <button className="text-back" onClick={previous}><ChevronLeft size={15} /> go back</button>
        </section>
      )}

      {!extraPage && step === 2 && (
        <section className="memory-page page-enter">
          <div className="eyebrow"><Stars size={14} /> LITTLE THINGS I ADORE</div>
          <h2>Our little memory garden</h2>
          <p className="section-subtitle">Little moments and memories worth keeping forever. मनमा सधैँ रहने साना पलहरू। ♡</p>

          <div className="memory-stage">
            <button className="round-arrow left" onClick={() => setActiveMemory((activeMemory + CONFIG.memories.length - 1) % CONFIG.memories.length)} aria-label="Previous memory"><ChevronLeft size={19} /></button>
            <article className="memory-card" key={activeMemory}>
              <div className="memory-tape" />
              <span className="memory-number">A LITTLE THING I LOVE · 0{activeMemory + 1}</span>
              {CONFIG.memories[activeMemory].image ? (
                <img className="memory-photo" src={CONFIG.memories[activeMemory].image} alt={CONFIG.memories[activeMemory].title} />
              ) : (
                <div className="memory-art">{CONFIG.memories[activeMemory].emoji}</div>
              )}
              <h3>{CONFIG.memories[activeMemory].title}</h3>
              <p>{CONFIG.memories[activeMemory].text}</p>
              <div className="memory-hearts">♡　♡　♡</div>
            </article>
            <button className="round-arrow right" onClick={() => setActiveMemory((activeMemory + 1) % CONFIG.memories.length)} aria-label="Next memory"><ChevronRight size={19} /></button>
          </div>
          <div className="dots" aria-label="Choose a memory">
            {CONFIG.memories.map((m, i) => <button key={m.title} onClick={() => setActiveMemory(i)} className={i === activeMemory ? "dot active" : "dot"} aria-label={`Show memory ${i + 1}`} />)}
          </div>
          <button className="pill-button main-cta" onClick={next}>Open your birthday bouquet <Flower2 size={16} /></button>
          <button className="text-back" onClick={previous}><ChevronLeft size={15} /> go back</button>
        </section>
      )}

      {!extraPage && step === 3 && (
        <section className="bouquet-page page-enter">
          <div className="eyebrow"><Flower2 size={14} /> PICK A FLOWER, MAKE A WISH</div>
          <h2>A bouquet of birthday wishes</h2>
          <p className="section-subtitle">Tap each flower. I tucked a little wish inside every one. फूल थिचेर wish खोल।</p>
          <div className="bouquet-grid">
            {CONFIG.wishes.map((wish, i) => {
              const revealed = revealedWishes.includes(i);
              return (
                <button className={`wish-card ${revealed ? "wish-revealed" : ""}`} key={wish.title} onClick={() => setRevealedWishes((old) => revealed ? old.filter((x) => x !== i) : [...old, i])} aria-expanded={revealed}>
                  <span className="wish-flower">{wish.flower}</span>
                  <span className="wish-title">{revealed ? wish.title : "a little wish"}</span>
                  <span className="wish-text">{revealed ? wish.text : "tap to reveal · खोल्नुहोस् ♡"}</span>
                  <span className="wish-index">0{i + 1}</span>
                </button>
              );
            })}
          </div>
          <div className="bouquet-illustration" aria-hidden="true"><span>🌷</span><span>🌼</span><span>🌸</span><span>🌿</span><span>🌷</span></div>
          <button className="pill-button main-cta" onClick={next}>Light your birthday cake <Cake size={16} /></button>
          <button className="text-back" onClick={previous}><ChevronLeft size={15} /> go back</button>
        </section>
      )}

      {!extraPage && step === 4 && (
        <BirthdayCake
          candleCount={6}
          recipientName={CONFIG.herName}
          onContinue={next}
          onBack={previous}
          onAudioPriorityChange={handleAudioPriorityChange}
        />
      )}

      {!extraPage && step === 5 && (
        <section className="final-page page-enter">
          <div className="eyebrow"><Sparkles size={13} /> THE LAST LITTLE SURPRISE</div>
          <div className="final-heart"><Heart size={40} fill="currentColor" strokeWidth={1} /></div>
          <h2>One more thing...</h2>
          <p className="script-line">you are so, so loved ♡</p>
          {!showFinal ? (
            <div className="final-card">
              <div className="final-sticker">💌</div>
              <p>I saved the most important words for last.</p>
              <button className="pill-button" onClick={() => setShowFinal(true)}>Open your final note <Heart size={15} fill="currentColor" /></button>
            </div>
          ) : (
            <div className="final-card final-note page-enter">
              <div className="final-sticker">💗</div>
              <p className="final-message">Kaju katli, I hope you never forget how precious you are. Keep being your lovely, brilliant, wonderfully unique self. तिमी सधैं खुशी रहनू, आफ्नो सपना पछ्याइरहनू, र आफू कति special छौ भन्ने कुरा कहिल्यै नबिर्सनू। My world is brighter because you are in it.</p>
              <p className="script-line">Happy birthday, {CONFIG.herName}!</p>
              <p className="final-sign">With love, always,<br /><strong>{CONFIG.yourName}</strong></p>
              <div className="confetti-line">✧　♡　✿　♡　✧</div>
            </div>
          )}
          <button className="restart-button" onClick={restart}><RotateCcw size={14} /> relive your surprise</button>
        </section>
      )}


      {extraPage === "story" && (
        <section className="extra-page page-enter">
          <div className="eyebrow"><Sparkles size={13} /> THE LITTLE MOMENTS THAT MATTER</div>
          <h2>Our story, one little moment at a time</h2>
          <p className="section-subtitle">Every lovely story is made from small moments. MY little  small moments with you...❤️♡</p>
          <div className="timeline">
            {[
              ["The beginning", "Every beautiful story has a beginning, and mine became special the moment you came into my life. I never knew that one person could make ordinary days feel so magical.", "🌷"],
              ["The little things", "It was never just about the big moments. It was your little gestures, your silly talks, your caring heart, and the tiny things you did that slowly became my favourite memories.", "💌"],
              ["The smiles", "Your smile became my favourite sight, your laughter became my favourite sound, and every moment spent with you became a reason to smile a little more.", "🧸"],
              ["Today and always", "I don't know what tomorrow holds, but I know one thing: I want to keep making beautiful memories with you. Today, tomorrow, and in every little moment that comes after.", "💗"]
            ].map(([title, text, emoji], i) => (
              <article className="timeline-item" key={title}><span className="timeline-dot">{emoji}</span><div><span className="timeline-count">CHAPTER 0{i + 1}</span><h3>{title}</h3><p>{text}</p></div></article>
            ))}
          </div>
          <p className="timeline-note">“Maybe our story is made of little moments, but every little moment with you means the whole world to me.” ❤️.</p>
          <button className="pill-button" onClick={closeExtraPage}>Back to our birthday surprise <ChevronRight size={16} /></button>
        </section>
      )}

      {extraPage === "reasons" && (
        <section className="extra-page page-enter">
          <div className="eyebrow"><Heart size={13} fill="currentColor" /> A FEW THINGS I ADORE ABOUT YOU</div>
          <h2>Little reasons you are special</h2>
          <p className="section-subtitle">Tap a card to reveal a reason. There are always more than words can count. ♡</p>
          <div className="reasons-grid">
            {[
              "Your smile can make an ordinary day feel beautiful.",
              "You make little moments feel important.",
              "Your kindness says more than a thousand words.",
              "You have a way of making people feel seen.",
              "Your laugh is one of my favourite sounds.",
              "You keep being yourself, and that is lovely.",
              "You make even simple conversations memorable.",
              "You deserve every good thing life has to offer.",
              "Your dreams deserve space to grow.",
              "You bring warmth wherever you go.",
              "You are wonderfully, unmistakably you.",
              "The world is better with your smile in it."
            ].map((reason, i) => (
              <details className="reason-card" key={i}><summary><span>♡</span> A little reason <small>0{i + 1}</small></summary><p>{reason}</p></details>
            ))}
          </div>
          <p className="timeline-note">तिमी जस्तो छौ, त्यस्तै नै एकदमै खास छौ।</p>
          <button className="pill-button" onClick={closeExtraPage}>Back to birthday surprise <ChevronRight size={16} /></button>
        </section>
      )}

      {extraPage === "quiz" && (
        <section className="extra-page page-enter">
          <div className="eyebrow"><Stars size={14} /> JUST FOR FUN</div>
          <h2>How well do you know this little world?</h2>
          <p className="section-subtitle">A tiny, sweet quiz. Pick the answers that feel right. No wrong answers when it comes to us. ♡</p>
          <div className="quiz-card">
            {[
              { q: "What is this little website made for?", a: ["A school assignment", "Your birthday", "A shopping list"], correct: 1 },
              { q: "What is your special nickname here?", a: ["My cute Kaju Katli", "The boss", "Superstar"], correct: 0 },
              { q: "What should never run out?", a: ["Phone battery", "Dessert", "Reasons to smile"], correct: 2 }
            ].map((item, i) => (
              <div className="quiz-question" key={item.q}>
                <span className="timeline-count">QUESTION 0{i + 1}</span><h3>{item.q}</h3>
                <div className="quiz-options">
                  {item.a.map((answer, j) => <button key={answer} className={quizAnswers[i] === j ? "quiz-selected" : ""} onClick={() => setQuizAnswers((old) => ({ ...old, [i]: j }))}>{answer}</button>)}
                </div>
                {quizAnswers[i] !== undefined && <p className="quiz-feedback">{quizAnswers[i] === item.correct ? "You got it! ♡" : "Cute try! Pick whichever makes you smile. ♡"}</p>}
              </div>
            ))}
          </div>
          <button className="pill-button" onClick={() => setQuizAnswers({})}><RotateCcw size={14} /> Play again</button>
          <button className="text-back" onClick={closeExtraPage}>Back to birthday surprise</button>
        </section>
      )}


      {extraPage === "countdown" && (
        <section className="extra-page page-enter">
          <div className="eyebrow"><Sparkles size={13} /> COUNTING DOWN TO YOUR SPECIAL DAY</div>
          <h2>A little countdown for you</h2>
          <p className="section-subtitle">Choose her next birthday date and watch the little clock count down. The date is saved in this browser.</p>
          <div className="countdown-card">
            <label className="countdown-label" htmlFor="birthday-date">Her birthday date</label>
            <input id="birthday-date" className="countdown-date" type="date" value={birthdayDate} onChange={(e) => updateBirthdayDate(e.target.value)} />
            {birthdayDate ? (
              <div className="countdown-units">
                {Object.entries(countdownText() || {}).map(([unit, value]) => (
                  <div className="countdown-unit" key={unit}><strong>{String(value).padStart(2, "0")}</strong><span>{unit}</span></div>
                ))}
              </div>
            ) : <p className="countdown-hint">Pick a date to start the countdown ♡</p>}
            <p className="script-line">Every day is sweeter with you in it.</p>
          </div>
          <button className="pill-button" onClick={closeExtraPage}>Back to birthday surprise <ChevronRight size={16} /></button>
        </section>
      )}

      {extraPage === "bouquet" && (
        <section className="extra-page page-enter">
          <div className="eyebrow"><Flower2 size={14} /> A BOUQUET THAT NEVER FADES</div>
          <h2>Flowers just for you</h2>
          <p className="section-subtitle">A little garden of affection. Tap the button and let your bouquet bloom.</p>
          <div className={`virtual-bouquet ${bouquetBloomed ? "bouquet-bloomed" : ""}`} aria-label="A bouquet of flowers">
            <span>🌷</span><span>🌸</span><span>🌼</span><span>🌹</span><span>🌷</span>
            <div className="bouquet-wrap">♡ made with love ♡</div>
          </div>
          <button className="pill-button" onClick={() => setBouquetBloomed((v) => !v)}>{bouquetBloomed ? "Fold the bouquet" : "Make the flowers bloom"} <Flower2 size={16} /></button>
          {bouquetBloomed && <p className="bouquet-caption page-enter">For every smile you've given me, here's a flower for you. तिम्रो मुस्कान सधैं फुलिरहोस्।</p>}
          <button className="text-back" onClick={closeExtraPage}>Back to birthday surprise</button>
        </section>
      )}

      {extraPage === "secret" && (
        <section className="extra-page page-enter">
          <div className="eyebrow"><Heart size={13} fill="currentColor" /> ONLY FOR YOU</div>
          <h2>A tiny secret from my heart</h2>
          <p className="section-subtitle">Some words are shy. Tap the envelope when you're ready to open this little secret.</p>
          <button className={`secret-envelope ${secretOpen ? "secret-open" : ""}`} onClick={() => setSecretOpen((v) => !v)} aria-expanded={secretOpen}>
            <span className="secret-heart">♡</span>
            <span>{secretOpen ? "A note just for you" : "Tap to reveal your secret note"}</span>
          </button>
          {secretOpen && (
            <article className="secret-note page-enter">
              <div className="final-sticker">💌</div>
              <p>I may not make every day perfect for you, but I hope life brings you endless reasons to smile, the courage to chase every dream, and the happiness you deserve. And whenever you forget how special you are, remember that you are deeply precious, truly extraordinary, and make someone's world more beautiful simply by being in it. ❤️</p>
              <p className="script-line">तिमी मेरो लागि धेरै खास छौ। ♡</p>
              <p className="signature">With love, always,<br /><span>{CONFIG.yourName}</span></p>
            </article>
          )}
          <button className="text-back" onClick={closeExtraPage}>Back to birthday surprise</button>
        </section>
      )}

      <footer className="footer">
        <span>made with <Heart size={11} fill="currentColor" /> just for you madam ji  ❤️🫶🏻</span>
        <span>तिमी खास छौ · you are so special ♡</span>
      </footer>
    </main>
  );
}

export default App;
