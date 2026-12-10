import {useEffect, useRef, useState} from 'react';

export interface AgentDef {
  name: string;
  color: string;
  textColor: string;
}

export const ALL_AGENTS: AgentDef[] = [
  {name: 'Scout', color: '#ff3b2f', textColor: '#ffffff'},
  {name: 'Layout', color: '#2563eb', textColor: '#ffffff'},
  {name: 'Typeset', color: '#059669', textColor: '#ffffff'},
  {name: 'Motion', color: '#d97706', textColor: '#09090b'},
  {name: 'QA', color: '#0891b2', textColor: '#ffffff'},
  {name: 'Deploy', color: '#e11d48', textColor: '#ffffff'},
  {name: 'Copy', color: '#4f46e5', textColor: '#ffffff'},
  {name: 'Lint', color: '#0d9488', textColor: '#ffffff'},
  {name: 'Index', color: '#ea580c', textColor: '#ffffff'},
  {name: 'Render', color: '#65a30d', textColor: '#09090b'},
  {name: 'Palette', color: '#0284c7', textColor: '#ffffff'},
  {name: 'Review', color: '#dc2626', textColor: '#ffffff'},
];

const MAX_CONCURRENT_BUILDERS = 6;

type BuildKind = 'type' | 'pop' | 'wipe';

interface TextNodeRecord {
  node: Text;
  original: string;
}

interface BuildTask {
  el: HTMLElement;
  order: number;
  kind: BuildKind;
  label: string;
  agentIdx: number;
  wireSlot: number;
  stage: 'glide' | 'drag' | 'reveal';
  stageStart: number;
  glideDuration: number;
  dragDuration: number;
  revealDuration: number;
  startX: number;
  startY: number;
  textRecords: TextNodeRecord[];
  totalChars: number;
}

interface CursorState {
  x: number;
  y: number;
  idleAngle: number;
  busy: boolean;
}

interface AgentBuilderProps {
  agentsEnabled: boolean;
  paused: boolean;
  tourActive: boolean;
  onTourEnd: () => void;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function collectTextNodes(el: HTMLElement): {records: TextNodeRecord[]; totalChars: number} {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const records: TextNodeRecord[] = [];
  let totalChars = 0;
  let current = walker.nextNode();
  while (current) {
    const textNode = current as Text;
    const original = textNode.nodeValue ?? '';
    if (original.length > 0) {
      records.push({node: textNode, original});
      totalChars += original.length;
    }
    current = walker.nextNode();
  }
  return {records, totalChars};
}

function applyTypedProgress(records: TextNodeRecord[], visibleChars: number) {
  let remaining = visibleChars;
  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    const len = rec.original.length;
    if (remaining <= 0) {
      if (rec.node.nodeValue !== '') rec.node.nodeValue = '';
    } else if (remaining >= len) {
      if (rec.node.nodeValue !== rec.original) rec.node.nodeValue = rec.original;
      remaining -= len;
    } else {
      const slice = rec.original.slice(0, remaining);
      if (rec.node.nodeValue !== slice) rec.node.nodeValue = slice;
      remaining = 0;
    }
  }
}

function restoreTextNodes(records: TextNodeRecord[]) {
  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (rec.node.nodeValue !== rec.original) {
      rec.node.nodeValue = rec.original;
    }
  }
}

