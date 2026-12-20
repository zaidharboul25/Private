import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const levels = [
  { title: 'The rose path', count: 5, hint: 'Gather five rose lights along the garden path.', note: 'A rose is lovely on its own. A moment with you is lovelier.', action: 'Walk beneath the arch' },
  { title: 'The moonlit arch', count: 7, hint: 'Find seven little lights beneath the rose-covered arch.', note: 'I hope today brings you even half the joy your smile gives me.', action: 'Find your secret garden' },
  { title: 'The secret garden', count: 9, hint: 'Gather nine blooms for a garden of your own.', note: 'Even a thousand roses couldn’t say how much you mean to me, Nahlati.', action: 'Play the rose story again' },
];

const positions = [
  { x: 17, y: 32 }, { x: 77, y: 27 }, { x: 33, y: 51 }, { x: 67, y: 62 },
  { x: 86, y: 70 }, { x: 14, y: 69 }, { x: 50, y: 35 }, { x: 42, y: 75 },
  { x: 90, y: 46 },
];

function FloatingPetals() {
  return <div className="rose-petals" aria-hidden="true">{Array.from({ length: 15 }, (_, i) => <i key={i} style={{ '--petal-x': `${(i * 37 + 8) % 100}%`, '--petal-delay': `${(i * -1.8) % 17}s`, '--petal-time': `${13 + (i * 3) % 10}s`, '--petal-drift': `${i % 2 ? 42 : -35}px` }} />)}</div>;
}

function App() {
  const [screen, setScreen] = useState('welcome');
  const [levelIndex, setLevelIndex] = useState(0);
  const [collected, setCollected] = useState([]);
  const level = levels[levelIndex];

  function collect(index) {
    if (collected.includes(index)) return;
    const next = [...collected, index];
    setCollected(next);
    if (next.length === level.count) setScreen(levelIndex === levels.length - 1 ? 'final' : 'interlude');
  }

  function beginStory() {
    setLevelIndex(0);
    setCollected([]);
    setScreen('playing');
  }

  function continueStory() {
    setLevelIndex((current) => Math.min(current + 1, levels.length - 1));
    setCollected([]);
    setScreen('playing');
  }

  const numberFound = collected.length;
  const complete = screen === 'interlude' || screen === 'final';

  return <main className={`rose-game rose-${screen}`}>
    <div className="rose-meadow" aria-hidden="true" />
    <div className="rose-shade" aria-hidden="true" />
    <div className="rose-film" aria-hidden="true" />
    <FloatingPetals />
    <header className="rose-topbar">
      <a className="rose-brand" href="#home" onClick={(event) => { event.preventDefault(); beginStory(); setScreen('welcome'); }} aria-label="Nahla's Rose Garden home">
        <span className="rose-brand-mark" aria-hidden="true">❧</span><span>Nahla’s Rose Garden</span>
      </a>
      <span className="topbar-note">a story in three little chapters</span>
    </header>

    {screen === 'welcome' ? <section className="rose-welcome" id="home">
      <div className="welcome-rose-art" aria-hidden="true"><img src="/red-rose.png" alt="" /></div>
      <div className="rose-welcome-card">
        <span className="rose-eyebrow"><i /> a secret garden game</span>
        <h1>For the girl<br />who makes the<br /><em>roses blush.</em></h1>
        <p>Three little chapters. A handful of rose lights to find. And a few things I wanted you to know.</p>
        <button className="rose-button" onClick={beginStory}>Step into the garden <span aria-hidden="true">↗</span></button>
        <span className="welcome-dedication">made with all my heart, for Nahla</span>
      </div>
      <span className="rose-caption">ROSA · A GARDEN AFTER RAIN</span>
    </section> : <>
      <section className="rose-level" aria-label={`Chapter ${levelIndex + 1}: ${level.title}`}>
        <div className="level-heading">
          <div><span className="rose-eyebrow"><i /> chapter {String(levelIndex + 1).padStart(2, '0')} <b>of 03</b></span><h1>{level.title}</h1></div>
          <div className="rose-score"><span aria-hidden="true">✧</span><strong>{numberFound}</strong><i>/ {level.count}</i></div>
        </div>
        <p className="level-hint">{level.hint}</p>
        <div className="rose-targets" aria-label={`${numberFound} of ${level.count} rose lights found`}>
          {positions.slice(0, level.count).map((point, index) => collected.includes(index) ? <span key={index} className="rose-found" style={{ left: `${point.x}%`, top: `${point.y}%` }} aria-hidden="true">✧</span> : <button key={index} className="rose-light" style={{ left: `${point.x}%`, top: `${point.y}%`, '--glow-delay': `${index * -.53}s` }} aria-label={`Find rose light ${index + 1}`} onClick={() => collect(index)}><span aria-hidden="true">✧</span></button>)}
        </div>
      </section>
      <footer className={`rose-progress ${complete ? 'progress-hidden' : ''}`}>
        <div><span>Rose lights found</span><b>{numberFound} / {level.count}</b></div>
        <div className="rose-progress-track" role="progressbar" aria-label="Rose lights found" aria-valuemin="0" aria-valuemax={level.count} aria-valuenow={numberFound}><span style={{ width: `${numberFound / level.count * 100}%` }} /></div>
        <div className="chapter-tabs" aria-label="Story chapters">{levels.map((entry, index) => <span className={index === levelIndex ? 'chapter-current' : index < levelIndex ? 'chapter-past' : ''} key={entry.title}>{index + 1}</span>)}</div>
      </footer>
      {complete && <section className={`chapter-reveal ${screen === 'final' ? 'chapter-finale' : ''}`} role="status">
        <div className="reveal-light" aria-hidden="true" />
        {screen === 'final' && <div className="final-air" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i key={index} style={{ '--air-x': `${(index * 31 + 9) % 100}%`, '--air-delay': `${index * -.9}s`, '--air-time': `${8 + index % 6}s` }}>{index % 4 === 0 ? '♡' : ''}</i>)}</div>}
        <img src="/red-rose.png" alt="A red rose in Nahla’s garden" />
        <div className="reveal-card">
          <span className="rose-eyebrow"><i /> {screen === 'final' ? 'all for you, nahlati' : `chapter ${levelIndex + 1} complete`}</span>
          <h2>{screen === 'final' ? <>You make the<br /><em>world bloom.</em></> : <>One more little<br /><em>chapter.</em></>}</h2>
          <p>{screen === 'final' ? 'You make ordinary days softer and brighter just by being you. Even a thousand roses could never tell you what you mean to me. I love you soooooooooo much, Nahlati.' : level.note}</p>
          <button className="rose-button" onClick={screen === 'final' ? beginStory : continueStory}>{screen === 'final' ? level.action : level.action}<span aria-hidden="true">{screen === 'final' ? '↻' : '↗'}</span></button>
          <span className="reveal-signoff">{screen === 'final' ? <>with all my love <span className="signoff-heart" aria-hidden="true">♡</span></> : 'always cheering for you'}</span>
        </div>
      </section>}
    </>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
