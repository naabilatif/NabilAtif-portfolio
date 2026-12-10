import {Bot, Film, Pause, Play, Square} from 'lucide-react';

interface ControlsDockProps {
  agentsEnabled: boolean;
  paused: boolean;
  tourActive: boolean;
  onTogglePause: () => void;
  onToggleAgents: () => void;
  onStartTour: () => void;
  onStopTour: () => void;
}

export function ControlsDock({
  agentsEnabled,
  paused,
  tourActive,
  onTogglePause,
  onToggleAgents,
  onStartTour,
  onStopTour,
}: ControlsDockProps) {
  return (
    <div
      role="region"
      aria-label="Portfolio animation controls"
      className="fixed bottom-4 left-1/2 z-[65] -translate-x-1/2"
    >
      <div className="flex items-center gap-1.5 border border-zinc-800 bg-[#111114] p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
        {/* Pause / Resume */}
        <button
          type="button"
          onClick={onTogglePause}
          disabled={!agentsEnabled}
          title="Pause or resume build cursors (P)"
          className="inline-flex min-h-[40px] items-center gap-2 border border-transparent px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors whitespace-nowrap shrink-0 hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-transparent disabled:hover:bg-transparent"
        >
          {paused ? (
            <Play className="h-3.5 w-3.5 text-[#ff3b2f]" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
          )}
          <span>{paused ? 'Resume' : 'Pause'}</span>
          <kbd className="hidden sm:inline-block border border-zinc-700 bg-zinc-900 px-1 py-0.5 text-[10px] leading-none text-zinc-400">
            P
          </kbd>
        </button>

        <span className="h-5 w-px bg-zinc-800" aria-hidden="true" />

        {/* Agents On / Off */}
        <button
          type="button"
          onClick={onToggleAgents}
          aria-pressed={agentsEnabled}
          title="Toggle build agents on or off (A)"
          className="inline-flex min-h-[40px] items-center gap-2 border border-transparent px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors whitespace-nowrap shrink-0 hover:border-zinc-700 hover:bg-zinc-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
        >
          <Bot
            className={`h-3.5 w-3.5 ${agentsEnabled ? 'text-[#ff3b2f]' : 'text-zinc-500'}`}
            aria-hidden="true"
          />
          <span>
            Agents:{' '}
            <strong className={agentsEnabled ? 'text-white' : 'text-zinc-500'}>
              {agentsEnabled ? 'On' : 'Off'}
            </strong>
          </span>
          <kbd className="hidden sm:inline-block border border-zinc-700 bg-zinc-900 px-1 py-0.5 text-[10px] leading-none text-zinc-400">
            A
          </kbd>
        </button>

        <span className="h-5 w-px bg-zinc-800" aria-hidden="true" />

        {/* Tour */}
        {tourActive ? (
          <button
            type="button"
            onClick={onStopTour}
            title="Stop auto-scroll tour (Esc)"
            className="inline-flex min-h-[40px] items-center gap-2 border border-[#ff3b2f]/60 bg-[#ff3b2f] px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 hover:bg-[#e53328] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            <span>Stop Tour</span>
            <kbd className="hidden sm:inline-block border border-white/30 bg-black/20 px-1 py-0.5 text-[10px] leading-none text-white">
              Esc
            </kbd>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartTour}
            title="Reload and run smooth recording tour (T)"
            className="group inline-flex min-h-[40px] items-center gap-2 border border-[#ff3b2f]/50 bg-[#ff3b2f]/15 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 hover:bg-[#ff3b2f] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3b2f]"
          >
            <Film
              className="h-3.5 w-3.5 text-[#ff3b2f] transition-colors group-hover:text-white"
              aria-hidden="true"
            />
            <span>Tour</span>
            <kbd className="hidden sm:inline-block border border-zinc-700 bg-zinc-900 px-1 py-0.5 text-[10px] leading-none text-zinc-300">
              T
            </kbd>
          </button>
        )}
      </div>
    </div>
  );
}