export function AgentBuilder({
  agentsEnabled,
  paused,
  tourActive,
  onTourEnd,
}: AgentBuilderProps) {
  const [bootDone, setBootDone] = useState(!agentsEnabled);
  const [bootProgress, setBootProgress] = useState(agentsEnabled ? 12 : 100);
  const [isMobile, setIsMobile] = useState(false);

  const cursorElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const wireElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const wireLabelElsRef = useRef<(HTMLSpanElement | null)[]>([]);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const tourActiveRef = useRef(tourActive);
  tourActiveRef.current = tourActive;

  const onTourEndRef = useRef(onTourEnd);
  onTourEndRef.current = onTourEnd;

  // Responsive cursor count: 6 on phones, 12 on tablet/desktop
  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Short boot loader before starting cursors
  useEffect(() => {
    if (!agentsEnabled) {
      document.documentElement.classList.remove('build-mode');
      const all = document.querySelectorAll<HTMLElement>('[data-build]');
      all.forEach((el) => {
        el.setAttribute('data-built', 'true');
        el.classList.remove('build-anim-pop', 'build-anim-wipe');
      });
      setBootDone(true);
      setBootProgress(100);
      return;
    }

    setBootDone(false);
    setBootProgress(18);
    const t1 = window.setTimeout(() => setBootProgress(64), 160);
    const t2 = window.setTimeout(() => setBootProgress(100), 380);
    const t3 = window.setTimeout(() => setBootDone(true), 580);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [agentsEnabled]);

  // Main single rAF + single IntersectionObserver orchestration loop
  useEffect(() => {
    if (!agentsEnabled || !bootDone) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const activePoolCount = vw < 768 ? 6 : 12;

    const allBuildEls = Array.from(document.querySelectorAll<HTMLElement>('[data-build]'));
    const orderMap = new Map<HTMLElement, number>();
    const builtSet = new Set<HTMLElement>();
    const queuedSet = new Set<HTMLElement>();
    const cachedTextMap = new Map<HTMLElement, {records: TextNodeRecord[]; totalChars: number}>();
    const pendingQueue: HTMLElement[] = [];

    allBuildEls.forEach((el, idx) => {
      orderMap.set(el, idx);
      if (el.getAttribute('data-built') === 'true') {
        builtSet.add(el);
      }
      if (el.dataset.build === 'type') {
        cachedTextMap.set(el, collectTextNodes(el));
      }
    });

    const cursors: CursorState[] = ALL_AGENTS.slice(0, activePoolCount).map((_, i) => {
      const angle = (i / activePoolCount) * Math.PI * 2;
      return {
        x: vw * 0.5 + Math.cos(angle) * Math.min(vw * 0.34, 340),
        y: vh * 0.45 + Math.sin(angle) * Math.min(vh * 0.28, 220),
        idleAngle: angle,
        busy: false,
      };
    });

    const activeTasks: BuildTask[] = [];
    const wireSlotUsed = new Array<boolean>(MAX_CONCURRENT_BUILDERS).fill(false);

    const markBuiltImmediately = (el: HTMLElement) => {
      if (builtSet.has(el)) return;
      builtSet.add(el);
      queuedSet.delete(el);
      const cached = cachedTextMap.get(el);
      if (cached) {
        restoreTextNodes(cached.records);
      }
      el.setAttribute('data-built', 'true');
    };

    // Instantly reveal anything already scrolled past above the viewport
    const revealScrolledPast = () => {
      for (let i = 0; i < allBuildEls.length; i++) {
        const el = allBuildEls[i];
        if (builtSet.has(el)) continue;
        const isBuilding = activeTasks.some((t) => t.el === el);
        if (isBuilding) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -10) {
          markBuiltImmediately(el);
        }
      }
    };

    const enqueueElement = (el: HTMLElement) => {
      if (builtSet.has(el) || queuedSet.has(el)) return;
      if (activeTasks.some((t) => t.el === el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -10) {
        markBuiltImmediately(el);
        return;
      }
      queuedSet.add(el);
      pendingQueue.push(el);
      pendingQueue.sort((a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            enqueueElement(el);
          } else if (entry.boundingClientRect.bottom < -10) {
            markBuiltImmediately(el);
          }
        }
      },
      {
        rootMargin: '80px 0px',
        threshold: 0.02,
      },
    );

    allBuildEls.forEach((el) => observer.observe(el));

    // Seed initially visible elements in reading order immediately
    revealScrolledPast();
    for (let i = 0; i < allBuildEls.length; i++) {
      const el = allBuildEls[i];
      if (builtSet.has(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 60 && rect.bottom >= -10) {
        enqueueElement(el);
      }
    }

    // Tour auto-scroll state inside the single rAF loop
    let tourScrolling = false;
    let tourWaitStart = performance.now();
    let tourScrollStart = 0;
    let tourScrollOrigin = 0;
    let tourScrollTarget = 0;
    let tourDuration = 17000;
    let prevHtmlScrollBehavior = '';

    const heroEls = allBuildEls.filter((el) => el.closest('#hero'));

    const cancelTour = () => {
      if (!tourActiveRef.current) return;
      tourScrolling = false;
      if (prevHtmlScrollBehavior !== '') {
        document.documentElement.style.scrollBehavior = prevHtmlScrollBehavior;
      } else {
        document.documentElement.style.removeProperty('scroll-behavior');
      }
      onTourEndRef.current();
    };

    const onManualScrollIntent = () => {
      if (tourActiveRef.current) {
        cancelTour();
      }
    };

    window.addEventListener('wheel', onManualScrollIntent, {passive: true});
    window.addEventListener('touchstart', onManualScrollIntent, {passive: true});

    let lastTime = performance.now();
    let pauseOffset = 0;
    let pauseBeganAt: number | null = null;
    let nextCursorSearchIdx = 0;
    let rafId = 0;

    const frame = (rawNow: number) => {
      if (pausedRef.current) {
        if (pauseBeganAt === null) {
          pauseBeganAt = rawNow;
        }
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      if (pauseBeganAt !== null) {
        pauseOffset += rawNow - pauseBeganAt;
        pauseBeganAt = null;
      }

      const now = rawNow - pauseOffset;
      const dt = Math.min((rawNow - lastTime) / 1000, 0.05);
      lastTime = rawNow;

      revealScrolledPast();

      // Assign idle cursors to pending queue items (max 6 concurrent, in reading order)
      while (activeTasks.length < MAX_CONCURRENT_BUILDERS && pendingQueue.length > 0) {
        const nextEl = pendingQueue[0];
        if (builtSet.has(nextEl)) {
          pendingQueue.shift();
          queuedSet.delete(nextEl);
          continue;
        }

        // Find free wireframe slot
        const wireSlot = wireSlotUsed.findIndex((used) => !used);
        if (wireSlot === -1) break;

        // Find next idle cursor round-robin so all 6-12 cursors participate
        let chosenAgent = -1;
        for (let step = 0; step < activePoolCount; step++) {
          const candidate = (nextCursorSearchIdx + step) % activePoolCount;
          if (!cursors[candidate].busy) {
            chosenAgent = candidate;
            nextCursorSearchIdx = (candidate + 1) % activePoolCount;
            break;
          }
        }
        if (chosenAgent === -1) break;

        pendingQueue.shift();
        queuedSet.delete(nextEl);

        const kind = (nextEl.dataset.build as BuildKind) || 'pop';
        const label = nextEl.dataset.buildLabel || nextEl.tagName.toLowerCase();
        const cached = cachedTextMap.get(nextEl);
        const totalChars = cached?.totalChars ?? 0;

        const revealDuration =
          kind === 'type'
            ? Math.min(Math.max(totalChars * 12, 220), 500)
            : kind === 'wipe'
              ? 440
              : 320;

        cursors[chosenAgent].busy = true;
        wireSlotUsed[wireSlot] = true;

        activeTasks.push({
          el: nextEl,
          order: orderMap.get(nextEl) ?? 0,
          kind,
          label,
          agentIdx: chosenAgent,
          wireSlot,
          stage: 'glide',
          stageStart: now,
          glideDuration: 190,
          dragDuration: 170,
          revealDuration,
          startX: cursors[chosenAgent].x,
          startY: cursors[chosenAgent].y,
          textRecords: cached?.records ?? [],
          totalChars,
        });
      }

      // Process active tasks
      for (let i = activeTasks.length - 1; i >= 0; i--) {
        const task = activeTasks[i];
        const rect = task.el.getBoundingClientRect();
        const cursor = cursors[task.agentIdx];
        const wireEl = wireElsRef.current[task.wireSlot];
        const wireLabelEl = wireLabelElsRef.current[task.wireSlot];

        const clampedLeft = Math.max(8, Math.min(rect.left, vw - 24));
        const clampedTop = Math.max(8, Math.min(rect.top, vh - 24));
        const dragEndX = Math.min(vw - 20, clampedLeft + Math.min(rect.width, 260));
        const dragEndY = Math.min(vh - 20, clampedTop + Math.min(rect.height, 96));

        const elapsed = now - task.stageStart;

        if (task.stage === 'glide') {
          const p = Math.min(1, elapsed / task.glideDuration);
          const ep = easeOutCubic(p);
          cursor.x = task.startX + (clampedLeft - task.startX) * ep;
          cursor.y = task.startY + (clampedTop - task.startY) * ep;

          if (wireEl) {
            wireEl.style.opacity = '0';
          }

          if (p >= 1) {
            task.stage = 'drag';
            task.stageStart = now;
          }
        } else if (task.stage === 'drag') {
          const p = Math.min(1, elapsed / task.dragDuration);
          const ep = easeOutCubic(p);
          cursor.x = clampedLeft + (dragEndX - clampedLeft) * ep;
          cursor.y = clampedTop + (dragEndY - clampedTop) * ep;

          if (wireEl) {
            wireEl.style.opacity = '1';
            wireEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
            wireEl.style.width = `${Math.max(8, rect.width * ep)}px`;
            wireEl.style.height = `${Math.max(8, rect.height * ep)}px`;
          }
          if (wireLabelEl) {
            wireLabelEl.textContent = `${ALL_AGENTS[task.agentIdx].name} · ${task.label}`;
          }

          if (p >= 1) {
            task.stage = 'reveal';
            task.stageStart = now;

            if (task.kind === 'type' && task.textRecords.length > 0) {
              applyTypedProgress(task.textRecords, 0);
            }
            task.el.setAttribute('data-built', 'true');
            if (task.kind === 'pop') {
              task.el.classList.add('build-anim-pop');
            } else if (task.kind === 'wipe') {
              task.el.classList.add('build-anim-wipe');
            }
          }
        } else if (task.stage === 'reveal') {
          const p = Math.min(1, elapsed / task.revealDuration);

          if (wireEl) {
            wireEl.style.opacity = `${Math.max(0, 1 - Math.max(0, (p - 0.65) / 0.35))}`;
            wireEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
            wireEl.style.width = `${rect.width}px`;
            wireEl.style.height = `${rect.height}px`;
          }

          if (task.kind === 'type' && task.totalChars > 0) {
            const count = Math.ceil(task.totalChars * p);
            applyTypedProgress(task.textRecords, count);
            cursor.x = Math.min(vw - 24, rect.left + Math.min(rect.width * 0.9, rect.width * p));
            cursor.y = Math.max(12, Math.min(vh - 24, rect.top + Math.min(rect.height * 0.55, 28)));
          } else {
            cursor.x = dragEndX;
            cursor.y = dragEndY;
          }

          if (p >= 1) {
            if (task.kind === 'type' && task.textRecords.length > 0) {
              restoreTextNodes(task.textRecords);
            }
            builtSet.add(task.el);
            if (wireEl) {
              wireEl.style.opacity = '0';
            }
            cursor.busy = false;
            wireSlotUsed[task.wireSlot] = false;
            activeTasks.splice(i, 1);
          }
        }
      }

      // Update cursor DOM elements + gentle idle drift
      for (let i = 0; i < activePoolCount; i++) {
        const c = cursors[i];
        const el = cursorElsRef.current[i];
        if (!c.busy) {
          c.idleAngle += dt * 0.45;
          const restX =
            i % 2 === 0
              ? Math.max(24, Math.min(vw * 0.08 + Math.cos(c.idleAngle) * 18, vw - 110))
              : Math.min(vw - 110, vw * 0.9 + Math.cos(c.idleAngle) * 18);
          const restY = Math.max(
            76,
            Math.min(vh * (0.18 + ((i % 6) * 0.12)) + Math.sin(c.idleAngle) * 16, vh - 96),
          );
          c.x += (restX - c.x) * Math.min(1, dt * 2.2);
          c.y += (restY - c.y) * Math.min(1, dt * 2.2);
        }

        if (el) {
          el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`;
          el.style.opacity = activeTasks.length === 0 && !c.busy ? '0.68' : '1';
        }
      }

      // Tour auto-scroll (wait until hero builds, then ease-in -> steady -> ease-out)
      if (tourActiveRef.current) {
        if (!tourScrolling) {
          const heroFinished =
            heroEls.every((h) => builtSet.has(h)) || now - tourWaitStart > 2600;
          if (heroFinished) {
            tourScrolling = true;
            tourScrollStart = now;
            tourScrollOrigin = window.scrollY;
            tourScrollTarget = Math.max(
              0,
              document.documentElement.scrollHeight - window.innerHeight,
            );
            tourDuration = Math.max(12000, Math.min(22000, tourScrollTarget * 4.2));
            prevHtmlScrollBehavior = document.documentElement.style.scrollBehavior;
            document.documentElement.style.scrollBehavior = 'auto';
          }
        } else {
          const p = Math.min(1, (now - tourScrollStart) / tourDuration);
          // Smooth piecewise ease-in (0..0.1), linear steady cruise (0.1..0.88), ease-out (0.88..1.0)
          let eased = p;
          if (p < 0.1) {
            const lp = p / 0.1;
            eased = 0.055 * (lp * lp);
          } else if (p < 0.88) {
            const lp = (p - 0.1) / 0.78;
            eased = 0.055 + lp * 0.87;
          } else {
            const lp = (p - 0.88) / 0.12;
            eased = 0.925 + 0.075 * easeInOutQuad(lp);
          }

          const nextY = tourScrollOrigin + (tourScrollTarget - tourScrollOrigin) * eased;
          window.scrollTo(0, nextY);

          if (p >= 1) {
            cancelTour();
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('wheel', onManualScrollIntent);
      window.removeEventListener('touchstart', onManualScrollIntent);
      if (prevHtmlScrollBehavior !== '') {
        document.documentElement.style.scrollBehavior = prevHtmlScrollBehavior;
      } else {
        document.documentElement.style.removeProperty('scroll-behavior');
      }
      // Ensure clean DOM if unmounted or toggled off
      for (const [, cached] of cachedTextMap) {
        restoreTextNodes(cached.records);
      }
    };
  }, [agentsEnabled, bootDone]);

  const visibleCursors = isMobile ? ALL_AGENTS.slice(0, 6) : ALL_AGENTS;

  return (
    <>
      {/* Short Boot Loader */}
      {agentsEnabled && !bootDone && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#09090b] px-6"
        >
          <div className="w-full max-w-xs space-y-3">
            <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
              <span className="tracking-wider uppercase text-zinc-200">Nabil Atif</span>
              <span className="tabular-nums text-[#ff3b2f]">{bootProgress}%</span>
            </div>
            <div className="h-[2px] w-full overflow-hidden bg-zinc-800">
              <div
                className="h-full bg-[#ff3b2f] transition-all duration-200 ease-out"
                style={{width: `${bootProgress}%`}}
              />
            </div>
            <p className="font-mono text-[11px] text-zinc-500">
              Dispatching {isMobile ? '6' : '12'} build agents...
            </p>
          </div>
        </div>
      )}

      {/* Robot Cursors & Blue Wireframe Boxes Overlay */}
      {agentsEnabled && bootDone && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] overflow-hidden select-none"
        >
          {/* Max 6 active wireframe boxes */}
          {Array.from({length: MAX_CONCURRENT_BUILDERS}).map((_, slotIdx) => (
            <div
              key={slotIdx}
              ref={(node) => {
                wireElsRef.current[slotIdx] = node;
              }}
              style={{opacity: 0, width: 0, height: 0}}
              className="fixed left-0 top-0 border border-blue-500 bg-blue-500/[0.06] will-change-transform"
            >
              {/* 4 corner handles */}
              <span className="absolute -left-[3.5px] -top-[3.5px] h-[7px] w-[7px] border border-[#09090b] bg-blue-500" />
              <span className="absolute -right-[3.5px] -top-[3.5px] h-[7px] w-[7px] border border-[#09090b] bg-blue-500" />
              <span className="absolute -bottom-[3.5px] -left-[3.5px] h-[7px] w-[7px] border border-[#09090b] bg-blue-500" />
              <span className="absolute -bottom-[3.5px] -right-[3.5px] h-[7px] w-[7px] border border-[#09090b] bg-blue-500" />
              {/* Small label */}
              <span
                ref={(node) => {
                  wireLabelElsRef.current[slotIdx] = node;
                }}
                className="absolute -top-5 left-0 whitespace-nowrap bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] leading-none text-white"
              />
            </div>
          ))}

          {/* 6 (phone) or 12 (desktop) robot cursors */}
          {visibleCursors.map((agent, idx) => (
            <div
              key={agent.name}
              ref={(node) => {
                cursorElsRef.current[idx] = node;
              }}
              style={{
                transform: 'translate3d(-120px, -120px, 0)',
                opacity: 0,
              }}
              className="fixed left-0 top-0 will-change-transform transition-opacity duration-200"
            >
              {/* Crisp pointer arrow */}
              <svg
                width="18"
                height="20"
                viewBox="0 0 18 20"
                fill="none"
                className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]"
              >
                <path
                  d="M2 1.5L15.5 9.8L8.9 11.4L5.8 17.5L2 1.5Z"
                  fill={agent.color}
                  stroke="#09090b"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Colored name tag with tiny robot head (blinking LED eyes + pulsing antenna) */}
              <div
                style={{
                  backgroundColor: agent.color,
                  color: agent.textColor,
                }}
                className="ml-3 -mt-1 inline-flex items-center gap-1.5 rounded-sm border border-black/30 px-1.5 py-0.5 shadow-md"
              >
                <svg
                  width="13"
                  height="14"
                  viewBox="0 0 14 15"
                  fill="none"
                  className="shrink-0"
                >
                  {/* Antenna stem + pulsing tip */}
                  <line
                    x1="7"
                    y1="4.2"
                    x2="7"
                    y2="2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="7"
                    cy="1.6"
                    r="1.1"
                    fill="#ffffff"
                    className="robot-antenna"
                  />
                  {/* Robot head */}
                  <rect
                    x="2"
                    y="4.2"
                    width="10"
                    height="8"
                    rx="1.8"
                    fill="#09090b"
                    stroke="currentColor"
                    strokeWidth="1.1"
                  />
                  {/* Blinking LED eyes */}
                  <rect
                    x="4.2"
                    y="6.8"
                    width="1.8"
                    height="2"
                    rx="0.5"
                    fill="#38bdf8"
                    className="robot-led"
                  />
                  <rect
                    x="8"
                    y="6.8"
                    width="1.8"
                    height="2"
                    rx="0.5"
                    fill="#38bdf8"
                    className="robot-led"
                  />
                </svg>
                <span className="font-mono text-[10px] font-semibold leading-none tracking-tight">
                  {agent.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
