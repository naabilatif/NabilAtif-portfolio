import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Mail,
  MapPin,
  Terminal,
} from 'lucide-react';
import {AgentBuilder} from './components/AgentBuilder';
import {ControlsDock} from './components/ControlsDock';
import {ProjectModal} from './components/ProjectModal';
import {
  CLOSING_QUOTE,
  HERO_STATS,
  PRINCIPLES,
  PROFILE,
  PROJECTS,
  RECORD_ITEMS,
  STACK_TOOLS,
  WORK_STATS,
  type ProjectItem,
} from './data/portfolio';

function getInitialAgentsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const init = document.documentElement.dataset.agentsInit;
  if (init === 'on') return true;
  if (init === 'off') return false;
  return document.documentElement.classList.contains('build-mode');
}

function getInitialTourActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem('portfolio_tour') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [agentsEnabled, setAgentsEnabled] = useState<boolean>(getInitialAgentsEnabled);
  const [paused, setPaused] = useState<boolean>(false);
  const [tourActive, setTourActive] = useState<boolean>(getInitialTourActive);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [modalTab, setModalTab] = useState<'code' | 'live'>('code');
  const [emailCopied, setEmailCopied] = useState<boolean>(false);
  const [contactSubject, setContactSubject] = useState<string>('');
  const [contactBody, setContactBody] = useState<string>('');

  // Clear one-shot tour flag from sessionStorage once consumed on load
  useEffect(() => {
    if (tourActive) {
      try {
        window.sessionStorage.removeItem('portfolio_tour');
      } catch {
        // ignore storage errors
      }
    }
  }, [tourActive]);

  const handleToggleAgents = useCallback(() => {
    setAgentsEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('portfolio_agents', next ? 'on' : 'off');
      } catch {
        // ignore
      }
      if (next) {
        // Re-enter build mode cleanly from empty
        document.documentElement.classList.add('build-mode');
        const all = document.querySelectorAll<HTMLElement>('[data-build]');
        all.forEach((el) => {
          el.removeAttribute('data-built');
          el.classList.remove('build-anim-pop', 'build-anim-wipe');
        });
        setPaused(false);
      } else {
        document.documentElement.classList.remove('build-mode');
        const all = document.querySelectorAll<HTMLElement>('[data-build]');
        all.forEach((el) => {
          el.setAttribute('data-built', 'true');
          el.classList.remove('build-anim-pop', 'build-anim-wipe');
        });
        setTourActive(false);
        setPaused(false);
      }
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    if (!agentsEnabled) return;
    setPaused((p) => !p);
  }, [agentsEnabled]);

  const handleStartTour = useCallback(() => {
    try {
      window.localStorage.setItem('portfolio_agents', 'on');
      window.sessionStorage.setItem('portfolio_tour', '1');
    } catch {
      // ignore
    }
    window.scrollTo({top: 0, behavior: 'auto'});
    window.location.reload();
  }, []);

  const handleStopTour = useCallback(() => {
    setTourActive(false);
    try {
      window.sessionStorage.removeItem('portfolio_tour');
    } catch {
      // ignore
    }
  }, []);

  // Global keyboard shortcuts: T = Tour, A = Agents, P = Pause, Esc = Stop Tour
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTypingField) return;
      if (modalProject) return;

      if (e.key === 'Escape') {
        if (tourActive) {
          e.preventDefault();
          handleStopTour();
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 't') {
        e.preventDefault();
        handleStartTour();
      } else if (key === 'a') {
        e.preventDefault();
        handleToggleAgents();
      } else if (key === 'p') {
        e.preventDefault();
        handleTogglePause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleStartTour,
    handleStopTour,
    handleToggleAgents,
    handleTogglePause,
    modalProject,
    tourActive,
  ]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setEmailCopied(false);
    }
  };

  const mailtoHref = useMemo(() => {
    const params = new URLSearchParams();
    if (contactSubject.trim()) params.set('subject', contactSubject.trim());
    if (contactBody.trim()) params.set('body', contactBody.trim());
    const qs = params.toString();
    return qs ? `mailto:${PROFILE.email}?${qs}` : `mailto:${PROFILE.email}`;
  }, [contactBody, contactSubject]);

  const stackCategories = useMemo(
    () => [
      {
        title: 'Systems & Core Languages',
        items: STACK_TOOLS.filter((s) => s.category === 'Systems & Core'),
      },
      {
        title: 'Frontend & UI Engineering',
        items: STACK_TOOLS.filter((s) => s.category === 'Frontend & UI'),
      },
      {
        title: 'Backend & Relational Data',
        items: STACK_TOOLS.filter((s) => s.category === 'Backend & Data'),
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden pb-24">
      <AgentBuilder
        agentsEnabled={agentsEnabled}
        paused={paused}
        tourActive={tourActive}
        onTourEnd={handleStopTour}
      />

      {/* Top Navigation (3-zone contract) */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-8">
          <a
            href="#hero"
            data-build="type"
            data-build-label="brand"
            className="font-display text-lg tracking-wider text-white whitespace-nowrap shrink-0 transition-colors hover:text-[#ff3b2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
          >
            NABIL ATIF
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-zinc-400"
          >
            <a
              href="#work"
              data-build="type"
              data-build-label="nav.work"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
            >
              Work
            </a>
            <a
              href="#stack"
              data-build="type"
              data-build-label="nav.stack"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
            >
              Stack
            </a>
            <a
              href="#record"
              data-build="type"
              data-build-label="nav.record"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
            >
              Record
            </a>
            <a
              href="#about"
              data-build="type"
              data-build-label="nav.about"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
            >
              About
            </a>
          </nav>

          <div className="shrink-0">
            <a
              href="#contact"
              data-build="pop"
              data-build-label="nav.cta"
              className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#ff3b2f] px-4 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#e53328] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section
          id="hero"
          className="relative flex min-h-[calc(100svh-64px)] items-center overflow-hidden border-b border-zinc-800/80 py-12 lg:py-16"
        >
          {/* Giant metallic PORTFOLIO wordmark behind headshot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-10 z-0 flex justify-center overflow-hidden select-none lg:top-6"
          >
            <div
              data-build="wipe"
              data-build-label="hero.wordmark"
              className="relative font-display text-[22vw] leading-[0.86] tracking-tight uppercase sm:text-[19vw] lg:text-[15.5rem]"
            >
              <span className="portfolio-wordmark block">PORTFOLIO</span>
              <span
                aria-hidden="true"
                className="portfolio-wordmark-sheen pointer-events-none absolute inset-0 block"
              >
                PORTFOLIO
              </span>
            </div>
          </div>

          <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-6">
            {/* Left column: Intro + Name + Role + Bio + CTA + City */}
            <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-5">
              <p
                data-build="type"
                data-build-label="hero.greeting"
                className="font-brush text-3xl text-zinc-200 sm:text-4xl"
              >
                Hello, I&apos;m
              </p>

              <h1
                data-build="wipe"
                data-build-label="hero.name"
                className="mt-1 font-display text-6xl leading-[0.92] tracking-tight text-white uppercase sm:text-7xl lg:text-[5.25rem]"
              >
                {PROFILE.firstName} <span className="text-[#ff3b2f]">{PROFILE.lastName}</span>
              </h1>

              <p
                data-build="type"
                data-build-label="hero.role"
                className="mt-3 font-mono text-sm font-medium tracking-wide text-[#ff3b2f] sm:text-base"
              >
                {PROFILE.role}
              </p>

              <p
                data-build="type"
                data-build-label="hero.bio"
                className="mt-4 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base"
              >
                {PROFILE.bioLine1} {PROFILE.bioLine2}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#work"
                  data-build="pop"
                  data-build-label="hero.cta"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#ff3b2f] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#e53328] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>View work</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#stack"
                  data-build="pop"
                  data-build-label="hero.stackLink"
                  className="inline-flex min-h-[44px] items-center border border-zinc-800 bg-[#111114] px-5 py-2.5 font-mono text-xs text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-700 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                >
                  12 Mastered Technologies
                </a>
              </div>

              <div
                data-build="type"
                data-build-label="hero.location"
                className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-zinc-400"
              >
                <MapPin className="h-3.5 w-3.5 text-[#ff3b2f]" aria-hidden="true" />
                <span>Based in {PROFILE.city}</span>
              </div>
            </div>

            {/* Center column: B&W Headshot on soft red radial glow, fading at bottom */}
            <div className="order-1 relative flex items-end justify-center self-end lg:order-2 lg:col-span-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full sm:h-96 sm:w-96"
                style={{
                  background:
                    'radial-gradient(circle at 50% 58%, rgba(255, 59, 47, 0.5) 0%, rgba(255, 59, 47, 0.18) 42%, transparent 72%)',
                }}
              />
              <div
                data-build="pop"
                data-build-label="hero.portrait"
                className="relative z-10 w-64 sm:w-72 lg:w-full max-w-[380px]"
              >
                <img
                  src={PROFILE.headshot}
                  alt="Nabil Atif portrait"
                  referrerPolicy="no-referrer"
                  className="headshot-mask mx-auto block h-auto w-full object-contain object-bottom contrast-105 saturate-105 drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)]"
                />
              </div>
            </div>

            {/* Right column: 3 factual stats */}
            <div className="order-3 flex flex-col gap-3 lg:col-span-3">
              {HERO_STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  data-build="pop"
                  data-build-label={`hero.stat.${idx + 1}`}
                  className="border border-zinc-800 bg-[#111114] p-4 transition-colors hover:border-zinc-700"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl tracking-tight text-white tabular-nums">
                      {stat.value}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#ff3b2f]">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-zinc-100">{stat.label}</p>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-zinc-400">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 1: WORK */}
        <section id="work" className="border-b border-zinc-800/80 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            {/* Heading + short line + 3 stats on right */}
            <div className="flex flex-col justify-between gap-8 border-b border-zinc-800 pb-10 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <p
                  data-build="type"
                  data-build-label="work.kicker"
                  className="font-mono text-xs uppercase tracking-widest text-[#ff3b2f]"
                >
                  01. Selected Work
                </p>
                <h2
                  data-build="wipe"
                  data-build-label="work.heading"
                  className="mt-2 font-display text-4xl tracking-tight text-white uppercase sm:text-6xl"
                >
                  Work that ships
                </h2>
                <p
                  data-build="type"
                  data-build-label="work.lead"
                  className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base"
                >
                  Architectural builds across systems programming, relational databases, and
                  modern full-stack web delivery.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-6 lg:shrink-0">
                {WORK_STATS.map((ws, i) => (
                  <div
                    key={ws.label}
                    data-build="pop"
                    data-build-label={`work.stat.${i + 1}`}
                    className="border border-zinc-800 bg-[#111114] px-4 py-3"
                  >
                    <div className="font-display text-2xl text-white tabular-nums sm:text-3xl">
                      {ws.value}
                    </div>
                    <div className="mt-1 font-mono text-[11px] leading-snug text-zinc-400">
                      {ws.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Text project cards (no screenshots) */}
            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {PROJECTS.map((project) => (
                <article
                  key={project.id}
                  data-build="pop"
                  data-build-label={`work.${project.id}`}
                  className="flex flex-col justify-between border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 font-mono text-xs text-zinc-400">
                      <span>{project.category}</span>
                      <span className="tabular-nums text-[#ff3b2f]">{project.index}</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl tracking-tight text-white sm:text-3xl">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {project.summary}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-zinc-800/90 pt-4">
                      {project.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#ff3b2f]"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 space-y-4 border-t border-zinc-800/90 pt-4">
                    {/* Tech chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.map((tech) => (
                        <span
                          key={tech}
                          className="border border-zinc-800 bg-[#09090b] px-2.5 py-1 font-mono text-xs text-zinc-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Working Live / Code links */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setModalProject(project);
                          setModalTab('live');
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 font-mono text-xs text-white whitespace-nowrap shrink-0 transition-colors hover:border-[#ff3b2f] hover:bg-[#ff3b2f] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                      >
                        <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Live Specs</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setModalProject(project);
                          setModalTab('code');
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-zinc-800 bg-[#09090b] px-3.5 py-1.5 font-mono text-xs text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-600 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                      >
                        <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Code</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: STACK (Endless L-to-R Marquee + Clear Language Mastery Matrix) */}
        <section id="stack" className="border-b border-zinc-800/80 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <p
              data-build="type"
              data-build-label="stack.kicker"
              className="font-mono text-xs uppercase tracking-widest text-[#ff3b2f]"
            >
              02. Technical Stack
            </p>
            <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <h2
                data-build="wipe"
                data-build-label="stack.heading"
                className="font-display text-4xl tracking-tight text-white uppercase sm:text-6xl"
              >
                Mastered Languages &amp; Tools
              </h2>
              <p
                data-build="type"
                data-build-label="stack.hint"
                className="font-mono text-xs text-zinc-400"
              >
                Hover marquee to pause · 12 core technologies
              </p>
            </div>
          </div>

          {/* Endless Marquee moving left to right, faded edges, pauses on hover */}
          <div
            data-build="pop"
            data-build-label="stack.marquee"
            className="marquee-wrapper marquee-mask mt-10 overflow-hidden border-y border-zinc-800 bg-[#111114] py-6"
          >
            <div className="marquee-track">
              {[0, 1].map((dupIndex) => (
                <div
                  key={dupIndex}
                  aria-hidden={dupIndex === 1}
                  className="flex shrink-0 items-center"
                >
                  {STACK_TOOLS.map((tool) => (
                    <div key={`${dupIndex}-${tool.name}`} className="flex items-center">
                      <span className="px-6 font-display text-3xl tracking-wide text-zinc-100 uppercase transition-colors hover:text-[#ff3b2f] sm:px-8 sm:text-5xl">
                        {tool.name}
                      </span>
                      <span
                        className="h-2 w-2 shrink-0 bg-[#ff3b2f]"
                        aria-hidden="true"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Prominent Categorized Language Showcase */}
          <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-6 px-4 sm:px-8 md:grid-cols-3">
            {stackCategories.map((group, gIdx) => (
              <div
                key={group.title}
                data-build="pop"
                data-build-label={`stack.group.${gIdx + 1}`}
                className="border border-zinc-800 bg-[#111114] p-6"
              >
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-[#ff3b2f]">
                    {group.title}
                  </h3>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    0{group.items.length}
                  </span>
                </div>
                <ul className="mt-4 space-y-4">
                  {group.items.map((item) => (
                    <li key={item.name} className="group">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-2xl tracking-wide text-white transition-colors group-hover:text-[#ff3b2f]">
                          {item.name}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                        {item.role}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: RECORD */}
        <section id="record" className="border-b border-zinc-800/80 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-xl">
              <p
                data-build="type"
                data-build-label="record.kicker"
                className="font-mono text-xs uppercase tracking-widest text-[#ff3b2f]"
              >
                03. Track Record
              </p>
              <h2
                data-build="wipe"
                data-build-label="record.heading"
                className="mt-2 font-display text-4xl tracking-tight text-white uppercase sm:text-6xl"
              >
                Experience, Hackathons &amp; Education
              </h2>
            </div>

            <div className="mt-10 space-y-4">
              {RECORD_ITEMS.map((entry, idx) => (
                <article
                  key={entry.id}
                  data-build="pop"
                  data-build-label={`record.${idx + 1}`}
                  className="grid grid-cols-1 gap-4 border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700 md:grid-cols-12 md:gap-6"
                >
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#ff3b2f]">
                      <span>{entry.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-zinc-400">{entry.phase}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl tracking-tight text-white">
                      {entry.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-zinc-400">{entry.subtitle}</p>
                  </div>

                  <div className="flex flex-col justify-between gap-4 md:col-span-8">
                    <p className="text-sm leading-relaxed text-zinc-300">{entry.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {entry.tech.map((t) => (
                        <span
                          key={t}
                          className="border border-zinc-800 bg-[#09090b] px-2.5 py-1 font-mono text-xs text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: ABOUT */}
        <section id="about" className="border-b border-zinc-800/80 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <p
              data-build="type"
              data-build-label="about.kicker"
              className="font-mono text-xs uppercase tracking-widest text-[#ff3b2f]"
            >
              04. About
            </p>
            <h2
              data-build="wipe"
              data-build-label="about.heading"
              className="mt-2 font-display text-4xl tracking-tight text-white uppercase sm:text-6xl"
            >
              From Systems Logic to Modern Web
            </h2>

            {/* 2 Short Paragraphs */}
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <p
                data-build="type"
                data-build-label="about.p1"
                className="text-base leading-relaxed text-zinc-300"
              >
                I&apos;m {PROFILE.name}, a software developer focused on writing dependable code
                across every layer of the stack. My foundation spans low-level C and C++
                programming alongside object-oriented architecture in Java and automation in
                Python.
              </p>
              <p
                data-build="type"
                data-build-label="about.p2"
                className="text-base leading-relaxed text-zinc-300"
              >
                On the web, I design relational SQL schemas and backend services in PHP and Node.js,
                and ship fast, accessible interfaces using JavaScript, React, Next.js, HTML, and
                CSS.
              </p>
            </div>

            {/* Skills Grid */}
            <div className="mt-12">
              <h3
                data-build="type"
                data-build-label="about.skillsTitle"
                className="font-mono text-xs uppercase tracking-widest text-zinc-400"
              >
                Core Skills Grid
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {STACK_TOOLS.map((skill, idx) => (
                  <div
                    key={skill.name}
                    data-build="pop"
                    data-build-label={`about.skill.${idx + 1}`}
                    className="border border-zinc-800 bg-[#111114] px-4 py-3 transition-colors hover:border-[#ff3b2f]/70"
                  >
                    <div className="font-display text-xl tracking-wide text-white">
                      {skill.name}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                      {skill.category}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Principles I work by */}
            <div className="mt-12">
              <h3
                data-build="type"
                data-build-label="about.principlesTitle"
                className="font-mono text-xs uppercase tracking-widest text-zinc-400"
              >
                4 Principles I Work By
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {PRINCIPLES.map((principle) => (
                  <div
                    key={principle.number}
                    data-build="pop"
                    data-build-label={`about.principle.${principle.number}`}
                    className="border border-zinc-800 bg-[#111114] p-6"
                  >
                    <div className="font-mono text-xs font-semibold text-[#ff3b2f] tabular-nums">
                      {principle.number}
                    </div>
                    <h4 className="mt-2 font-display text-2xl tracking-tight text-white">
                      {principle.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {principle.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: CONTACT */}
        <section id="contact" className="py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Email & Socials */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div>
                  <p
                    data-build="type"
                    data-build-label="contact.kicker"
                    className="font-mono text-xs uppercase tracking-widest text-[#ff3b2f]"
                  >
                    05. Contact
                  </p>
                  <h2
                    data-build="wipe"
                    data-build-label="contact.heading"
                    className="mt-2 font-display text-4xl tracking-tight text-white uppercase sm:text-6xl"
                  >
                    Let&apos;s Work Together
                  </h2>
                  <p
                    data-build="type"
                    data-build-label="contact.lead"
                    className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base"
                  >
                    Open to software engineering roles, full-stack projects, and technical
                    collaborations. Reach out directly by email.
                  </p>
                </div>

                <div
                  data-build="pop"
                  data-build-label="contact.channels"
                  className="space-y-4 border border-zinc-800 bg-[#111114] p-6"
                >
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Direct Email
                    </span>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="inline-flex items-center gap-2 font-mono text-sm text-white transition-colors hover:text-[#ff3b2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                      >
                        <Mail className="h-4 w-4 text-[#ff3b2f]" aria-hidden="true" />
                        <span>{PROFILE.email}</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex min-h-[36px] items-center gap-1.5 border border-zinc-800 bg-[#09090b] px-3 py-1 font-mono text-xs text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-600 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                      >
                        {emailCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#ff3b2f]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy email</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-4">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Location &amp; Links
                    </span>
                    <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs text-zinc-300">
                      <span>{PROFILE.city}</span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 transition-colors hover:text-[#ff3b2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <a
                        href={PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 transition-colors hover:text-[#ff3b2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Big Call-to-Action Card */}
              <div
                data-build="pop"
                data-build-label="contact.ctaCard"
                className="flex flex-col justify-between border border-zinc-800 bg-[#111114] p-6 sm:p-8 lg:col-span-7"
              >
                <div>
                  <span className="font-mono text-xs text-[#ff3b2f]">Start a conversation</span>
                  <h3 className="mt-2 font-display text-3xl tracking-tight text-white uppercase sm:text-5xl">
                    Ready to ship your next build?
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Compose a quick note below and open it directly in your mail client addressed
                    to {PROFILE.email}.
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block font-mono text-xs text-zinc-400"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      placeholder="Full-Stack Engineering Opportunity"
                      className="mt-1.5 w-full border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#ff3b2f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-xs text-zinc-400"
                    >
                      Project or role details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={contactBody}
                      onChange={(e) => setContactBody(e.target.value)}
                      placeholder="Share your stack, timeline, or how we can collaborate..."
                      className="mt-1.5 w-full border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#ff3b2f] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-[44px] items-center gap-2 bg-[#ff3b2f] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#e53328] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Email {PROFILE.email}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-zinc-800 bg-[#09090b] px-5 py-2.5 font-mono text-xs text-zinc-200 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-700 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                    >
                      {emailCopied ? 'Address copied' : 'Copy address'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* CLOSING NOTE (EN & AR) */}
        <section className="border-t border-zinc-800/80 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div
              data-build="pop"
              data-build-label="closing.quote"
              className="grid grid-cols-1 gap-6 border border-zinc-800 bg-[#111114] p-6 sm:p-8 lg:grid-cols-2 lg:gap-10"
            >
              <blockquote
                data-build="type"
                data-build-label="closing.en"
                className="text-sm leading-relaxed text-zinc-300 sm:text-base"
              >
                &ldquo;{CLOSING_QUOTE.en}&rdquo;
              </blockquote>

              <blockquote
                dir="rtl"
                lang="ar"
                data-build="type"
                data-build-label="closing.ar"
                style={{fontFamily: '"IBM Plex Sans Arabic", var(--font-sans)'}}
                className="border-t border-zinc-800 pt-5 text-right text-sm leading-loose text-zinc-200 sm:text-base lg:border-t-0 lg:border-s lg:ps-10 lg:pt-0"
              >
                {CLOSING_QUOTE.ar}
              </blockquote>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 font-mono text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-8">
          <p>
            &copy; {new Date().getFullYear()} {PROFILE.name} &middot; {PROFILE.email}
          </p>
          <div className="flex items-center gap-5">
            <a href="#hero" className="transition-colors hover:text-zinc-200">
              Top
            </a>
            <a href="#work" className="transition-colors hover:text-zinc-200">
              Work
            </a>
            <a href="#stack" className="transition-colors hover:text-zinc-200">
              Stack
            </a>
            <a href="#about" className="transition-colors hover:text-zinc-200">
              About
            </a>
          </div>
        </div>
      </footer>

      <ControlsDock
        agentsEnabled={agentsEnabled}
        paused={paused}
        tourActive={tourActive}
        onTogglePause={handleTogglePause}
        onToggleAgents={handleToggleAgents}
        onStartTour={handleStartTour}
        onStopTour={handleStopTour}
      />

      <ProjectModal
        project={modalProject}
        initialTab={modalTab}
        onClose={() => setModalProject(null)}
      />
    </div>
  );
}
