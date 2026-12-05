import type { Scenario } from '../data/scenarios.ts';

export const HELP = `Available commands:
  kubectl get pods
  kubectl get events
  kubectl describe pod <name>
  kubectl logs <name> [--previous]
  clear
Tip: k works as a shortcut for kubectl, and po for pods.`;

const PODS = ['pods', 'pod', 'po'];
const EVENTS = ['events', 'event', 'ev'];

export function runCommand(s: Scenario, raw: string): string {
  const parts = raw.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '';
  if (parts[0] === 'help') return HELP;

  const bin = parts[0] === 'k' ? 'kubectl' : parts[0];
  if (bin !== 'kubectl') return `command not found: ${parts[0]}. Type help.`;

  const verb = parts[1] ?? '';
  const args = parts.slice(2);

  if (verb === 'get') return handleGet(s, args);
  if (verb === 'describe') return handleDescribe(s, args);
  if (verb === 'logs') return handleLogs(s, args);
  return `error: unknown command ${verb} for kubectl. Type help.`;
}

function handleGet(s: Scenario, args: string[]): string {
  const res = args[0] ?? '';
  if (PODS.includes(res)) return s.outputs.getPods;
  if (EVENTS.includes(res)) return s.outputs.events;
  return `error: the server does not have a resource type ${res}`;
}

function handleDescribe(s: Scenario, args: string[]): string {
  const res = args[0] ?? '';
  const name = args[1] ?? '';
  if (!PODS.includes(res)) return `error: unsupported resource ${res}`;
  if (name !== s.podName) return `Error from server (NotFound): pods ${name} not found`;
  return s.outputs.describe;
}

function handleLogs(s: Scenario, args: string[]): string {
  const name = args.find((a) => !a.startsWith('-')) ?? '';
  if (name !== s.podName) return `Error from server (NotFound): pods ${name} not found`;
  const previous = args.includes('--previous') || args.includes('-p');
  return previous && s.outputs.logsPrevious ? s.outputs.logsPrevious : s.outputs.logs;
}