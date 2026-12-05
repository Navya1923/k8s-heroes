import { useState } from 'react';
import { scenarios } from './data/scenarios';
import type { Option } from './data/scenarios';
import Terminal from './components/terminal';

type Phase = 'investigate' | 'fix' | 'revived';

function Choices(props: { title: string; options: Option[]; onPick: (id: string) => void }) {
  return (
    <section className='choices'>
      <h3>{props.title}</h3>
      {props.options.map((o) => (
        <button key={o.id} onClick={() => props.onPick(o.id)}>
          {o.label}
        </button>
      ))}
    </section>
  );
}

export default function App() {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('investigate');
  const [message, setMessage] = useState('');

  const reset = () => {
    setIdx(0);
    setPhase('investigate');
    setMessage('');
  };

  if (idx >= scenarios.length) {
    return (
      <main className='app'>
        <h1>🎉 All heroes saved!</h1>
        <p>You diagnosed {scenarios.length} real Kubernetes failures.</p>
        <button onClick={reset}>Play again</button>
      </main>
    );
  }

  const s = scenarios[idx];
  const alive = phase === 'revived';

  const pickCause = (id: string) => {
    if (id === s.correctCause) {
      setPhase('fix');
      setMessage('✅ Correct diagnosis! Now pick the fix.');
    } else {
      setMessage('❌ Not it. Investigate more with kubectl.');
    }
  };

  const pickFix = (id: string) => {
    if (id === s.correctFix) {
      setPhase('revived');
      setMessage('🦸 ' + s.hero + ' is back in action!');
    } else {
      setMessage('❌ That would not fix it. Think again.');
    }
  };

  const next = () => {
    setIdx(idx + 1);
    setPhase('investigate');
    setMessage('');
  };

  return (
    <main className='app'>
      <header>
        <h1>🦸 K8s Heroes</h1>
        <span>
          Level {s.level} / {scenarios.length}
        </span>
      </header>

      <section className='stage'>
        <div className='arena'>
          <span className={alive ? '' : 'dead'}>{s.heroEmoji}</span>
          <span>{alive ? '✨' : s.attackEmoji}</span>
        </div>
        <p>
          <b>{s.hero}</b> {s.story}
        </p>
        <p>
          Pod name: <code>{s.podName}</code>
        </p>
      </section>

      <Terminal key={s.id} scenario={s} />

      {phase === 'investigate' && (
        <Choices title='What REALLY killed the hero?' options={s.causes} onPick={pickCause} />
      )}
      {phase === 'fix' && (
        <Choices title='How do you fix it?' options={s.fixes} onPick={pickFix} />
      )}
      {phase === 'revived' && (
        <section className='lesson'>
          <h3>📖 What you learned</h3>
          <p>{s.lesson}</p>
          <button onClick={next}>Next level →</button>
        </section>
      )}
      {message && <p className='message'>{message}</p>}
    </main>
  );
}