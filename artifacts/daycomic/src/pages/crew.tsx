import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { getGetCrewQueryKey, useGetCrew, type Member, type Panel } from '@workspace/api-client-react';
import { Check, ChevronDown, Copy, Link2, LogOut, Pencil, Plus, RefreshCw, UserPlus } from 'lucide-react';
import { ComicPanel } from '@/components/comic/ComicPanel';
import { PanelDialog } from '@/components/comic/PanelDialog';
import { CrewDialog } from '@/components/comic/CrewDialog';
import { AvatarBadge } from '@/components/comic/Scene';
import { Logo, PanelSkeleton } from '@/pages/landing';
import { useCrewActions } from '@/hooks/use-crew-actions';
import { useToast } from '@/hooks/use-toast';
import { MEMBER_TINTS, clearSession, errMessage, loadSession, saveSession, sortPanels, todayISO, type StampId } from '@/lib/comic';

export default function CrewPage() {
  const params = useParams<{ code: string }>();
  const code = (params.code ?? '').toUpperCase();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const crewQ = useGetCrew(code, { query: { enabled: !!code, refetchInterval: 5000, queryKey: getGetCrewQueryKey(code) } });
  const crew = crewQ.data;
  const actions = useCrewActions(code);

  const [meId, setMeId] = useState<string | null>(() => {
    const s = loadSession();
    return s && s.code.toUpperCase() === code ? s.memberId : null;
  });
  const me = crew?.members.find((m) => m.id === meId) ?? null;
  const [joinOpen, setJoinOpen] = useState(false);
  const [openPanelId, setOpenPanelId] = useState<string | null>(null);
  const [busyPanel, setBusyPanel] = useState<string | null>(null);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [newPanelId, setNewPanelId] = useState<string | null>(null);

  useEffect(() => {
    if (!newPanelId || !crew?.panels.some(p => p.id === newPanelId)) return;
    const panel = document.querySelector<HTMLElement>(`[data-testid="card-panel-${newPanelId}"]`);
    if (!panel) return;
    panel.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'nearest',
      inline: 'center',
    });
    setNewPanelId(null);
  }, [newPanelId, crew?.panels]);

  // if stored member no longer exists in this crew, drop it
  useEffect(() => {
    if (crew && meId && !crew.members.some((m) => m.id === meId)) setMeId(null);
  }, [crew, meId]);

  const selectMember = (id: string) => {
    setMeId(id);
    saveSession({ code, memberId: id });
    const m = crew?.members.find((x) => x.id === id);
    if (m) toast({ title: `You're ${m.name} now`, description: 'Your panels get Done and Plot Twist buttons.' });
  };

  const panelsByMember = useMemo(() => {
    const map = new Map<string, Panel[]>();
    crew?.members.forEach((m) => map.set(m.id, []));
    sortPanels(crew?.panels ?? []).forEach((p) => map.get(p.memberId)?.push(p));
    return map;
  }, [crew?.members, crew?.panels]);

  const orderedMembers = useMemo(() => {
    const ms = crew?.members ?? [];
    return me ? [me, ...ms.filter((m) => m.id !== me.id)] : ms;
  }, [crew?.members, me]);

  const openPanel = crew?.panels.find((p) => p.id === openPanelId) ?? null;

  const setStatus = async (panel: Panel, status: 'planned' | 'completed' | 'excuse_fail', excuse?: string) => {
    if (!meId) return;
    setBusyPanel(panel.id);
    try {
      await actions.updatePanel.mutateAsync({ id: panel.id, data: { memberId: meId, status, excuse } });
      if (status === 'completed') toast({ title: 'Inked!', description: `"${panel.text}" is officially canon.` });
    } catch (e) {
      toast({ title: 'Could not update panel', description: errMessage(e), variant: 'destructive' });
    } finally {
      setBusyPanel(null);
    }
  };

  const copy = async (what: 'code' | 'link') => {
    const val = what === 'code' ? code : `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}/crew/${code}`;
    try {
      await navigator.clipboard.writeText(val);
      setCopied(what);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast({ title: 'Copy blocked', description: val });
    }
  };

  if (crewQ.isLoading) return <CrewSkeleton />;
  if (crewQ.isError || !crew) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center px-4">
        <div className="ink-box ink-shadow w-full max-w-md overflow-hidden rounded-md bg-[var(--paper)]">
          <div className="halftone border-b-[2.5px] border-[var(--ink)] bg-[#f9b8d0] p-6 text-center">
            <p className="font-comic text-[64px] leading-none">WHOOPS!</p>
          </div>
          <div className="p-6 text-center">
            <p className="font-comic text-[24px]">No strip printed under "{code}"</p>
            <p className="mt-1 text-[14px] text-[hsl(var(--muted-foreground))]">{errMessage(crewQ.error, 'Double-check the 4-letter code with your crew.')}</p>
            <div className="mt-5 flex justify-center gap-2">
              <button onClick={() => crewQ.refetch()} className="press flex items-center gap-1.5 rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449] px-3 py-1.5 font-comic text-[17px] ink-shadow-sm" data-testid="button-retry-crew">
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
              <Link href="/" className="press rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 font-comic text-[17px] ink-shadow-sm" data-testid="link-home">
                Back to front page
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const full = crew.members.length >= 4;
  const dateLabel = new Date(`${crew.date || todayISO()}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-[100dvh] pb-24">
      {/* top bar */}
      <header className="sticky top-0 z-30 border-b-[2.5px] border-[var(--ink)] bg-[var(--paper)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-3 py-2 sm:px-5">
          <Link href="/" className="flex items-center gap-2" data-testid="link-logo">
            <Logo size={30} />
            <span className="hidden font-comic text-[22px] sm:inline">DayComic</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center overflow-hidden rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449]">
              <button onClick={() => copy('code')} className="flex items-center gap-1.5 px-2.5 py-1 font-comic text-[18px] tracking-[.2em] hover:bg-[#ffe680]" title="Copy room code" data-testid="button-copy-code">
                {code}
                {copied === 'code' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => copy('link')} className="flex items-center gap-1 border-l-[2.5px] border-[var(--ink)] bg-[var(--paper)] px-2 py-1.5 font-round text-[12px] font-semibold hover:bg-white" data-testid="button-copy-link">
                {copied === 'link' ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{copied === 'link' ? 'Copied' : 'Invite link'}</span>
              </button>
            </div>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="press flex items-center gap-1.5 rounded-md border-[2.5px] border-[var(--ink)] bg-[#9fd3f0] py-0.5 pl-1 pr-2 ink-shadow-sm outline-none" data-testid="button-switch-member">
                {me ? <AvatarBadge avatar={me.avatar} size={28} /> : <UserPlus className="m-1 h-4 w-4" />}
                <span className="max-w-[90px] truncate font-comic text-[16px]">{me ? me.name : 'Who are you?'}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-60 rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--paper)] p-1.5 ink-shadow data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                  <DropdownMenu.Label className="px-2 pb-1 pt-0.5 font-round text-[10.5px] font-bold uppercase tracking-[.18em] opacity-70">Switch member</DropdownMenu.Label>
                  {crew.members.map((m) => (
                    <DropdownMenu.Item key={m.id} onSelect={() => selectMember(m.id)} className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 outline-none data-[highlighted]:bg-[#fff0b8] ${m.id === meId ? 'bg-[#fff0b8]' : ''}`} data-testid={`menu-member-${m.id}`}>
                      <AvatarBadge avatar={m.avatar} size={28} />
                      <span className="flex-1 font-semibold">{m.name}</span>
                      {m.id === meId && <Check className="h-4 w-4" />}
                    </DropdownMenu.Item>
                  ))}
                  <DropdownMenu.Separator className="my-1 h-[2px] bg-[var(--ink)]/20" />
                  <DropdownMenu.Item disabled={full} onSelect={() => setJoinOpen(true)} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 font-semibold outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[highlighted]:bg-[#a8e6c3]" data-testid="menu-join-new">
                    <UserPlus className="h-4 w-4" /> {full ? 'Crew is full (4/4)' : 'Join as someone new'}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    onSelect={() => {
                      clearSession();
                      navigate('/');
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 font-semibold outline-none data-[highlighted]:bg-[#f9b8d0]"
                    data-testid="menu-leave"
                  >
                    <LogOut className="h-4 w-4" /> Leave to front page
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>
      </header>

      {/* masthead */}
      <section className="mx-auto max-w-[1400px] px-3 pt-6 sm:px-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-[5px] border-double border-[var(--ink)] pb-3">
          <div>
            <p className="font-round text-[11px] font-bold uppercase tracking-[.22em] text-[var(--tomato)]">
              {crew.isDemo ? 'Demo edition / ' : ''}
              {dateLabel}
            </p>
            <h1 className="font-comic text-[clamp(2.4rem,7vw,4.6rem)] leading-[.9]" data-testid="text-crew-name">
              {crew.name}
            </h1>
          </div>
          <dl className="grid grid-cols-4 overflow-hidden rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--paper)] ink-shadow-sm">
            {[
              ['Panels', crew.summary.total, '#fff0b8'],
              ['Inked', crew.summary.completed, '#a8e6c3'],
              ['Twists', crew.summary.twists, '#f9b8d0'],
              ['Puns', crew.summary.comments, '#cdb8f2'],
            ].map(([l, v, c], i) => (
              <div key={l as string} className={`px-3 py-1.5 text-center ${i ? 'border-l-[2.5px] border-[var(--ink)]' : ''}`} style={{ background: c as string }}>
                <dd className="font-comic text-[26px] leading-none" data-testid={`text-summary-${(l as string).toLowerCase()}`}>
                  {v}
                </dd>
                <dt className="font-round text-[10px] font-bold uppercase tracking-wider">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* add bar */}
      <section className="mx-auto max-w-[1400px] px-3 pt-5 sm:px-5">
        {me ? (
          <AddActivity
            me={me}
            busy={actions.addPanel.isPending}
            onAdd={async (text, time) => {
              try {
                // The room's displayed edition is authoritative. Device-local
                // dates can differ from the server's day in either direction.
                const panel = await actions.addPanel.mutateAsync({ code, data: { memberId: me.id, text, time: time || undefined, date: crew.date } });
                setNewPanelId(panel.id);
                toast({ title: 'Panel drawn!', description: `"${panel.text}" was added to your strip.` });
                return true;
              } catch (e) {
                toast({ title: 'Panel did not print', description: errMessage(e), variant: 'destructive' });
                return false;
              }
            }}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-3 rounded-md border-[2.5px] border-dashed border-[var(--ink)] bg-[#fff0b8] px-4 py-3">
            <p className="font-comic text-[20px]">Whose eyes are these?</p>
            <div className="flex flex-wrap gap-2">
              {crew.members.map((m) => (
                <button key={m.id} onClick={() => selectMember(m.id)} className="press flex items-center gap-1.5 rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--paper)] py-0.5 pl-0.5 pr-3 font-semibold ink-shadow-sm" data-testid={`button-pick-${m.id}`}>
                  <AvatarBadge avatar={m.avatar} size={26} /> {m.name}
                </button>
              ))}
              {!full && (
                <button onClick={() => setJoinOpen(true)} className="press flex items-center gap-1.5 rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] px-3 py-1 font-semibold text-[var(--paper)] ink-shadow-sm" data-testid="button-join-crew">
                  <UserPlus className="h-4 w-4" /> I'm new here
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* strips */}
      <main className="mx-auto max-w-[1400px] space-y-7 px-3 pt-6 sm:px-5">
        {orderedMembers.map((m, idx) => {
          const panels = panelsByMember.get(m.id) ?? [];
          const isMe = m.id === meId;
          const tint = MEMBER_TINTS[crew.members.findIndex((x) => x.id === m.id) % MEMBER_TINTS.length];
          const doneN = panels.filter((p) => p.status === 'completed').length;
          return (
            <section key={m.id} className="pop-up" style={{ animationDelay: `${idx * 90}ms` }} data-testid={`row-member-${m.id}`}>
              <div className="mb-2.5 flex items-center gap-3">
                <div className="rounded-full border-[2.5px] border-[var(--ink)] p-0.5" style={{ background: tint }}>
                  <AvatarBadge avatar={m.avatar} size={40} className="rounded-full bg-[var(--paper)]" />
                </div>
                <div>
                  <h2 className="flex items-center gap-2 font-comic text-[26px] leading-none">
                    {m.name}
                    {isMe && <span className="rounded-full border-2 border-[var(--ink)] bg-[#ffd449] px-2 font-round text-[10px] font-bold uppercase tracking-wider">You</span>}
                  </h2>
                  <p className="font-round text-[12px] font-semibold opacity-70">
                    {panels.length === 0 ? 'Blank page so far' : `${doneN} of ${panels.length} inked`}
                  </p>
                </div>
                <div className="ml-3 hidden h-[2.5px] flex-1 sm:block" style={{ background: `repeating-linear-gradient(90deg, ${tint} 0 10px, transparent 10px 16px)` }} />
              </div>
              <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-3 pt-1 sm:-mx-5 sm:px-5">
                {panels.length === 0 ? (
                  <EmptyStrip name={m.name} isMe={isMe} />
                ) : (
                  panels.map((p, i) => (
                    <ComicPanel
                      key={p.id}
                      panel={p}
                      member={m}
                      index={i}
                      isOwner={isMe}
                      busy={busyPanel === p.id}
                      onOpen={() => setOpenPanelId(p.id)}
                      onStatus={(s, ex) => setStatus(p, s, ex)}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}

        {!full && (
          <button onClick={() => (me ? copy('link') : setJoinOpen(true))} className="group flex w-full items-center gap-4 rounded-md border-[2.5px] border-dashed border-[var(--ink)] bg-transparent p-4 text-left transition-colors hover:bg-[#fff0b8]" data-testid="button-empty-seat">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-dashed border-[var(--ink)] transition-transform group-hover:rotate-12">
              <Plus className="h-6 w-6" />
            </div>
            <div>
              <p className="font-comic text-[22px] leading-none">{4 - crew.members.length} empty seat{4 - crew.members.length > 1 ? 's' : ''} in this strip</p>
              <p className="text-[13px] opacity-75">{me ? `Tap to copy the invite link, or share code ${code}.` : 'Tap to draw yourself in.'}</p>
            </div>
          </button>
        )}
      </main>

      <PanelDialog
        panel={openPanel}
        members={crew.members}
        meId={meId}
        open={!!openPanel}
        onOpenChange={(o) => !o && setOpenPanelId(null)}
        commentBusy={actions.comment.isPending}
        onReact={(id, stamp: StampId) => actions.react.mutateAsync({ id, data: { memberId: meId!, stamp } })}
        onComment={(id, text) => actions.comment.mutateAsync({ id, data: { memberId: meId!, text } })}
      />
      <CrewDialog
        open={joinOpen}
        onOpenChange={setJoinOpen}
        lockedCode={code}
        onDone={(c, memberId) => {
          saveSession({ code: c, memberId });
          setMeId(memberId);
          setJoinOpen(false);
          crewQ.refetch();
        }}
      />
    </div>
  );
}

function AddActivity({ me, busy, onAdd }: { me: Member; busy: boolean; onAdd: (text: string, time: string) => Promise<boolean> }) {
  const [text, setText] = useState('');
  const [time, setTime] = useState('');
  const ideas = ['7:30 AM - Leg day workout', 'Cooking pancakes', 'Deep work coding', 'Walk the dog', 'Nap'];
  return (
    <form
      className="ink-box ink-shadow rounded-md bg-[var(--paper)]"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        if (await onAdd(text.trim(), time.trim())) {
          setText('');
          setTime('');
        }
      }}
    >
      <div className="flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2">
          <AvatarBadge avatar={me.avatar} size={36} className="hidden shrink-0 sm:block" />
          <Pencil className="h-4 w-4 shrink-0 opacity-60 sm:hidden" />
          <input
            value={text}
            maxLength={160}
            onChange={(e) => setText(e.target.value)}
            placeholder={`What's next, ${me.name}? Try "6 PM - Friday karaoke party"`}
            className="h-11 min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-[hsl(var(--muted-foreground))]"
            data-testid="input-activity"
          />
        </div>
        <div className="flex gap-2">
          <input value={time} maxLength={30} onChange={(e) => setTime(e.target.value)} placeholder="Time (optional)" className="h-11 w-full rounded-md border-[2.5px] border-[var(--ink)] bg-white/60 px-2.5 text-[13.5px] outline-none focus:bg-white sm:w-36" data-testid="input-activity-time" />
          <button type="submit" disabled={busy || !text.trim()} className="press flex h-11 shrink-0 items-center gap-1.5 rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] px-4 font-comic text-[19px] tracking-wider text-[var(--paper)] ink-shadow-sm disabled:opacity-50" data-testid="button-add-activity">
            <Plus className="h-4 w-4" strokeWidth={3} /> {busy ? 'Drawing...' : 'Draw it'}
          </button>
        </div>
      </div>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t-2 border-dashed border-[var(--ink)]/40 px-2.5 py-2">
        <span className="shrink-0 font-round text-[11px] font-bold uppercase tracking-wider opacity-60">Try:</span>
        {ideas.map((i) => (
          <button key={i} type="button" onClick={() => setText(i)} className="shrink-0 rounded-full border-2 border-[var(--ink)] px-2 font-round text-[11.5px] font-medium hover:bg-[#fff0b8]" data-testid={`button-idea-${i.replace(/\W+/g, '-').toLowerCase()}`}>
            {i}
          </button>
        ))}
      </div>
    </form>
  );
}

function EmptyStrip({ name, isMe }: { name: string; isMe: boolean }) {
  return (
    <div className="sketch-border flex w-full max-w-[560px] shrink-0 items-center gap-4 rounded-md bg-[var(--paper)] p-4">
      <svg width="80" height="64" viewBox="0 0 80 64" aria-hidden>
        <rect x="3" y="3" width="74" height="58" rx="3" fill="#fff0b8" stroke="#1e1e1e" strokeWidth="2.5" strokeDasharray="6 4" />
        <path d="M20 44 L50 14 L58 22 L28 52 L18 54 Z" fill="#ffd449" stroke="#1e1e1e" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M46 18 L54 26" stroke="#1e1e1e" strokeWidth="2.5" />
      </svg>
      <div>
        <p className="font-comic text-[20px] leading-tight">{isMe ? 'Your strip is a blank page.' : `${name} hasn't picked up the pencil yet.`}</p>
        <p className="text-[13px] opacity-75">{isMe ? 'Add your first plan above and watch yourself get drawn in.' : 'Check back soon, the paper refreshes every few seconds.'}</p>
      </div>
    </div>
  );
}

function CrewSkeleton() {
  return (
    <div className="min-h-[100dvh]">
      <div className="h-[54px] border-b-[2.5px] border-[var(--ink)]" />
      <div className="mx-auto max-w-[1400px] px-5 pt-6">
        <div className="h-3 w-40 rounded bg-[var(--ink)]/15 skeleton-ink" />
        <div className="mt-2 h-14 w-72 rounded bg-[var(--ink)]/15 skeleton-ink" />
        <div className="mt-6 h-16 rounded-md border-[2.5px] border-dashed border-[var(--ink)]/40" />
        {[0, 1, 2].map((r) => (
          <div key={r} className="mt-7">
            <div className="mb-3 flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-[var(--ink)]/15 skeleton-ink" />
              <div className="h-6 w-28 rounded bg-[var(--ink)]/15 skeleton-ink" />
            </div>
            <div className="flex gap-4 overflow-hidden">
              {[0, 1, 2, 3, 4].map((i) => (
                <PanelSkeleton key={i} />
              ))}
            </div>
          </div>
        ))}
        <p className="mt-8 text-center font-comic text-[22px] skeleton-ink">Fetching today's edition...</p>
      </div>
    </div>
  );
}
