import { useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { Member, Panel } from '@workspace/api-client-react';
import { Dices, Send, X } from 'lucide-react';
import { Scene, AvatarBadge } from './Scene';
import { Stamp } from './Stamp';
import { CATEGORY, STAMPS, errMessage, type StampId } from '@/lib/comic';
import { randomPun } from '@/lib/puns';
import { useToast } from '@/hooks/use-toast';

export function PanelDialog({
  panel,
  members,
  meId,
  open,
  onOpenChange,
  onReact,
  onComment,
  commentBusy,
}: {
  panel: Panel | null;
  members: Member[];
  meId: string | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onReact: (panelId: string, stamp: StampId) => Promise<unknown>;
  onComment: (panelId: string, text: string) => Promise<unknown>;
  commentBusy: boolean;
}) {
  const { toast } = useToast();
  const [text, setText] = useState('');
  const [punSpin, setPunSpin] = useState(0);
  const [lastStamp, setLastStamp] = useState<string | null>(null);
  const owner = members.find((m) => m.id === panel?.memberId);
  const byId = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const counts = useMemo(() => {
    const m = new Map<string, { n: number; mine: boolean; who: string[] }>();
    panel?.reactions.forEach((r) => {
      const c = m.get(r.stamp) ?? { n: 0, mine: false, who: [] };
      c.n++;
      if (r.memberId === meId) c.mine = true;
      c.who.push(byId.get(r.memberId)?.name ?? 'Someone');
      m.set(r.stamp, c);
    });
    return m;
  }, [panel?.reactions, meId, byId]);

  if (!panel || !owner) return null;
  const meta = CATEGORY[panel.category];

  const stamp = async (s: StampId) => {
    if (!meId) {
      toast({ title: 'Pick who you are first', description: 'Use Switch Member in the top bar.' });
      return;
    }
    setLastStamp(s);
    try {
      await onReact(panel.id, s);
    } catch (e) {
      toast({ title: 'Stamp smudged', description: errMessage(e), variant: 'destructive' });
    }
  };

  const post = async () => {
    if (!meId || !text.trim()) return;
    try {
      await onComment(panel.id, text.trim());
      setText('');
    } catch (e) {
      toast({ title: 'Comment did not land', description: errMessage(e), variant: 'destructive' });
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#1e1e1e]/45 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-[14px] border-[2.5px] border-[var(--ink)] bg-[var(--paper)] outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(880px,94vw)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[10px] sm:shadow-[8px_8px_0_#1e1e1e] sm:data-[state=open]:zoom-in-95 sm:data-[state=open]:slide-in-from-bottom-0"
          data-testid="dialog-panel"
        >
          <div className="grid sm:grid-cols-[1.05fr_1fr]">
            <div className="relative border-b-[2.5px] border-[var(--ink)] sm:border-b-0 sm:border-r-[2.5px]" style={{ background: meta.fill }}>
              <div className="flex items-center gap-2 border-b-[2.5px] border-[var(--ink)] px-4 py-2.5">
                <AvatarBadge avatar={owner.avatar} size={34} />
                <div className="min-w-0">
                  <Dialog.Title className="font-comic text-[22px] leading-none">{owner.name}'s {panel.time || 'moment'}</Dialog.Title>
                  <Dialog.Description className="font-round text-[11px] font-semibold uppercase tracking-wider" style={{ color: meta.deep }}>
                    {panel.status === 'excuse_fail' ? 'Plot twist' : panel.status === 'completed' ? 'Inked & done' : 'Penciled in'} / {meta.label}
                  </Dialog.Description>
                </div>
              </div>
              <div className="relative aspect-[4/3]">
                <Scene avatar={owner.avatar} category={panel.category} status={panel.status} className="h-full w-full" />
                {panel.status === 'excuse_fail' && (
                  <div className="absolute left-3 right-[35%] top-3 rounded-[20px] border-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2 font-round text-[15px] font-semibold leading-tight ink-shadow-sm">
                    "{panel.excuse}"
                  </div>
                )}
                {lastStamp && (
                  <div key={`${lastStamp}-${panel.reactions.length}`} className="stamp-in pointer-events-none absolute bottom-3 right-3" style={{ ['--r' as string]: '-12deg' }}>
                    <Stamp id={lastStamp} size={96} rotate={0} />
                  </div>
                )}
              </div>
              <p className="border-t-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-4 py-3 text-[15px] font-semibold">{panel.text}</p>
            </div>

            <div className="flex flex-col">
              <div className="border-b-[2.5px] border-dashed border-[var(--ink)] px-4 pb-4 pt-3">
                <p className="mb-2 font-comic text-[18px] tracking-wider">Slap a stamp on it</p>
                <div className="grid grid-cols-3 gap-2">
                  {STAMPS.map((s, i) => {
                    const c = counts.get(s.id);
                    return (
                      <button
                        key={s.id}
                        onClick={() => stamp(s.id)}
                        title={c?.who.join(', ')}
                        className={`group relative flex flex-col items-center rounded-md border-[2.5px] border-[var(--ink)] py-1 transition-transform active:scale-90 ${c?.mine ? 'bg-[#fff0b8] ink-shadow-sm' : 'bg-white/50 hover:bg-white'}`}
                        data-testid={`button-stamp-${s.id.replace('!', '')}`}
                      >
                        <span className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110">
                          <Stamp id={s.id} size={54} rotate={i % 2 ? 6 : -6} />
                        </span>
                        <span className="font-round text-[11px] font-bold" data-testid={`text-stamp-count-${s.id.replace('!', '')}`}>
                          {c?.n ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex min-h-[200px] flex-1 flex-col px-4 py-3">
                <p className="mb-2 font-comic text-[18px] tracking-wider">Banter</p>
                <div className="flex-1 space-y-2 overflow-y-auto pr-1 sm:max-h-[240px]">
                  {panel.comments.length === 0 ? (
                    <div className="flex items-center gap-3 rounded-md border-2 border-dashed border-[var(--ink)]/40 p-3">
                      <svg width="38" height="30" viewBox="0 0 38 30" aria-hidden>
                        <path d="M3 3 H35 V21 H14 L7 28 V21 H3 Z" fill="#fff0b8" stroke="#1e1e1e" strokeWidth="2.5" strokeLinejoin="round" />
                        <circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /><circle cx="26" cy="12" r="2" />
                      </svg>
                      <p className="font-round text-[13px] text-[hsl(var(--muted-foreground))]">Dead air. Be the first to drop a pun.</p>
                    </div>
                  ) : (
                    panel.comments.map((c) => {
                      const a = byId.get(c.memberId);
                      const mine = c.memberId === meId;
                      return (
                        <div key={c.id} className={`flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`} data-testid={`comment-${c.id}`}>
                          {a && <AvatarBadge avatar={a.avatar} size={30} className="shrink-0" />}
                          <div className={`max-w-[80%] rounded-[14px] border-2 border-[var(--ink)] px-3 py-1.5 ${mine ? 'bg-[#9fd3f0]' : 'bg-white/70'}`}>
                            <p className="font-round text-[10.5px] font-bold uppercase tracking-wider opacity-70">{a?.name ?? 'Someone'}</p>
                            <p className="text-[13.5px] leading-snug">{c.text}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <form
                  className="mt-3 flex items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    post();
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setText((t) => randomPun(panel.category, panel.status === 'excuse_fail', t));
                      setPunSpin((n) => n + 1);
                    }}
                    className="press flex h-10 shrink-0 items-center gap-1 rounded-md border-[2.5px] border-[var(--ink)] bg-[#cdb8f2] px-2 font-comic text-[14px] ink-shadow-sm"
                    data-testid="button-auto-pun"
                  >
                    <Dices className="h-4 w-4 transition-transform duration-500" style={{ transform: `rotate(${punSpin * 200}deg)` }} />
                    Auto-Pun
                  </button>
                  <input
                    value={text}
                    maxLength={300}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={meId ? 'Say something punny...' : 'Pick a member to comment'}
                    disabled={!meId}
                    className="h-10 min-w-0 flex-1 rounded-md border-[2.5px] border-[var(--ink)] bg-white/70 px-2.5 text-[13.5px] outline-none focus:bg-white disabled:opacity-60"
                    data-testid="input-comment"
                  />
                  <button type="submit" disabled={!meId || !text.trim() || commentBusy} className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] text-[var(--paper)] ink-shadow-sm disabled:opacity-50" aria-label="Post comment" data-testid="button-post-comment">
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
          <Dialog.Close className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--paper)] transition-transform hover:rotate-90" aria-label="Close" data-testid="button-close-panel">
            <X className="h-4 w-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
