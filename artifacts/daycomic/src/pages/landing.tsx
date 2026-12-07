import { useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { useGetDemo, type Avatar, type PanelCategory } from '@workspace/api-client-react';
import { ArrowRight, Gift, Play, Users } from 'lucide-react';
import { ComicPanel } from '@/components/comic/ComicPanel';
import { CrewDialog } from '@/components/comic/CrewDialog';
import { Scene } from '@/components/comic/Scene';
import { Stamp } from '@/components/comic/Stamp';
import { CATEGORY, STAMPS, errMessage, loadSession, saveSession, sortPanels } from '@/lib/comic';
import { useToast } from '@/hooks/use-toast';

const SHOWCASE: Avatar = { skinTone: '#e0a777', hairStyle: 'curly', hairColor: '#5a3a22', accessory: 'glasses', outfitColor: '#5fb2e0' };
const CATS = Object.keys(CATEGORY) as PanelCategory[];
const EXAMPLES: Record<PanelCategory, string> = {
  workout: '7:30 AM - Leg day',
  cooking: 'Cooking pancakes',
  eating: 'Coffee with Mo',
  work: 'Deep work coding',
  commute: 'Stuck in traffic',
  party: 'Friday karaoke',
  chores: 'Laundry mountain',
  creative: 'Paint the fox',
  sleep: 'Power nap',
  pet: 'Walk Biscuit',
  default: 'Return the library book',
};

export default function Landing() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const demo = useGetDemo();
  const [dialog, setDialog] = useState<null | 'create' | 'join'>(null);
  const [launching, setLaunching] = useState(false);
  const session = loadSession();

  const previewPanels = useMemo(() => {
    if (!demo.data) return [];
    const ps = sortPanels(demo.data.panels);
    const pick = [
      ps.find((p) => p.status === 'completed' && p.reactions.length > 0),
      ps.find((p) => p.status === 'excuse_fail'),
      ps.find((p) => p.status === 'planned'),
      ...ps,
    ].filter(Boolean);
    return [...new Map(pick.map((p) => [p!.id, p!])).values()].slice(0, 5);
  }, [demo.data]);

  const launchDemo = async () => {
    setLaunching(true);
    try {
      const crew = demo.data ?? (await demo.refetch()).data;
      if (!crew) throw new Error('The demo crew is still asleep. Try again in a sec.');
      const sarah = crew.members.find((m) => m.name.toLowerCase() === 'sarah') ?? crew.members[0];
      saveSession({ code: crew.code, memberId: sarah.id });
      navigate(`/crew/${crew.code}`);
    } catch (e) {
      toast({ title: 'Demo did not load', description: errMessage(e), variant: 'destructive' });
      setLaunching(false);
    }
  };

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="min-h-[100dvh] overflow-x-hidden">
      {/* masthead strip */}
      <div className="border-b-[2.5px] border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 font-round text-[11px] font-semibold uppercase tracking-[.18em]">
          <span>{today}</span>
          <span className="hidden sm:inline">Sunday Funnies Edition / Vol. 1</span>
          <span>Price: one inside joke</span>
        </div>
      </div>

      <header className="mx-auto max-w-6xl px-4 pt-6">
        <div className="flex items-center justify-between border-b-[2.5px] border-[var(--ink)] pb-3">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-comic text-[26px] leading-none">DayComic</span>
          </div>
          {session && (
            <button onClick={() => navigate(`/crew/${session.code}`)} className="press flex items-center gap-1.5 rounded-md border-[2.5px] border-[var(--ink)] bg-[#9fd3f0] px-3 py-1.5 font-comic text-[16px] ink-shadow-sm" data-testid="button-resume">
              Back to {session.code} <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-12 pt-10 lg:grid-cols-[1.15fr_1fr] lg:pt-14">
        <div className="pop-up">
          <div className="mb-5 inline-flex -rotate-2 items-center gap-2 rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] px-3.5 py-1 font-comic text-[17px] tracking-wider text-[var(--paper)] ink-shadow-sm" data-testid="badge-gift">
            <Gift className="h-4 w-4" strokeWidth={2.5} /> Made as a gift, for my favorite people
          </div>
          <h1 className="font-comic text-[clamp(3.2rem,9vw,6.6rem)] leading-[.88] tracking-wide">
            Your ordinary
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">Tuesday,</span>
              <span className="absolute inset-x-[-6px] bottom-[6%] z-0 h-[38%] -rotate-1 bg-[#ffd449]" />
            </span>
            <br />
            drawn like it
            <br />
            <span className="text-[var(--tomato)] [text-shadow:3px_3px_0_#1e1e1e]">matters.</span>
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed">
            Type your plans in plain words. DayComic draws you doing them, your crew stamps <b>POW!</b> on the good bits, and every excuse gets its own speech bubble. Two to four friends, one shared strip, every day.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={launchDemo} disabled={launching} className="press group flex items-center justify-center gap-2 rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449] px-5 py-3 font-comic text-[22px] tracking-wider ink-shadow disabled:opacity-60" data-testid="button-launch-demo">
              <Play className="h-5 w-5 fill-[var(--ink)] transition-transform group-hover:scale-125" />
              {launching ? 'Opening the paper...' : 'Launch Demo Crew'}
              <span className="font-round text-[12px] font-semibold normal-case tracking-normal opacity-70">(Instant Preview)</span>
            </button>
            <button onClick={() => setDialog('create')} className="press flex items-center justify-center gap-2 rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-5 py-3 font-comic text-[22px] tracking-wider ink-shadow" data-testid="button-create-join">
              <Users className="h-5 w-5" /> Create or Join a Crew
            </button>
          </div>
          <button onClick={() => setDialog('join')} className="mt-3 font-round text-[13px] font-semibold underline decoration-2 underline-offset-4 hover:text-[var(--tomato)]" data-testid="link-have-code">
            Got a 4-letter code from a friend?
          </button>
        </div>

        {/* hero art: big panel */}
        <div className="relative mx-auto w-full max-w-[460px] lg:mt-6">
          <div className="halftone-lg absolute -inset-4 -z-10 rotate-2 rounded-md bg-[#f9b8d0] ink-box" />
          <div className="ink-box ink-shadow overflow-hidden rounded-md bg-[var(--paper)]">
            <div className="flex items-center justify-between border-b-[2.5px] border-[var(--ink)] bg-[#cdb8f2] px-3 py-1.5">
              <span className="font-comic text-[18px]">8:00 PM</span>
              <span className="font-round text-[11px] font-bold uppercase tracking-wider">Friday karaoke party</span>
            </div>
            <Scene avatar={SHOWCASE} category="party" status="completed" className="block aspect-[4/3] w-full" />
          </div>
          <div className="float-y absolute -left-6 -top-8" style={{ ['--r' as string]: '-12deg' }}>
            <Stamp id="HYPE" size={96} rotate={0} />
          </div>
          <div className="float-y absolute -bottom-8 -right-4" style={{ ['--r' as string]: '10deg', animationDelay: '-2s' }}>
            <Stamp id="ICONIC" size={104} rotate={0} />
          </div>
        </div>
      </section>

      {/* live demo strip */}
      <section className="border-y-[2.5px] border-[var(--ink)] bg-[#9fd3f0]">
        <div className="halftone">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-round text-[12px] font-bold uppercase tracking-[.2em]">Printed live from room COZY</p>
                <h2 className="font-comic text-[clamp(2rem,5vw,3.2rem)] leading-none">Today in The Cozy Crew</h2>
              </div>
              {demo.data && (
                <p className="font-round text-[14px] font-semibold" data-testid="text-demo-summary">
                  {demo.data.summary.completed} inked / {demo.data.summary.twists} plot twists / {demo.data.summary.comments} puns
                </p>
              )}
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-4 pt-2">
              {demo.isLoading &&
                Array.from({ length: 4 }).map((_, i) => <PanelSkeleton key={i} />)}
              {demo.isError && (
                <div className="ink-box rounded-md bg-[var(--paper)] p-5">
                  <p className="font-comic text-[22px]">The presses jammed.</p>
                  <p className="text-[14px]">Could not fetch the demo strip.</p>
                  <button onClick={() => demo.refetch()} className="press mt-3 rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449] px-3 py-1 font-comic ink-shadow-sm" data-testid="button-retry-demo">
                    Try again
                  </button>
                </div>
              )}
              {demo.data &&
                previewPanels.map((p, i) => {
                  const m = demo.data!.members.find((x) => x.id === p.memberId);
                  if (!m) return null;
                  return (
                    <div key={p.id} className="shrink-0">
                      <p className="mb-1.5 font-comic text-[17px]">{m.name}</p>
                      <ComicPanel panel={p} member={m} isOwner={false} index={i} compact onOpen={launchDemo} />
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </section>

      {/* how it works: irregular comic grid */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 font-comic text-[clamp(2rem,5vw,3.4rem)] leading-none">How a day becomes a strip</h2>
        <div className="grid gap-4 md:grid-cols-6 md:grid-rows-[auto_auto]">
          <div className="ink-box ink-shadow rounded-md bg-[#fff0b8] p-5 md:col-span-4">
            <p className="font-comic text-[44px] leading-none text-[var(--tomato)]">1.</p>
            <p className="mt-1 font-comic text-[26px]">Write it like a text</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['7:30 AM - Leg day workout', 'Cooking pancakes', 'Deep work coding', 'Stuck in traffic', 'Friday karaoke party'].map((t) => (
                <span key={t} className="rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1 font-round text-[13px] font-medium">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="ink-box ink-shadow rounded-md bg-[#a8e6c3] p-5 md:col-span-2 md:row-span-2">
            <p className="font-comic text-[44px] leading-none">3.</p>
            <p className="mt-1 font-comic text-[26px]">Your crew weighs in</p>
            <div className="mt-4 grid grid-cols-3 gap-1">
              {STAMPS.map((s, i) => (
                <Stamp key={s.id} id={s.id} size={70} rotate={i % 2 ? 8 : -8} />
              ))}
            </div>
            <p className="mt-3 rounded-[16px] border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-2 text-[14px] italic">"Don't go bacon my heart!"</p>
          </div>
          <div className="ink-box ink-shadow rounded-md bg-[var(--paper)] p-5 md:col-span-2">
            <p className="font-comic text-[44px] leading-none text-[#2f7fb8]">2.</p>
            <p className="mt-1 font-comic text-[24px]">Tick it off, or twist it</p>
            <p className="mt-1 text-[14px]">Done panels ink in with confetti. Plot twists get the facepalm and a speech bubble with your exact excuse.</p>
          </div>
          <div className="ink-box ink-shadow overflow-hidden rounded-md md:col-span-2">
            <div className="relative">
              <Scene avatar={SHOWCASE} category="workout" status="excuse_fail" className="block aspect-[4/3] w-full" />
              <div className="absolute left-2 right-[34%] top-2 rounded-[16px] border-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-2.5 py-1 font-round text-[13px] font-semibold">"Snoozed 4 times"</div>
            </div>
          </div>
        </div>
      </section>

      {/* pose gallery */}
      <section className="border-t-[2.5px] border-[var(--ink)] bg-[var(--newsprint)]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-comic text-[clamp(2rem,5vw,3.2rem)] leading-none">Twelve moods, one you</h2>
            <p className="max-w-sm text-[14px]">Keywords pick the scene. Your skin, hair, glasses and outfit come along for every one.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CATS.map((c, i) => (
              <figure key={c} className="ink-box overflow-hidden rounded-md bg-[var(--paper)] transition-transform hover:-translate-y-1 hover:rotate-[-1deg]" style={{ boxShadow: '3px 3px 0 #1e1e1e' }}>
                <Scene avatar={SHOWCASE} category={c} status={i % 3 === 0 ? 'completed' : 'planned'} className="block aspect-[4/3] w-full" />
                <figcaption className="border-t-[2.5px] border-[var(--ink)] px-2 py-1.5">
                  <p className="font-comic text-[15px] leading-none">{CATEGORY[c].label}</p>
                  <p className="truncate font-round text-[11px] opacity-70">"{EXAMPLES[c]}"</p>
                </figcaption>
              </figure>
            ))}
            <figure className="ink-box overflow-hidden rounded-md bg-[var(--paper)]" style={{ boxShadow: '3px 3px 0 #1e1e1e' }}>
              <Scene avatar={SHOWCASE} category="default" status="excuse_fail" className="block aspect-[4/3] w-full" />
              <figcaption className="border-t-[2.5px] border-[var(--ink)] px-2 py-1.5">
                <p className="font-comic text-[15px] leading-none">Plot Twist</p>
                <p className="truncate font-round text-[11px] opacity-70">"Meeting ran long"</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* closing */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="font-comic text-[clamp(2.2rem,6vw,4rem)] leading-[.95]">
          Same time tomorrow?
          <br />
          <span className="text-[var(--tomato)]">The strip resets at sunrise.</span>
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={launchDemo} className="press rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449] px-5 py-2.5 font-comic text-[20px] ink-shadow" data-testid="button-launch-demo-footer">
            Peek at the demo
          </button>
          <button onClick={() => setDialog('create')} className="press rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] px-5 py-2.5 font-comic text-[20px] text-[var(--paper)] ink-shadow" data-testid="button-create-footer">
            Start our strip
          </button>
        </div>
      </section>
      <footer className="border-t-[2.5px] border-[var(--ink)] py-5 text-center font-round text-[12px] font-semibold uppercase tracking-[.2em]">
        DayComic / drawn for the group chat, with love
      </footer>

      <CrewDialog
        open={dialog !== null}
        onOpenChange={(o) => !o && setDialog(null)}
        initialMode={dialog ?? 'create'}
        onDone={(code, memberId) => {
          saveSession({ code, memberId });
          setDialog(null);
          navigate(`/crew/${code}`);
        }}
      />
    </div>
  );
}

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect x="2" y="4" width="36" height="32" rx="4" fill="#ffd449" stroke="#1e1e1e" strokeWidth="2.5" />
      <path d="M20 4 L20 36 M2 20 L20 20" stroke="#1e1e1e" strokeWidth="2.5" />
      <circle cx="11" cy="12" r="3" fill="#f0563a" stroke="#1e1e1e" strokeWidth="1.5" />
      <path d="M24 13 H34 M24 18 H31" stroke="#1e1e1e" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 28 L28 24 L31 28 L34 25" stroke="#1e1e1e" strokeWidth="2" fill="none" />
      <path d="M7 30 Q11 25 15 30" stroke="#1e1e1e" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function PanelSkeleton() {
  return (
    <div className="w-[230px] shrink-0">
      <div className="mb-1.5 h-4 w-16 rounded bg-[var(--ink)]/15 skeleton-ink" />
      <div className="sketch-border overflow-hidden rounded-md bg-[var(--paper)]">
        <div className="h-7 border-b-2 border-dashed border-[var(--ink)]" />
        <div className="halftone skeleton-ink aspect-[4/3]" />
        <div className="space-y-1.5 p-2.5">
          <div className="h-3 w-3/4 rounded bg-[var(--ink)]/15" />
          <div className="h-2.5 w-1/3 rounded bg-[var(--ink)]/10" />
        </div>
      </div>
    </div>
  );
}
