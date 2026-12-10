import {useEffect, useState} from 'react';
import {X, Copy, Check, Code2, Terminal} from 'lucide-react';
import type {ProjectItem} from '../data/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  initialTab: 'code' | 'live';
  onClose: () => void;
}

export function ProjectModal({project, initialTab, onClose}: ProjectModalProps) {
  const [tab, setTab] = useState<'code' | 'live'>(initialTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setCopied(false);
  }, [project, initialTab]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(project.codeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl border border-zinc-800 bg-[#111114] text-zinc-100 shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 px-6 py-5">
          <div>
            <p className="font-mono text-xs text-[#ff3b2f]">{project.category}</p>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-2xl tracking-tight text-white sm:text-3xl"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-800 px-6 py-3">
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`inline-flex min-h-[36px] items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f] ${
              tab === 'code'
                ? 'border-[#ff3b2f] bg-[#ff3b2f]/15 text-white'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Source Sample</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('live')}
            className={`inline-flex min-h-[36px] items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f] ${
              tab === 'live'
                ? 'border-[#ff3b2f] bg-[#ff3b2f]/15 text-white'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Architecture Notes</span>
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {tab === 'code' ? (
            <div className="border border-zinc-800 bg-[#09090b]">
              <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
                <span className="font-mono text-xs text-zinc-400">
                  {project.codeTitle} · {project.codeLang}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#ff3b2f]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
                <code>{project.codeSnippet}</code>
              </pre>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-zinc-300">{project.liveNotes}</p>
              <ul className="space-y-2.5 border-t border-zinc-800 pt-4">
                {project.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-zinc-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#ff3b2f]" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
            <div className="flex flex-wrap gap-1.5">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-xs text-zinc-300"
                >
                  {t}
                </span>
              ))}
            </div>
            <a
              href="#contact"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center bg-[#ff3b2f] px-4 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 hover:bg-[#e53328] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Discuss this architecture
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
