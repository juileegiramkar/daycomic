import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useQueryClient } from '@tanstack/react-query';
import { getGetCrewQueryKey, useCreateCrew, useJoinCrew, type Avatar } from '@workspace/api-client-react';
import { Shuffle, X } from 'lucide-react';
import { Scene } from './Scene';
import { ACCESSORIES, HAIR_COLORS, HAIR_STYLES, OUTFIT_COLORS, SKIN_TONES, errMessage, randomAvatar } from '@/lib/comic';

type Mode = 'create' | 'join';

function Swatches({ label, values, value, onChange, testid }: { label: string; values: string[]; value: string; onChange: (v: string) => void; testid: string }) {
  return (
    <div>
      <p className="mb-1.5 font-round text-[11px] font-bold uppercase tracking-wider">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            className={`h-7 w-7 rounded-full border-[2.5px] border-[var(--ink)] transition-transform hover:scale-110 ${value === c ? 'scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--paper)]' : ''}`}
            style={{ background: c }}
            aria-label={`${label} ${c}`}
            data-testid={`${testid}-${c.replace('#', '')}`}
          />
        ))}
      </div>
    </div>
  );
}

function Chips<T extends string>({ label, values, value, onChange, testid }: { label: string; values: readonly T[]; value: T; onChange: (v: T) => void; testid: string }) {
  return (
    <div>
      <p className="mb-1.5 font-round text-[11px] font-bold uppercase tracking-wider">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`rounded-full border-[2.5px] border-[var(--ink)] px-2.5 py-0.5 font-round text-[12.5px] font-semibold capitalize transition-all ${value === v ? 'bg-[var(--ink)] text-[var(--paper)]' : 'bg-white/60 hover:bg-[#fff0b8]'}`}
            data-testid={`${testid}-${v}`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CrewDialog({
  open,
  onOpenChange,
  initialMode = 'create',
  lockedCode,
  onDone,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initialMode?: Mode;
  lockedCode?: string;
  onDone: (code: string, memberId: string) => void;
}) {
  const qc = useQueryClient();
  const createCrew = useCreateCrew();
  const joinCrew = useJoinCrew();
  const [mode, setMode] = useState<Mode>(lockedCode ? 'join' : initialMode);
  const [crewName, setCrewName] = useState('');
  const [code, setCode] = useState(lockedCode ?? '');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<Avatar>(() => randomAvatar());
  const [error, setError] = useState<string | null>(null);
  const [previewCat, setPreviewCat] = useState(0);

  useEffect(() => {
    if (open) {
      setMode(lockedCode ? 'join' : initialMode);
      setCode(lockedCode ?? '');
      setError(null);
    }
  }, [open, initialMode, lockedCode]);

  const busy = createCrew.isPending || joinCrew.isPending;
  const set = <K extends keyof Avatar>(k: K, v: Avatar[K]) => setAvatar((a) => ({ ...a, [k]: v }));
  const cats = ['default', 'party', 'workout', 'eating', 'creative'] as const;

  const submit = async () => {
    setError(null);
    if (!name.trim()) return setError('Your character needs a name.');
    try {
      if (mode === 'create') {
        if (!crewName.trim()) return setError('Give your crew a name for the masthead.');
        const r = await createCrew.mutateAsync({ data: { name: crewName.trim(), member: { name: name.trim(), avatar } } });
        onDone(r.code, r.memberId);
      } else {
        const c = code.trim().toUpperCase();
        if (c.length !== 4) return setError('Room codes are exactly 4 letters.');
        const r = await joinCrew.mutateAsync({ code: c, data: { name: name.trim(), avatar } });
        qc.invalidateQueries({ queryKey: getGetCrewQueryKey(r.code) });
        onDone(r.code, r.memberId);
      }
    } catch (e) {
      setError(errMessage(e, mode === 'join' ? 'Could not join that crew.' : 'Could not start the crew.'));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#1e1e1e]/45 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[94dvh] overflow-y-auto rounded-t-[14px] border-[2.5px] border-[var(--ink)] bg-[var(--paper)] outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(860px,94vw)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[10px] sm:shadow-[8px_8px_0_#1e1e1e]" data-testid="dialog-crew">
          <div className="grid md:grid-cols-[1fr_1.1fr]">
            <div className="relative flex flex-col border-b-[2.5px] border-[var(--ink)] bg-[#fff0b8] md:border-b-0 md:border-r-[2.5px]">
              <div className="px-5 pt-5">
                <Dialog.Title className="font-comic text-[30px] leading-none">{mode === 'create' ? 'Start a new strip' : 'Hop into a strip'}</Dialog.Title>
                <Dialog.Description className="mt-1 text-[13px] text-[hsl(var(--muted-foreground))]">Build your character. They will act out your whole day.</Dialog.Description>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCat((p) => (p + 1) % cats.length)}
                className="mx-5 mt-4 overflow-hidden rounded-md border-[2.5px] border-[var(--ink)] ink-shadow"
                title="Tap to preview another pose"
                data-testid="button-preview-pose"
              >
                <Scene avatar={avatar} category={cats[previewCat]} status="completed" className="block aspect-[4/3] w-full" />
              </button>
              <p className="px-5 pb-4 pt-2 text-center font-round text-[11px] font-semibold uppercase tracking-wider opacity-70">Tap the panel to try another pose</p>
            </div>

            <form
              className="space-y-4 p-5"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              {!lockedCode && (
                <div className="grid grid-cols-2 rounded-md border-[2.5px] border-[var(--ink)] p-1">
                  {(['create', 'join'] as const).map((m) => (
                    <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-[4px] py-1.5 font-comic text-[17px] transition-colors ${mode === m ? 'bg-[var(--tomato)] text-[var(--paper)]' : 'hover:bg-[#fff0b8]'}`} data-testid={`tab-${m}`}>
                      {m === 'create' ? 'Create crew' : 'Join with code'}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {mode === 'create' ? (
                  <label className="col-span-2 block sm:col-span-1">
                    <span className="font-round text-[11px] font-bold uppercase tracking-wider">Crew name</span>
                    <input value={crewName} maxLength={50} onChange={(e) => setCrewName(e.target.value)} placeholder="The Sunday Regulars" className="mt-1 h-10 w-full rounded-md border-[2.5px] border-[var(--ink)] bg-white/70 px-2.5 text-[14px] outline-none focus:bg-white" data-testid="input-crew-name" />
                  </label>
                ) : (
                  <label className="col-span-2 block sm:col-span-1">
                    <span className="font-round text-[11px] font-bold uppercase tracking-wider">Room code</span>
                    <input value={code} disabled={!!lockedCode} maxLength={4} onChange={(e) => setCode(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())} placeholder="COZY" className="mt-1 h-10 w-full rounded-md border-[2.5px] border-[var(--ink)] bg-white/70 px-2.5 font-comic text-[20px] tracking-[.3em] outline-none focus:bg-white disabled:opacity-70" data-testid="input-room-code" />
                  </label>
                )}
                <label className="col-span-2 block sm:col-span-1">
                  <span className="font-round text-[11px] font-bold uppercase tracking-wider">Your name</span>
                  <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Sam" className="mt-1 h-10 w-full rounded-md border-[2.5px] border-[var(--ink)] bg-white/70 px-2.5 text-[14px] outline-none focus:bg-white" data-testid="input-member-name" />
                </label>
              </div>

              <div className="space-y-3 rounded-md border-[2.5px] border-dashed border-[var(--ink)] p-3">
                <div className="flex items-center justify-between">
                  <p className="font-comic text-[18px]">Character sheet</p>
                  <button type="button" onClick={() => setAvatar(randomAvatar())} className="flex items-center gap-1 font-round text-[12px] font-semibold hover:underline" data-testid="button-randomize-avatar">
                    <Shuffle className="h-3.5 w-3.5" /> Surprise me
                  </button>
                </div>
                <Swatches label="Skin tone" values={SKIN_TONES} value={avatar.skinTone} onChange={(v) => set('skinTone', v)} testid="swatch-skin" />
                <Chips label="Hair style" values={HAIR_STYLES} value={avatar.hairStyle} onChange={(v) => set('hairStyle', v)} testid="chip-hair" />
                <Swatches label="Hair color" values={HAIR_COLORS} value={avatar.hairColor} onChange={(v) => set('hairColor', v)} testid="swatch-hair" />
                <Chips label="Accessory" values={ACCESSORIES} value={avatar.accessory} onChange={(v) => set('accessory', v)} testid="chip-accessory" />
                <Swatches label="Outfit" values={OUTFIT_COLORS} value={avatar.outfitColor} onChange={(v) => set('outfitColor', v)} testid="swatch-outfit" />
              </div>

              {error && (
                <p className="rounded-md border-[2.5px] border-[var(--ink)] bg-[#f9b8d0] px-3 py-2 text-[13px] font-semibold" role="alert" data-testid="text-crew-error">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className="press w-full rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--tomato)] py-2.5 font-comic text-[22px] tracking-wider text-[var(--paper)] ink-shadow disabled:opacity-60" data-testid="button-submit-crew">
                {busy ? 'Inking...' : mode === 'create' ? 'Print our first strip' : 'Join the strip'}
              </button>
            </form>
          </div>
          <Dialog.Close className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--paper)] transition-transform hover:rotate-90" aria-label="Close" data-testid="button-close-crew">
            <X className="h-4 w-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
