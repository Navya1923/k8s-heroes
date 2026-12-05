export type Option = { id: string; label: string };

export type Scenario = {
  id: string;
  level: number;
  hero: string;
  heroEmoji: string;
  attackEmoji: string;
  story: string;
  podName: string;
  outputs: {
    getPods: string;
    describe: string;
    logs: string;
    logsPrevious?: string;
    events: string;
  };
  causes: Option[];
  correctCause: string;
  fixes: Option[];
  correctFix: string;
  lesson: string;
};

const CAUSES = {
  oom: { id: 'oom', label: 'The container used more memory than its limit (OOMKilled)' },
  crash: { id: 'crash', label: 'The app inside the container crashes on startup' },
  image: { id: 'image', label: 'Kubernetes cannot pull the container image' },
  disk: { id: 'disk', label: 'The node ran out of disk space' },
};

const FIXES = {
  memory: { id: 'memory', label: 'Raise resources.limits.memory to 256Mi' },
  env: { id: 'env', label: 'Add the missing FLASH_MODE environment variable' },
  tag: { id: 'tag', label: 'Change the image tag to a real one, e.g. nginx:1.27' },
  node: { id: 'node', label: 'Delete the node and hope for the best' },
};

export const scenarios: Scenario[] = [
  {
    id: 'oomkilled',
    level: 1,
    hero: 'Mega Bulk',
    heroEmoji: '💪',
    attackEmoji: '🍔',
    story: 'smashed a 150MB buffet, but his armor only holds 64MB. BOOM!',
    podName: 'bulk-pod',
    outputs: {
      getPods: `NAME       READY   STATUS      RESTARTS   AGE
bulk-pod   0/1     OOMKilled   0          42s`,
      describe: `Name:         bulk-pod
Namespace:    default
Node:         worker-1/172.18.0.2
Status:       Failed
Containers:
  bulk:
    Image:      polinux/stress
    State:      Terminated
      Reason:     OOMKilled
      Exit Code:  137
    Limits:
      memory:  64Mi
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  45s   default-scheduler  Successfully assigned default/bulk-pod to worker-1
  Normal  Started    44s   kubelet            Started container bulk`,
      logs: `stress: info: [1] dispatching hogs: 0 cpu, 0 io, 1 vm, 0 hdd`,
      events: `LAST SEEN   TYPE     REASON      OBJECT         MESSAGE
45s         Normal   Scheduled   pod/bulk-pod   Successfully assigned default/bulk-pod to worker-1
44s         Normal   Started     pod/bulk-pod   Started container bulk`,
    },
    causes: [CAUSES.crash, CAUSES.oom, CAUSES.disk, CAUSES.image],
    correctCause: 'oom',
    fixes: [FIXES.env, FIXES.node, FIXES.memory, FIXES.tag],
    correctFix: 'memory',
    lesson: 'Exit code 137 plus Reason OOMKilled means the container went over its memory limit and the kernel killed it. Check Limits in kubectl describe, then raise the limit or fix the leak. CKA topic: resource requests and limits.',
  },
  {
    id: 'crashloop',
    level: 2,
    hero: 'Flash Loop',
    heroEmoji: '⚡',
    attackEmoji: '😵',
    story: 'keeps fainting right after waking up. Faint, wake, faint, wake...',
    podName: 'flash-pod',
    outputs: {
      getPods: `NAME        READY   STATUS             RESTARTS      AGE
flash-pod   0/1     CrashLoopBackOff   5 (30s ago)   3m`,
      describe: `Name:         flash-pod
Namespace:    default
Status:       Running
Containers:
  flash:
    Image:          busybox
    State:          Waiting
      Reason:       CrashLoopBackOff
    Last State:     Terminated
      Reason:       Error
      Exit Code:    1
    Restart Count:  5
Events:
  Type     Reason   Age                From     Message
  ----     ------   ----               ----     -------
  Warning  BackOff  10s (x14 over 3m)  kubelet  Back-off restarting failed container flash in pod flash-pod`,
      logs: `ERROR: FLASH_MODE environment variable is missing`,
      logsPrevious: `ERROR: FLASH_MODE environment variable is missing`,
      events: `LAST SEEN   TYPE      REASON    OBJECT          MESSAGE
10s         Warning   BackOff   pod/flash-pod   Back-off restarting failed container flash in pod flash-pod`,
    },
    causes: [CAUSES.disk, CAUSES.image, CAUSES.oom, CAUSES.crash],
    correctCause: 'crash',
    fixes: [FIXES.memory, FIXES.tag, FIXES.env, FIXES.node],
    correctFix: 'env',
    lesson: 'CrashLoopBackOff is not the cause, it is a symptom: the container keeps exiting and Kubernetes keeps restarting it with growing delays. The cause is in the logs, so use kubectl logs (add --previous for the last crashed run). CKA topic: troubleshooting applications.',
  },
  {
    id: 'imagepull',
    level: 3,
    hero: 'Thunder Pull',
    heroEmoji: '🔨',
    attackEmoji: '📦',
    story: 'never reached the battle. His costume delivery had the wrong ID!',
    podName: 'thunder-pod',
    outputs: {
      getPods: `NAME          READY   STATUS             RESTARTS   AGE
thunder-pod   0/1     ImagePullBackOff   0          2m`,
      describe: `Name:         thunder-pod
Namespace:    default
Status:       Pending
Containers:
  thunder:
    Image:      nginx:thunder-9000
    State:      Waiting
      Reason:     ImagePullBackOff
Events:
  Type     Reason   Age               From     Message
  ----     ------   ----              ----     -------
  Normal   Pulling  1m (x4 over 2m)   kubelet  Pulling image nginx:thunder-9000
  Warning  Failed   1m (x4 over 2m)   kubelet  Failed to pull image nginx:thunder-9000: manifest unknown (not found)
  Warning  Failed   1m (x4 over 2m)   kubelet  Error: ErrImagePull
  Normal   BackOff  10s (x6 over 2m)  kubelet  Back-off pulling image nginx:thunder-9000`,
      logs: `Error from server (BadRequest): container thunder in pod thunder-pod is waiting to start: trying and failing to pull image`,
      events: `LAST SEEN   TYPE      REASON    OBJECT            MESSAGE
1m          Warning   Failed    pod/thunder-pod   Failed to pull image nginx:thunder-9000: manifest unknown (not found)
10s         Normal    BackOff   pod/thunder-pod   Back-off pulling image nginx:thunder-9000`,
    },
    causes: [CAUSES.image, CAUSES.oom, CAUSES.crash, CAUSES.disk],
    correctCause: 'image',
    fixes: [FIXES.node, FIXES.memory, FIXES.env, FIXES.tag],
    correctFix: 'tag',
    lesson: 'The container never started, so kubectl logs has nothing useful. When a pod is stuck before starting, use kubectl describe and read the Events at the bottom. ErrImagePull and ImagePullBackOff mean a wrong image name or tag, or missing registry credentials. CKA topic: troubleshooting.',
  },
];