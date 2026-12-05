import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Scenario } from '../data/scenarios';
import { runCommand } from '../engine/terminal';

type Line = { cmd: string; out: string };

export default function Terminal({ scenario }: { scenario: Scenario }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [lines]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const cmd = input.trim();
    setInput('');
    if (cmd === 'clear') {
      setLines([]);
      return;
    }
    setLines((prev) => [...prev, { cmd, out: runCommand(scenario, cmd) }]);
  };

  return (
    <div className='terminal'>
      <pre>Type help to see commands.</pre>
      {lines.map((l, i) => (
        <div key={i}>
          <span className='prompt'>$ </span>
          {l.cmd}
          <pre>{l.out}</pre>
        </div>
      ))}
      <form onSubmit={submit}>
        <span className='prompt'>$</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoFocus
          spellCheck={false}
        />
      </form>
      <div ref={endRef} />
    </div>
  );
}