import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const seeds = [
  { x: 17, y: 37 }, { x: 78, y: 29 }, { x: 31, y: 64 },
  { x: 67, y: 59 }, { x: 87, y: 72 }, { x: 14, y: 72 }, { x: 52, y: 35 },
];

function App() {
  const [screen, setScreen] = useState('welcome');
  const [collected, setCollected] = useState([]);
  const complete = collected.length === seeds.length;

  function collect(index) {
    if (complete || collected.includes(index)) return;
    setCollected((current) => [...current, index]);
  }

  function playAgain() {
    setCollected([]);
    setScreen('game');
  }

  return <main className={`game game-${screen} ${complete ? 'game-complete' : ''}`}>
    <div className="meadow-art" aria-hidden="true" />
    <div className="sun-wash" aria-hidden="true" />
    <div className="grain" aria-hidden="true" />
    <header className="topbar">
      <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setScreen('welcome'); setCollected([]); }} aria-label="Nahla's Sun Garden home">
        <span className="brand-icon" aria-hidden="true">✳</span><span>Nahla’s Sun Garden</span>
      </a>
      <span className="edition">a little garden quest</span>
    </header>

    {screen === 'welcome' ? <section className="welcome" id="home">
      <div className="welcome-card">
        <span className="eyebrow"><span /> A sunny little adventure</span>
        <h1>Grow a little<br /><em>sunshine.</em></h1>
        <p className="welcome-copy">Seven little sun sparks are hiding in the meadow. Find them all and grow something lovely.</p>
        <button className="primary-button" onClick={() => setScreen('game')}>Start the garden <span aria-hidden="true">↗</span></button>
        <p className="made-for">made especially for Nahla <span>✿</span></p>
      </div>
      <div className="welcome-flower" aria-hidden="true"><img src="/sunflower.png" alt="" /></div>
      <span className="field-note">HELIOPSIS · SUMMER DAY</span>
    </section> : <>
      <section className="game-area" aria-label="Sunflower garden game">
        <div className="game-heading">
          <div><span className="eyebrow"><span /> Sunshine quest</span><h1>Find the sun sparks</h1></div>
          <div className="score"><span className="score-icon" aria-hidden="true">✦</span><strong>{collected.length}</strong><span>/ 7</span></div>
        </div>
        <p className="game-hint">Tap each little glow hiding in the meadow.</p>
        <div className="seed-layer" aria-label={`${collected.length} of 7 sun sparks found`}>
          {seeds.map((seed, index) => collected.includes(index) ? <span key={index} className="seed-found" style={{ left: `${seed.x}%`, top: `${seed.y}%` }} aria-hidden="true">✦</span> : <button key={index} className="sun-spark" style={{ left: `${seed.x}%`, top: `${seed.y}%`, '--spark-delay': `${index * -.7}s` }} aria-label={`Find sun spark ${index + 1}`} onClick={() => collect(index)}><span>✦</span></button>)}
        </div>
        {complete && <div className="win-scene" role="status">
          <div className="win-sunburst" aria-hidden="true" />
          <img className="grown-sunflower" src="/sunflower.png" alt="A tall golden sunflower grown in Nahla's garden" />
          <div className="win-note"><span className="eyebrow"><span /> You did it</span><h2>A little sunshine,<br /><em>just for you.</em></h2><p>Look what you helped grow, Nahla. Keep this little bit of sunshine close.</p><button className="replay-button" onClick={playAgain}>Play another round <span aria-hidden="true">↻</span></button></div>
        </div>}
      </section>
      <footer className="game-footer">
        <div className="progress-label"><span>{complete ? 'Your garden is glowing' : 'Sun sparks collected'}</span><span>{collected.length} / 7</span></div>
        <div className="progress-track" role="progressbar" aria-label="Sun sparks collected" aria-valuemin="0" aria-valuemax="7" aria-valuenow={collected.length}><span style={{ width: `${collected.length / 7 * 100}%` }} /></div>
        <span className="footer-signoff">one tiny adventure for <b>Nahla</b></span>
      </footer>
    </>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
