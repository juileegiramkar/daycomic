import { useId, type ReactNode } from 'react';
import type { Avatar, PanelCategory, PanelStatus } from '@workspace/api-client-react';
import { CATEGORY } from '@/lib/comic';

const INK = '#1e1e1e';
type Mood = 'smile' | 'grin' | 'sleep' | 'oops';

export function Head({ avatar, mood = 'smile' }: { avatar: Avatar; mood?: Mood }) {
  const hc = avatar.hairColor;
  const sw = 2.5;
  return (
    <g>
      {avatar.hairStyle === 'long' && (
        <path d="M-22 -4 Q-25 -26 0 -26 Q25 -26 22 -4 L24 24 Q12 28 8 18 L-8 18 Q-12 28 -24 24 Z" fill={hc} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {avatar.hairStyle === 'bun' && <circle cx="0" cy="-25" r="9" fill={hc} stroke={INK} strokeWidth={sw} />}
      <circle cx="-20" cy="3" r="4.5" fill={avatar.skinTone} stroke={INK} strokeWidth={sw} />
      <circle cx="20" cy="3" r="4.5" fill={avatar.skinTone} stroke={INK} strokeWidth={sw} />
      <circle cx="0" cy="0" r="20" fill={avatar.skinTone} stroke={INK} strokeWidth={sw} />
      <circle cx="-11" cy="7" r="3.4" fill="#f58cb8" opacity=".55" />
      <circle cx="11" cy="7" r="3.4" fill="#f58cb8" opacity=".55" />
      {/* eyes */}
      {mood === 'sleep' ? (
        <g stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M-10 0 Q-7 3 -4 0" />
          <path d="M4 0 Q7 3 10 0" />
        </g>
      ) : mood === 'oops' ? (
        <g stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M-10 -3 L-5 0 L-10 2" />
          <path d="M10 -3 L5 0 L10 2" />
        </g>
      ) : (
        <g fill={INK}>
          <ellipse cx="-7" cy="-1" rx="2.2" ry="2.8" />
          <ellipse cx="7" cy="-1" rx="2.2" ry="2.8" />
        </g>
      )}
      {/* mouth */}
      {mood === 'grin' && <path d="M-7 7 Q0 16 7 7 Z" fill="#c2412b" stroke={INK} strokeWidth="2" strokeLinejoin="round" />}
      {mood === 'smile' && <path d="M-5 8 Q0 12 5 8" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />}
      {mood === 'sleep' && <ellipse cx="0" cy="10" rx="2.5" ry="2" fill={INK} />}
      {mood === 'oops' && <path d="M-6 11 Q-3 8 0 11 Q3 14 6 11" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />}
      {/* hair front */}
      {avatar.hairStyle === 'short' && (
        <path d="M-21 -2 Q-23 -25 0 -23 Q22 -25 21 -2 Q16 -14 4 -13 Q-2 -17 -8 -12 Q-16 -12 -21 -2 Z" fill={hc} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {(avatar.hairStyle === 'long' || avatar.hairStyle === 'bun') && (
        <path d="M-21 0 Q-22 -22 0 -21 Q22 -22 21 0 Q14 -12 2 -12 Q-10 -14 -21 0 Z" fill={hc} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {avatar.hairStyle === 'curly' && (
        <g fill={hc} stroke={INK} strokeWidth="2">
          {[[-17, -9], [-12, -18], [-3, -22], [7, -21], [15, -16], [19, -7], [-20, 0], [20, 1]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7" />
          ))}
        </g>
      )}
      {avatar.hairStyle === 'bald' && <path d="M-9 -14 Q-4 -18 2 -17" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".6" />}
      {/* accessory */}
      {avatar.accessory === 'glasses' && mood !== 'sleep' && (
        <g fill="rgba(255,255,255,.25)" stroke={INK} strokeWidth="2">
          <circle cx="-7" cy="-1" r="5.8" />
          <circle cx="7" cy="-1" r="5.8" />
          <path d="M-1.2 -1 L1.2 -1 M-12.8 -2 L-19 -4 M12.8 -2 L19 -4" />
        </g>
      )}
      {avatar.accessory === 'sunglasses' && (
        <g fill={INK} stroke={INK} strokeWidth="2">
          <path d="M-14 -5 L-1.5 -5 L-2.5 2 Q-8 6 -13 2 Z" />
          <path d="M14 -5 L1.5 -5 L2.5 2 Q8 6 13 2 Z" />
          <path d="M-1.5 -4 L1.5 -4" />
          <path d="M-11 -3 L-8 -3" stroke="#fff" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}

function Arm({ d, hand, skin }: { d: string; hand: [number, number]; skin: string }) {
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={skin} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hand[0]} cy={hand[1]} r="4.6" fill={skin} stroke={INK} strokeWidth="2.2" />
    </g>
  );
}

function Body({ avatar, mood, arms, under, legs = true }: { avatar: Avatar; mood: Mood; arms?: ReactNode; under?: ReactNode; legs?: boolean }) {
  return (
    <g>
      {under}
      {legs && (
        <g stroke={INK} strokeLinecap="round">
          <path d="M-7 118 L-9 138" strokeWidth="7" />
          <path d="M7 118 L9 138" strokeWidth="7" />
          <ellipse cx="-11" cy="140" rx="6" ry="3.4" fill={INK} strokeWidth="0" />
          <ellipse cx="11" cy="140" rx="6" ry="3.4" fill={INK} strokeWidth="0" />
        </g>
      )}
      <rect x="-4" y="78" width="8" height="8" fill={avatar.skinTone} stroke={INK} strokeWidth="2" />
      <path d="M-15 121 L-17 93 Q-16 84 -7 83 L7 83 Q16 84 17 93 L15 121 Z" fill={avatar.outfitColor} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-6 84 Q0 90 6 84" fill="none" stroke={INK} strokeWidth="1.8" />
      {arms}
      <g transform="translate(0 62)">
        <Head avatar={avatar} mood={mood} />
      </g>
    </g>
  );
}

const Sparkle = ({ x, y, s = 1, c = '#fff', cls = 'a-twinkle' }: { x: number; y: number; s?: number; c?: string; cls?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className={cls} d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7 Z" fill={c} stroke={INK} strokeWidth="1.5" />
  </g>
);

export function Scene({
  avatar,
  category,
  status,
  className = '',
}: {
  avatar: Avatar;
  category: PanelCategory;
  status: PanelStatus;
  className?: string;
}) {
  const raw = useId();
  const pid = 'ht' + raw.replace(/[^a-zA-Z0-9]/g, '');
  const meta = CATEGORY[category];
  const active = status === 'completed';
  const failed = status === 'excuse_fail';
  const mood: Mood = failed ? 'oops' : active ? 'grin' : 'smile';
  const skin = avatar.skinTone;
  const bg = failed ? '#e6e1ea' : meta.fill;

  let content: ReactNode = null;

  if (failed) {
    content = (
      <>
        <rect x="0" y="138" width="200" height="12" fill="#d3cbd8" />
        <g transform="translate(100 4)">
          <g className="a-bob">
            <path d="M-34 22 Q-40 6 -22 6 Q-18 -6 -2 -2 Q8 -10 20 0 Q38 0 34 18 Q38 28 22 28 L-26 28 Q-40 30 -34 22 Z" fill="#8c8796" stroke={INK} strokeWidth="2.5" />
            <path d="M-6 12 L2 18 L-2 18 L4 26" stroke="#ffd449" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
          </g>
          {[-20, 0, 18].map((x, i) => (
            <path key={x} className={`a-drip d${i + 1}`} d={`M${x} 32 Q${x - 2} 37 ${x} 39 Q${x + 2} 37 ${x} 32 Z`} fill="#5fb2e0" stroke={INK} strokeWidth="1" />
          ))}
        </g>
        <g transform="translate(150 118)" className="a-spin" opacity=".8">
          <path d="M0 -10 Q10 -10 10 0 Q10 8 0 8 Q-7 8 -7 0 Q-7 -5 0 -5 Q4 -5 4 0" fill="none" stroke={INK} strokeWidth="2" />
        </g>
        <g transform="translate(100 0)">
          <g className="a-shake">
            <Body
              avatar={avatar}
              mood="oops"
              arms={
                <>
                  <Arm d="M14 91 Q24 104 18 116" hand={[18, 116]} skin={skin} />
                  <g>
                    <Arm d="M-14 91 Q-22 78 -8 64" hand={[-8, 64]} skin={skin} />
                  </g>
                </>
              }
            />
            <ellipse cx="-6" cy="61" rx="7" ry="5.5" fill={skin} stroke={INK} strokeWidth="2.2" />
          </g>
        </g>
      </>
    );
  } else {
    switch (category) {
      case 'workout':
        content = (
          <>
            <rect x="0" y="134" width="200" height="16" fill="#e98e6e" />
            <path d="M0 134 L200 134" stroke={INK} strokeWidth="2" />
            <g opacity=".5" stroke={INK} strokeWidth="2" fill="none">
              <rect x="148" y="30" width="34" height="22" rx="2" />
              <path d="M153 46 L160 38 L167 44 L177 34" />
            </g>
            <g transform="translate(100 0)">
              <g className="a-bob-big">
                <Body
                  avatar={avatar}
                  mood={mood}
                  arms={
                    <>
                      <Arm d="M-14 90 Q-26 76 -24 58" hand={[-24, 56]} skin={skin} />
                      <Arm d="M14 90 Q26 76 24 58" hand={[24, 56]} skin={skin} />
                      <path d="M-46 55 L46 55" stroke={INK} strokeWidth="4" strokeLinecap="round" />
                      <rect x="-44" y="44" width="8" height="22" rx="2" fill="#2e3a59" stroke={INK} strokeWidth="2" />
                      <rect x="36" y="44" width="8" height="22" rx="2" fill="#2e3a59" stroke={INK} strokeWidth="2" />
                    </>
                  }
                />
              </g>
              <path className="a-drip" d="M24 64 Q21 70 24 72 Q27 70 24 64 Z" fill="#9fd3f0" stroke={INK} strokeWidth="1.3" />
              <path className="a-drip d2" d="M-26 70 Q-29 76 -26 78 Q-23 76 -26 70 Z" fill="#9fd3f0" stroke={INK} strokeWidth="1.3" />
            </g>
          </>
        );
        break;
      case 'cooking':
        content = (
          <>
            <g opacity=".55" stroke={INK} strokeWidth="1.5" fill="none">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path key={i} d={`M${i * 36} 0 L${i * 36} 118`} />
              ))}
              <path d="M0 40 L200 40 M0 80 L200 80" />
            </g>
            <g transform="translate(100 0)">
              <g className="a-bob">
                <Body
                  avatar={avatar}
                  mood={mood}
                  arms={
                    <>
                      <Arm d="M-14 92 Q-22 104 -18 114" hand={[-18, 114]} skin={skin} />
                      <Arm d="M14 92 Q26 102 34 98" hand={[34, 98]} skin={skin} />
                      <path d="M36 98 L50 98" stroke={INK} strokeWidth="4" strokeLinecap="round" />
                      <path d="M48 94 Q48 104 64 104 Q80 104 80 94 Z" fill="#2e3a59" stroke={INK} strokeWidth="2" />
                      <ellipse className="a-flip" cx="64" cy="90" rx="10" ry="3.6" fill="#f2c36b" stroke={INK} strokeWidth="2" />
                    </>
                  }
                />
              </g>
              {[56, 66, 76].map((x, i) => (
                <path key={x} className={`a-rise d${i + 1}`} d={`M${x} 80 Q${x - 4} 72 ${x} 66 Q${x + 4} 60 ${x} 54`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              ))}
            </g>
            <rect x="0" y="122" width="200" height="28" fill="#f2a516" stroke={INK} strokeWidth="2.5" />
            <rect x="130" y="126" width="40" height="6" rx="2" fill={INK} />
          </>
        );
        break;
      case 'eating':
        content = (
          <>
            <circle cx="166" cy="34" r="16" fill="#fff0b8" stroke={INK} strokeWidth="2" />
            <path d="M166 24 L166 34 L173 38" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
            <g transform="translate(100 0)">
              <g className="a-bob">
                <Body
                  avatar={avatar}
                  mood={mood}
                  legs={false}
                  arms={
                    <>
                      <Arm d="M-14 92 Q-24 104 -28 116" hand={[-28, 116]} skin={skin} />
                      <rect x="18" y="86" width="16" height="17" rx="3" fill="#fff" stroke={INK} strokeWidth="2.2" />
                      <path d="M34 90 Q41 92 34 99" fill="none" stroke={INK} strokeWidth="2.2" />
                      <rect x="18" y="90" width="16" height="3" fill="#d94a86" />
                      <Arm d="M14 92 Q18 104 22 98" hand={[22, 98]} skin={skin} />
                    </>
                  }
                />
              </g>
              {[22, 30].map((x, i) => (
                <path key={x} className={`a-rise d${i * 2 + 1}`} d={`M${x} 80 Q${x - 4} 74 ${x} 68 Q${x + 4} 62 ${x} 56`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
              ))}
            </g>
            <rect x="0" y="120" width="200" height="30" fill="#d94a86" stroke={INK} strokeWidth="2.5" />
            <g className="halftone">
              <ellipse cx="62" cy="120" rx="22" ry="5" fill="#fff" stroke={INK} strokeWidth="2" />
              <path d="M48 118 L58 104 L72 118 Z" fill="#f2c36b" stroke={INK} strokeWidth="2" />
              <circle cx="58" cy="113" r="2" fill="#f0563a" />
              <circle cx="64" cy="116" r="1.8" fill="#f0563a" />
            </g>
          </>
        );
        break;
      case 'work':
        content = (
          <>
            <rect x="12" y="16" width="44" height="34" rx="2" fill="#fff" stroke={INK} strokeWidth="2" />
            <path d="M18 24 L30 24 M18 31 L42 31 M18 38 L36 38" stroke="#2f7fb8" strokeWidth="2.5" strokeLinecap="round" />
            <rect className="a-blink" x="38" y="35" width="3" height="6" fill={INK} />
            <circle cx="170" cy="30" r="13" fill="#fff" stroke={INK} strokeWidth="2" />
            <path d="M170 22 L170 30 L176 30" stroke={INK} strokeWidth="2" fill="none" />
            <g transform="translate(100 0)">
              <Body avatar={avatar} mood={mood} legs={false} />
              <g className="a-type">
                <Arm d="M-14 92 Q-24 104 -16 112" hand={[-16, 112]} skin={skin} />
              </g>
              <g className="a-type d2">
                <Arm d="M14 92 Q24 104 16 112" hand={[16, 112]} skin={skin} />
              </g>
              <path d="M-30 96 L30 96 L26 116 L-26 116 Z" fill="#c9d3dc" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="0" cy="106" r="4" fill="#ffd449" stroke={INK} strokeWidth="1.5" />
              <text className="a-rise" x="34" y="76" fontFamily="Bangers" fontSize="13" fill="#2f7fb8" stroke={INK} strokeWidth=".6">{'</>'}</text>
              <text className="a-rise d3" x="-52" y="80" fontFamily="Bangers" fontSize="11" fill={INK}>tap</text>
            </g>
            <rect x="0" y="116" width="200" height="34" fill="#2f7fb8" stroke={INK} strokeWidth="2.5" />
          </>
        );
        break;
      case 'commute':
        content = (
          <>
            <g className="a-road">
              {[0, 40, 80, 120, 160, 200].map((x) => (
                <g key={x}>
                  <path d={`M${x + 10} 90 L${x + 10} 60 L${x + 24} 60 L${x + 24} 90`} fill="#b9c98a" stroke={INK} strokeWidth="1.5" opacity=".7" />
                  <rect x={x + 6} y="146" width="16" height="3" fill="#fff" />
                </g>
              ))}
            </g>
            <rect x="0" y="140" width="200" height="10" fill="#555" />
            <g className="a-bob">
              <path d="M22 132 L22 104 Q24 86 48 84 L60 54 Q64 46 74 46 L132 46 Q142 46 146 54 L160 84 Q180 86 180 104 L180 132 Z" fill="#6f8f2a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M66 86 L74 56 L128 56 L138 86 Z" fill="#dff1fb" stroke={INK} strokeWidth="2.2" />
              <g transform="translate(101 30) scale(.62)">
                <g transform="translate(0 0)">
                  <Head avatar={avatar} mood={mood} />
                </g>
                <rect x="-16" y="20" width="32" height="24" rx="6" fill={avatar.outfitColor} stroke={INK} strokeWidth="2.5" />
              </g>
              <path d="M66 86 L138 86" stroke={INK} strokeWidth="2.5" />
              <circle cx="168" cy="104" r="5" fill="#ffd449" stroke={INK} strokeWidth="2" />
              <path d="M96 100 L108 100" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            </g>
            {[58, 144].map((cx) => (
              <g key={cx} transform={`translate(${cx} 134)`}>
                <g className="a-spin">
                  <circle r="12" fill="#2e3a59" stroke={INK} strokeWidth="2.5" />
                  <path d="M-8 0 L8 0 M0 -8 L0 8" stroke="#c9d3dc" strokeWidth="2.5" />
                </g>
              </g>
            ))}
            <path className="a-puff" d="M8 120 a6 6 0 1 0 1 0" fill="#fff" stroke={INK} strokeWidth="1.5" />
          </>
        );
        break;
      case 'party':
        content = (
          <>
            <g opacity=".35">
              <path d="M40 22 L0 150 L40 150 Z" fill="#ffd449" />
              <path d="M40 22 L120 150 L160 150 Z" fill="#f9b8d0" />
              <path d="M40 22 L200 100 L200 130 Z" fill="#9fd3f0" />
            </g>
            <path d="M40 0 L40 10" stroke={INK} strokeWidth="2" />
            <g transform="translate(40 22)">
              <g className="a-spin">
                <circle r="12" fill="#c9d3dc" stroke={INK} strokeWidth="2.5" />
                <path d="M-12 0 L12 0 M0 -12 L0 12 M-9 -8 L9 8 M-9 8 L9 -8" stroke="#fff" strokeWidth="1.5" />
              </g>
            </g>
            <rect x="0" y="136" width="200" height="14" fill="#7a4fd0" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={i * 40} y="136" width="20" height="14" fill="#ffd449" opacity=".7" />
            ))}
            <g transform="translate(100 0)">
              <g className="a-sway">
                <Body
                  avatar={avatar}
                  mood={mood}
                  arms={
                    <>
                      <Arm d="M-14 90 Q-30 82 -32 62" hand={[-32, 60]} skin={skin} />
                      <Arm d="M14 90 Q30 84 30 66" hand={[30, 64]} skin={skin} />
                    </>
                  }
                />
              </g>
              {[[46, 70], [-50, 80], [56, 100]].map(([x, y], i) => (
                <g key={i} className={`a-note d${i + 1}`}>
                  <path d={`M${x} ${y} L${x} ${y - 16} L${x + 8} ${y - 18}`} stroke={INK} strokeWidth="2" fill="none" />
                  <ellipse cx={x - 3} cy={y} rx="4" ry="3" fill={INK} />
                </g>
              ))}
            </g>
            <Sparkle x={170} y={30} c="#ffd449" />
            <Sparkle x={150} y={60} s={0.7} c="#f9b8d0" cls="a-twinkle d2" />
          </>
        );
        break;
      case 'chores':
        content = (
          <>
            <g opacity=".5" stroke={INK} strokeWidth="1.5" fill="none">
              <path d="M150 20 L190 20 M155 20 L155 50 M185 20 L185 50" />
              <rect x="150" y="30" width="12" height="16" fill="#fff" />
              <rect x="172" y="30" width="12" height="16" fill="#ffd449" />
            </g>
            <rect x="0" y="138" width="200" height="12" fill="#8fd2ad" />
            <g transform="translate(100 0)">
              <g className="a-bob">
                <Body
                  avatar={avatar}
                  mood={mood}
                  arms={
                    <>
                      <rect x="-42" y="104" width="22" height="26" rx="2" fill="#f2c36b" stroke={INK} strokeWidth="2.2" />
                      <path d="M-38 104 L-34 86 M-30 104 Q-26 92 -22 90" stroke={INK} strokeWidth="2" fill="#2c9a63" />
                      <path d="M-28 106 L-28 96 Q-24 92 -22 98" fill="#2c9a63" stroke={INK} strokeWidth="1.8" />
                      <Arm d="M-14 92 Q-22 100 -26 106" hand={[-26, 106]} skin={skin} />
                    </>
                  }
                />
              </g>
              <g className="a-sway">
                <path d="M30 76 L44 132" stroke="#a5632f" strokeWidth="4" strokeLinecap="round" />
                <path d="M34 128 L56 128 L58 142 L32 142 Z" fill="#ffd449" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M38 132 L37 142 M45 132 L45 142 M52 132 L53 142" stroke={INK} strokeWidth="1.3" />
              </g>
              <Arm d="M14 92 Q26 96 34 92" hand={[34, 92]} skin={skin} />
              <circle className="a-puff" cx="62" cy="138" r="5" fill="#fff" stroke={INK} strokeWidth="1.3" />
              <circle className="a-puff d2" cx="70" cy="132" r="4" fill="#fff" stroke={INK} strokeWidth="1.3" />
            </g>
            <Sparkle x={30} y={30} s={0.8} />
          </>
        );
        break;
      case 'creative':
        content = (
          <>
            <path d="M158 52 L148 140 M182 52 L192 140 M170 52 L170 140" stroke="#a5632f" strokeWidth="3" />
            <rect x="140" y="30" width="56" height="60" fill="#fff" stroke={INK} strokeWidth="2.5" />
            <circle cx="158" cy="52" r="9" fill="#f9b8d0" />
            <path d="M146 80 Q162 60 178 74 Q186 80 192 70" stroke="#5fb2e0" strokeWidth="5" fill="none" strokeLinecap="round" />
            <circle cx="182" cy="46" r="6" fill="#ffd449" />
            <rect x="0" y="138" width="200" height="12" fill="#c94f8d" />
            <g transform="translate(90 0)">
              <g className="a-bob">
                <Body
                  avatar={avatar}
                  mood={mood}
                  arms={
                    <>
                      <ellipse cx="-30" cy="108" rx="13" ry="8" fill="#f2c36b" stroke={INK} strokeWidth="2" />
                      <circle cx="-34" cy="106" r="2.5" fill="#f0563a" />
                      <circle cx="-27" cy="104" r="2.5" fill="#5fb2e0" />
                      <circle cx="-24" cy="110" r="2.5" fill="#2c9a63" />
                      <Arm d="M-14 92 Q-20 104 -22 108" hand={[-22, 108]} skin={skin} />
                    </>
                  }
                />
              </g>
              <g className="a-type">
                <Arm d="M14 92 Q28 92 36 80" hand={[36, 80]} skin={skin} />
                <path d="M36 82 L52 60" stroke="#a5632f" strokeWidth="3" strokeLinecap="round" />
                <circle cx="53" cy="58" r="3" fill="#f0563a" stroke={INK} strokeWidth="1.3" />
              </g>
            </g>
            <Sparkle x={132} y={24} s={0.7} c="#ffd449" />
            <Sparkle x={20} y={40} s={0.6} c="#cdb8f2" cls="a-twinkle d3" />
          </>
        );
        break;
      case 'sleep':
        content = (
          <>
            <rect x="0" y="0" width="200" height="150" fill="#4a5bc2" opacity=".25" />
            <path d="M170 18 A16 16 0 1 0 184 40 A12 12 0 1 1 170 18 Z" fill="#fff0b8" stroke={INK} strokeWidth="2" />
            <Sparkle x={140} y={22} s={0.6} c="#fff0b8" />
            <Sparkle x={30} y={20} s={0.5} c="#fff0b8" cls="a-twinkle d2" />
            <rect x="14" y="110" width="176" height="30" rx="6" fill="#a5632f" stroke={INK} strokeWidth="2.5" />
            <rect x="20" y="88" width="50" height="22" rx="10" fill="#fff" stroke={INK} strokeWidth="2.5" />
            <g transform="translate(50 86) rotate(-12)">
              <Head avatar={avatar} mood="sleep" />
            </g>
            <g className="a-breathe">
              <path d="M58 98 Q70 84 110 88 Q160 86 184 96 L186 124 L58 124 Z" fill={avatar.outfitColor} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M76 96 L80 124 M100 90 L104 124 M124 90 L128 124 M148 90 L152 124" stroke={INK} strokeWidth="1.3" opacity=".35" />
            </g>
            {[0, 1, 2].map((i) => (
              <text key={i} className={`a-zzz d${i * 2 + 1}`} x={70 + i * 4} y={60} fontFamily="Bangers" fontSize={14 + i * 4} fill="#fff" stroke={INK} strokeWidth="1">
                Z
              </text>
            ))}
          </>
        );
        break;
      case 'pet':
        content = (
          <>
            <path d="M0 120 Q50 108 100 118 Q150 128 200 116 L200 150 L0 150 Z" fill="#9ccc6a" stroke={INK} strokeWidth="2" />
            <circle cx="170" cy="28" r="12" fill="#ffd449" stroke={INK} strokeWidth="2" />
            <g transform="translate(72 0)">
              <g className="a-bob">
                <Body
                  avatar={avatar}
                  mood={mood}
                  arms={
                    <>
                      <Arm d="M-14 92 Q-24 104 -20 114" hand={[-20, 114]} skin={skin} />
                      <Arm d="M14 92 Q24 100 30 106" hand={[30, 106]} skin={skin} />
                    </>
                  }
                />
              </g>
              <path d="M32 106 Q56 130 74 112" stroke="#f0563a" strokeWidth="2" fill="none" />
            </g>
            <g transform="translate(150 118)">
              <g className="a-bob-big">
                <path className="a-wag" d="M18 -4 Q28 -14 26 -24" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
                <path className="a-wag" d="M18 -4 Q28 -14 26 -24" stroke="#f2c36b" strokeWidth="2" fill="none" strokeLinecap="round" />
                <ellipse cx="2" cy="0" rx="20" ry="11" fill="#f2c36b" stroke={INK} strokeWidth="2.5" />
                <path d="M-12 8 L-12 20 M-4 8 L-4 20 M8 8 L8 20 M14 8 L14 20" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="-20" cy="-10" r="11" fill="#f2c36b" stroke={INK} strokeWidth="2.5" />
                <path d="M-26 -18 Q-34 -12 -28 -2" fill="#a5632f" stroke={INK} strokeWidth="2" />
                <circle cx="-23" cy="-12" r="1.8" fill={INK} />
                <circle cx="-30" cy="-8" r="2.2" fill={INK} />
                <path d="M-26 -3 Q-24 2 -20 -1" fill="#f58cb8" stroke={INK} strokeWidth="1.3" />
                <path d="M-13 -4 L-11 3" stroke="#f0563a" strokeWidth="3" />
              </g>
            </g>
          </>
        );
        break;
      default:
        content = (
          <>
            <g opacity=".5">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <path key={i} d={`M100 75 L${100 + Math.cos((i / 8) * Math.PI * 2) * 160} ${75 + Math.sin((i / 8) * Math.PI * 2) * 160} L${100 + Math.cos(((i + 0.4) / 8) * Math.PI * 2) * 160} ${75 + Math.sin(((i + 0.4) / 8) * Math.PI * 2) * 160} Z`} fill="#fff" />
              ))}
            </g>
            <rect x="0" y="138" width="200" height="12" fill="#f2a516" />
            <g transform="translate(100 0)">
              <g className="a-bob">
                <Body
                  avatar={avatar}
                  mood={mood}
                  under={<path className="a-cape" d="M-14 86 L14 86 L32 132 Q0 140 -32 132 Z" fill="#f0563a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />}
                  arms={
                    <>
                      <path d="M0 96 L3 102 L9 102 L4 106 L6 112 L0 108 L-6 112 L-4 106 L-9 102 L-3 102 Z" fill="#ffd449" stroke={INK} strokeWidth="1.3" />
                      <Arm d="M-14 92 Q-26 102 -14 112" hand={[-14, 112]} skin={skin} />
                      <Arm d="M14 90 Q28 80 28 62" hand={[28, 60]} skin={skin} />
                    </>
                  }
                />
              </g>
            </g>
            <Sparkle x={150} y={36} c="#ffd449" />
            <Sparkle x={48} y={44} s={0.8} c="#fff" cls="a-twinkle d2" />
            <Sparkle x={160} y={100} s={0.6} c="#f9b8d0" cls="a-twinkle d3" />
          </>
        );
    }
  }

  return (
    <svg viewBox="0 0 200 150" className={`scene ${active ? 'is-active' : ''} ${className}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <pattern id={pid} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.1" fill={INK} opacity=".13" />
        </pattern>
      </defs>
      <rect width="200" height="150" fill={bg} />
      <rect width="200" height="150" fill={`url(#${pid})`} />
      {content}
    </svg>
  );
}

export function AvatarBadge({ avatar, size = 40, className = '' }: { avatar: Avatar; size?: number; className?: string }) {
  return (
    <svg viewBox="-28 -34 56 60" width={size} height={size} className={className} aria-hidden>
      <Head avatar={avatar} mood="smile" />
    </svg>
  );
}
