import { describe, expect, it } from 'vitest';
import { scenarios } from '../data/scenarios';
import { runCommand } from './terminal';

describe('runCommand', () => {
  const s = scenarios[0];

  it('lists pods', () => {
    expect(runCommand(s, 'kubectl get pods')).toContain(s.podName);
  });

  it('accepts the k and po shortcuts', () => {
    expect(runCommand(s, 'k get po')).toContain(s.podName);
  });

  it('describes the right pod', () => {
    expect(runCommand(s, 'k describe pod ' + s.podName)).toContain('Events:');
  });

  it('says NotFound for a wrong pod name', () => {
    expect(runCommand(s, 'k describe pod nope')).toContain('NotFound');
  });

  it('rejects programs that are not kubectl', () => {
    expect(runCommand(s, 'rm -rf /')).toContain('command not found');
  });
});