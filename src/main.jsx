import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const messages = [
  'Even the most beautiful flowers need a little sunshine sometimes.',
  'Just a little reminder that you deserve beautiful things.',
  'Some flowers bloom in gardens. Some people make the world bloom just by being in it.',
  'And Nahla, you are one of those people. ❤️',
];

function Petals({ count = 18, className = '' }) {
  return <div className={`petal-field ${className}`} aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} style={{ '--x': `${(i * 47 + 7) % 100}%`, '--delay': `${(i * 1.7) % 15}s`, '--duration': `${12 + (i * 7) % 12}s`, '--size': `${7 + (i * 5) % 9}px`, '--drift': `${(i % 2 ? 1 : -1) * (28 + i % 70)}px` }} />)}</div>;
}

function LilyFlower({ index, group, active }) {
  const seed = index * 9301 + 49297;
  const rand = (n) => ((Math.sin(seed + n * 127.1) * 43758.5453) % 1 + 1) % 1;
  const positions = group === 'left' || group === 'right' ? {
    x: group === 'left' ? 1 + rand(1) * 29 : 70 + rand(1) * 29,
    y: 7 + rand(2) * 83,
  } : group === 'back' ? { x: 14 + rand(1) * 72, y: 3 + rand(2) * 88 } : { x: 7 + rand(1) * 86, y: 67 + rand(2) * 39 };
  const size = group === 'front' ? 88 + rand(3) * 74 : group === 'back' ? 48 + rand(3) * 55 : 64 + rand(3) * 65;
  const delay = index * 0.11 + rand(4) * 1.9;
  const color = Math.floor(rand(5) * 4);
  return <div className={`lily lily-${group} ${active ? 'is-growing' : ''}`} style={{ '--x': `${positions.x}%`, '--y': `${positions.y}%`, '--size': `${size}px`, '--delay': `${delay}s`, '--sway': `${5 + rand(6) * 8}s`, '--rot': `${-13 + rand(7) * 26}deg`, '--hue': `${color * 4 - 6}deg` }} aria-hidden="true">
    <img className="flower-photo" src="/pink-lily.png" alt="" draggable="false" />
  </div>;
}

function Garden({ active }) {
  const flowers = [
    ...Array.from({ length: 30 }, (_, i) => ({ i, group: 'left' })),
    ...Array.from({ length: 30 }, (_, i) => ({ i: i + 30, group: 'right' })),
    ...Array.from({ length: 20 }, (_, i) => ({ i: i + 60, group: 'back' })),
    ...Array.from({ length: 20 }, (_, i) => ({ i: i + 80, group: 'front' })),
  ];
  return <div className={`garden ${active ? 'garden-open' : ''}`} aria-label="A garden of one hundred pink lilies">
    <div className="garden-haze" />
    {flowers.map(({ i, group }) => <LilyFlower key={i} index={i} group={group} active={active} />)}
  </div>;
}

function App() {
  const [opened, setOpened] = useState(false);
  const [message, setMessage] = useState(-1);
  const [bigBloom, setBigBloom] = useState(false);
  useEffect(() => {
    if (!opened) return;
    const timers = messages.map((_, i) => setTimeout(() => setMessage(i), 3600 + i * 4600));
    return () => timers.forEach(clearTimeout);
  }, [opened]);
  return <main className={`app ${opened ? 'opened' : ''} ${bigBloom ? 'big-bloom' : ''}`}>
    <div className="scene" />
    <div className="veil" />
    <Petals count={24} />
    <Garden active={opened} />
    <section className={`intro ${opened ? 'intro-away' : ''}`} aria-label="A message for Nahla">
      <div className="intro-card">
        <div className="tiny-flower" aria-hidden="true">✿</div>
        <p className="salutation">Hey Nahla... <span>❤️</span></p>
        <div className="intro-copy">
          <p>I know you might be having a really bad day.</p>
          <p>But what if I told you that a little magic could change your mood?</p>
          <p>Are you ready to turn this bad mood into a beautiful one?</p>
        </div>
        <button className="open-button" onClick={() => setOpened(true)}>YES, MAKE MY DAY BETTER <span>✧</span></button>
        <span className="under-button">a little garden, just for you</span>
      </div>
    </section>
    <section className={`message-stage ${opened ? 'message-active' : ''}`} aria-live="polite">
      <div className="message-card" key={`${message}-${bigBloom}`}>
        {bigBloom ? <><span className="message-flourish">✳</span><p>I love you soooooooooo much nahlati</p></> : message >= 0 && <><span className="message-flourish">✳</span><p>{messages[message]}</p></>}
      </div>
      {message === messages.length - 1 && <button className="big-bloom-button" role="switch" aria-checked={bigBloom} onClick={() => setBigBloom((value) => !value)}><span>{bigBloom ? 'Big bloom is on' : 'Make the lilies bloom bigger'}</span><i aria-hidden="true"><b /></i></button>}
      {opened && <span className="garden-signature">with love, always</span>}
    </section>
    <div className={`garden-counter ${opened ? 'counter-visible' : ''}`}>100 lilies, all for you</div>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
