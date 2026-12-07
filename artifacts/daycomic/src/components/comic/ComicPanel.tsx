import { useEffect, useMemo, useRef, useState } from 'react';
import type { Member, Panel } from '@workspace/api-client-react';
import { Check, MessageCircle, Undo2, Zap, X } from 'lucide-react';
import { Scene } from './Scene';
import { Stamp } from './Stamp';
import { CATEGORY } from '@/lib/comic';

const CONFETTI_COLORS = ['#f0563a', '#ffd449', '#9fd3f0', '#a8e6c3', '#cdb8f2', '#f9b8d0'];

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
        const d = 70 + Math.random() * 70;
        return {
          dx: `${Math.cos(a) * d}px`,
          dy: `${Math.sin(a) * d - 30}px`,
          rot: `${Math.random() * 720 - 360}deg`,
          bg: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          delay: `${Math.random() * 0.12}s`,
        };
      }),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-visible">
      {bits.map((b, i) => (
        <span
          key={i}
          className="confetti-bit"
          style={{ background: b.bg, animationDelay: b.delay, ['--dx' as string]: b.dx, ['--dy' as string]: b.dy, ['--rot' as string]: b.rot }}
        />
      ))}
    </div>
  );
}

export function ComicPanel({
  panel,
  member,
  isOwner,
  index,
  onOpen,
  onStatus,
  busy,
  compact = false,
}: {
  panel: Panel;
  member: Member;
  isOwner: boolean;
  index: number;
  onOpen?: () => void;
  onStatus?: (status: 'planned' | 'completed' | 'excuse_fail', excuse?: string) => Promise<void> | void;
  busy?: boolean;
  compact?: boolean;
}) {
  const meta = CATEGORY[panel.category];
  const [twisting, setTwisting] = useState(false);
  const [excuse, setExcuse] = useState('');
  const [burstKey, setBurstKey] = useState(0);
  const prev = useRef(panel.status);
  useEffect(() => {
    if (prev.current !== panel.status && panel.status === 'completed') setBurstKey((k) => k + 1);
    prev.current = panel.status;
  }, [panel.status]);

  const stampCounts = useMemo(() => {
    const m = new Map<string, number>();
    panel.reactions.forEach((r) => m.set(r.stamp, (m.get(r.stamp) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [panel.reactions]);

  const planned = panel.status === 'planned';
  const done = panel.status === 'completed';
  const failed = panel.status === 'excuse_fail';
  const rot = ((index * 37) % 5) - 2;

  const submitTwist = async () => {
    if (!excuse.trim()) return;
    await onStatus?.('excuse_fail', excuse.trim());
    setTwisting(false);
    setExcuse('');
  };

  return (
    <div
      className={`relative shrink-0 snap-start ${compact ? 'w-[230px]' : 'w-[78vw] max-w-[290px] sm:w-[270px]'} pop-up`}
      style={{ animationDelay: `${index * 60}ms` }}
      data-testid={`card-panel-${panel.id}`}
    >
      <div
        role={onOpen ? 'button' : undefined}
        tabIndex={onOpen ? 0 : undefined}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (onOpen && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onOpen();
          }
        }}
        className={`group relative block overflow-hidden rounded-[6px] bg-[var(--paper)] text-left transition-transform duration-200 ${
          planned ? 'sketch-border' : 'ink-box ink-shadow'
        } ${done ? 'ink-in' : ''} ${onOpen ? 'cursor-pointer hover:-translate-y-1 hover:rotate-0' : ''}`}
        style={{ transform: `rotate(${planned ? 0 : rot * 0.3}deg)` }}
        key={panel.status}
      >
        {/* caption box */}
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-[var(--ink)] px-2.5 py-1.5" style={{ background: planned ? 'var(--paper)' : meta.fill, borderBottomStyle: planned ? 'dashed' : 'solid' }}>
          <span className="font-comic text-[15px] leading-none" data-testid={`text-panel-time-${panel.id}`}>
            {panel.time || 'Anytime'}
          </span>
          <span
            className="rounded-full border-2 border-[var(--ink)] px-2 py-[1px] font-round text-[10px] font-semibold uppercase tracking-wide"
            style={{ background: failed ? '#e6e1ea' : done ? '#ffd449' : 'var(--paper)' }}
            data-testid={`status-panel-${panel.id}`}
          >
            {failed ? 'Plot twist' : done ? 'Inked!' : 'Penciled in'}
          </span>
        </div>

        <div className={`relative aspect-[4/3] ${planned ? 'opacity-[.88] saturate-[.7]' : ''}`}>
          <Scene avatar={member.avatar} category={panel.category} status={panel.status} className="h-full w-full" />
          {failed && (
            <div className="absolute left-2 right-[34%] top-2 z-10">
              <div className="relative rounded-[18px] border-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-2.5 py-1.5 font-round text-[12.5px] font-semibold leading-tight ink-shadow-sm" data-testid={`text-excuse-${panel.id}`}>
                "{panel.excuse || 'It just did not happen.'}"
                <svg className="absolute -bottom-[14px] right-6" width="22" height="16" viewBox="0 0 22 16" aria-hidden>
                  <path d="M2 0 L20 16 L14 0" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M3 -1 L14 -1" stroke="var(--paper)" strokeWidth="4" />
                </svg>
              </div>
            </div>
          )}
          {done && (
            <div className="absolute bottom-1.5 left-1.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border-[2.5px] border-[var(--ink)] bg-[#a8e6c3]" title="Done">
              <Check className="h-4 w-4" strokeWidth={3.5} />
            </div>
          )}
          {/* mini stamps */}
          <div className="absolute right-0.5 top-0.5 z-20 flex flex-col items-end">
            {stampCounts.slice(0, 3).map(([s, n], i) => (
              <div key={s} className="stamp-in relative -mb-3" style={{ ['--r' as string]: `${(i % 2 ? 10 : -10)}deg`, animationDelay: `${i * 80}ms` }}>
                <Stamp id={s} size={46} rotate={0} />
                {n > 1 && (
                  <span className="absolute -right-0.5 bottom-1 rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] px-1 font-comic text-[11px] leading-[14px]">x{n}</span>
                )}
              </div>
            ))}
          </div>
          {done && burstKey > 0 && <Confetti key={burstKey} />}
        </div>

        <div className="flex items-start justify-between gap-2 border-t-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-2.5 py-2" style={{ borderTopStyle: planned ? 'dashed' : 'solid' }}>
          <div className="min-w-0">
            <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug" data-testid={`text-panel-text-${panel.id}`}>
              {panel.text}
            </p>
            <p className="mt-0.5 font-round text-[10.5px] font-medium uppercase tracking-wider" style={{ color: meta.deep }}>
              {failed ? 'Character development' : meta.label}
            </p>
          </div>
          {panel.comments.length > 0 && (
            <span className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[var(--ink)] bg-[#fff0b8] px-1.5 py-0.5 font-round text-[11px] font-semibold" data-testid={`text-comment-count-${panel.id}`}>
              <MessageCircle className="h-3 w-3" strokeWidth={2.6} />
              {panel.comments.length}
            </span>
          )}
        </div>
        {panel.comments.length > 0 && !compact && (
          <div className="border-t-2 border-dashed border-[var(--ink)]/30 bg-[var(--paper)] px-2.5 pb-2 pt-1.5">
            <p className="line-clamp-1 font-round text-[12px] italic text-[hsl(var(--muted-foreground))]">"{panel.comments[panel.comments.length - 1].text}"</p>
          </div>
        )}
      </div>

      {isOwner && onStatus && (
        <div className="mt-2.5 min-h-[38px]">
          {twisting ? (
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                submitTwist();
              }}
            >
              <input
                autoFocus
                value={excuse}
                maxLength={200}
                onChange={(e) => setExcuse(e.target.value)}
                placeholder="Snoozed 4 times..."
                className="h-9 min-w-0 flex-1 rounded-md border-[2.5px] border-[var(--ink)] bg-white/70 px-2 text-[13px] font-medium outline-none focus:bg-white"
                data-testid={`input-excuse-${panel.id}`}
              />
              <button type="submit" disabled={busy || !excuse.trim()} className="press h-9 rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] px-2.5 font-comic text-[15px] text-[var(--paper)] ink-shadow-sm disabled:opacity-50" data-testid={`button-submit-excuse-${panel.id}`}>
                Twist
              </button>
              <button type="button" onClick={() => setTwisting(false)} className="flex h-9 w-9 items-center justify-center rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--paper)]" aria-label="Cancel" data-testid={`button-cancel-excuse-${panel.id}`}>
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : planned ? (
            <div className="flex gap-2">
              <button disabled={busy} onClick={() => onStatus('completed')} className="press flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border-[2.5px] border-[var(--ink)] bg-[#a8e6c3] font-comic text-[16px] ink-shadow-sm disabled:opacity-50" data-testid={`button-done-${panel.id}`}>
                <Check className="h-4 w-4" strokeWidth={3} /> Done
              </button>
              <button disabled={busy} onClick={() => setTwisting(true)} className="press flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449] font-comic text-[16px] ink-shadow-sm disabled:opacity-50" data-testid={`button-twist-${panel.id}`}>
                <Zap className="h-4 w-4" strokeWidth={2.6} /> Plot Twist
              </button>
            </div>
          ) : (
            <button disabled={busy} onClick={() => onStatus('planned')} className="flex items-center gap-1.5 px-1 font-round text-[12px] font-semibold text-[hsl(var(--muted-foreground))] underline-offset-4 hover:text-[var(--ink)] hover:underline disabled:opacity-50" data-testid={`button-undo-${panel.id}`}>
              <Undo2 className="h-3.5 w-3.5" /> Back to the pencil sketch
            </button>
          )}
        </div>
      )}
    </div>
  );
}
