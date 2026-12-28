import { createContext, useContext, useRef, type ReactNode, type CSSProperties } from 'react'
import { BODY, FACE, MOUTH } from './paths'
import { COLORS, MARK_NAME, NO_TAG, PT_COLOR, TAGS, TAG_NAME, type Mark as MarkT, type Plan, type Task } from './mock'

const raw = import.meta.glob('../assets/icons/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const ICONS: Record<string, string> = {}
for (const k in raw) ICONS[k.split('/').pop()!.replace('.svg', '')] = raw[k]

export type Ctx = { id: string; st: any; go: (id: string, patch?: any) => void; set: (patch: any) => void; back: () => void; toast: (text: string, undo?: () => void) => void }
export const AppCtx = createContext<Ctx>(null as any)
export const useApp = () => useContext(AppCtx)

export function Icon({ name, size = 24, style }: { name: string; size?: number; style?: CSSProperties }) {
  return <span className="ic" style={{ width: size, height: size, ...style }} dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
}

export function Spot({ name, color = 'butter', size = 30 }: { name: 'flag' | 'box'; color?: string; size?: number }) {
  const c = COLORS[color], deep = '#' + [1, 3, 5].map(i => Math.round(parseInt(c.bean.slice(i, i + 2), 16) * 0.8 + parseInt('1C1B1D'.slice(i - 1, i + 1), 16) * 0.2).toString(16).padStart(2, '0')).join(''), ink = { stroke: '#1C1B1D', strokeWidth: 2.4, strokeLinecap: 'round' as const, fill: 'none' }, line = { stroke: '#1C1B1D', strokeWidth: 1.4, strokeLinejoin: 'round' as const }
  return (
    <svg className="spot" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {name === 'flag' ? <>
        <path d="M10 7.2C13.4 5 16.8 9.4 20.4 7.6 22.4 6.6 24.4 6.3 25.6 6.9 26.3 7.3 26.5 8 26.5 8.8V16.6C26.5 17.7 25.6 18.3 24.6 17.9 21 16.7 18 20.5 14.2 18.7 12.8 18.1 11.2 18.3 10 18.9Z" fill={c.bean} {...line} />
        <path d="M9 6.5V27" {...ink} /><circle cx="9" cy="5.4" r="2" fill="#1C1B1D" />
      </> : <>
        <rect x="6" y="13" width="20" height="14" rx="4" fill={c.bean} {...line} />
        <rect x="4" y="8" width="24" height="8" rx="3.4" fill={deep} {...line} />
        <path d="M13.6 21.4h4.8" {...ink} stroke={c.face} strokeWidth={2.2} />
      </>}
    </svg>
  )
}

const MARKS: Record<MarkT, ReactNode> = {
  todo: null,
  done: <circle cx="12" cy="12" r="7.6" />,
  partial: <path d="M12 4.6 L19.6 18.2 H4.4 Z" />,
  dropped: <path d="M6.6 6.6 L17.4 17.4 M17.4 6.6 L6.6 17.4" />,
  later: <path d="M4.6 12 H19 M13.4 6.4 L19 12 L13.4 17.6" />,
}
export function Mark({ kind, size = 24 }: { kind: MarkT; size?: number }) {
  return <svg className="mark" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={MARK_NAME[kind]} fill="none" stroke="#353436" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{MARKS[kind]}</svg>
}

const T = 'translate(50 60) rotate(8) scale(0.22) translate(-6.55 6.76)'
function Face({ face, color }: { face: string; color: string }) {
  const p = { stroke: color, strokeWidth: 3.4, fill: 'none', strokeLinecap: 'round' as const }
  if (face === 'happy') return <g fill={color}><path d="M33.2 54.5 Q37.4 48.6 41.6 54.5 M58.7 54.5 Q62.9 48.6 67.1 54.5" {...p} /><path d="M36.4 63.8 Q50 68.6 63.8 63.8 Q66.6 63.2 66.1 66 Q62.6 78 50 78.2 Q37.4 78 33.9 66 Q33.4 63.2 36.4 63.8 Z" /></g>
  if (face === 'eyesmile') return <g fill={color}><path d="M33.2 54.5 Q37.4 48.6 41.6 54.5 M58.7 54.5 Q62.9 48.6 67.1 54.5" {...p} /><path transform={T} d={MOUTH} /></g>
  if (face === 'sleepy') return <g fill={color}><path d="M33.4 53 Q37.4 57 41.4 53 M58.9 53 Q62.9 57 66.9 53" {...p} /><path transform={T} d={MOUTH} /></g>
  if (face === 'hello') return <g fill={color}><circle cx="37.4" cy="52.5" r="3.1" /><circle cx="62.9" cy="52.5" r="3.1" /><ellipse cx="50" cy="67.4" rx="4.4" ry="5" /></g>
  return <path transform={T} d={FACE} fill={color} />
}
const ARMS: Record<string, [string, string]> = {
  down: ['M8 72 Q0 78 -1 88', 'M91 74 Q99 80 100 90'],
  wave: ['M8 72 Q0 78 -1 88', 'M91 70 Q103 64 105 50'],
  up: ['M9 66 Q-2 58 -4 46', 'M91 66 Q102 58 104 46'],
  type: ['M9 74 Q14 90 28 94', 'M91 74 Q86 90 72 94'],
}
const COFFEE = '#6B4A3A'
const CUP = <g><path d="M10 -3.5a5 5 0 0 1 0 9" fill="none" stroke="#FFF" strokeWidth="3.2" strokeLinecap="round" /><path d="M-10 -8h20v6a10 10 0 0 1-10 10 10 10 0 0 1-10-10z" fill="#FFF" /><ellipse cy="-8" rx="10" ry="3.2" fill="#FFF" /><ellipse cy="-8" rx="7.8" ry="2.1" fill={COFFEE} /></g>
const TABLE = <g><rect x="-39.5" y="90" width="5" height="30" fill="#A4A3A5" /><rect x="-49" y="118" width="24" height="5" rx="2.5" fill="#A4A3A5" /><rect x="-60" y="84" width="46" height="7" rx="3.5" fill="#C9C8CA" /></g>
const SIP = { rest: 'M8 72 Q0 78 -1 88', reach: 'M8 72 Q-4 68 -14 75', mouth: 'M8 72 Q12 88 30 70' }
const KT = '0;.7;.76;.84;.9;.96;1'
const rug = (cx: number, rx: number) => <><ellipse cx={cx} cy="122" rx={rx + 16} ry="14" fill="#FFF" /><ellipse cx={cx} cy="122" rx={rx + 5} ry="10.6" fill="#E1E1E2" /><ellipse cx={cx} cy="122" rx={rx} ry="9.2" fill="#FFF" /></>
function Body({ color, face = 'smile', pose = 'down', table, sip, begin = '0s' }: { color: string; face?: string; pose?: string; table?: boolean; sip?: boolean; begin?: string }) {
  const c = COLORS[color], limb = { stroke: c.bean, strokeWidth: 8, fill: 'none', strokeLinecap: 'round' as const }
  const calm = typeof window === 'undefined' || location.search.includes('still') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const loop = { dur: '12s', begin, repeatCount: 'indefinite', keyTimes: KT }, live = sip && !calm
  return (
    <>
      {pose !== 'type' && <><path d="M38 110 L37 123" {...limb} /><path d="M62 110 L63 123" {...limb} /></>}
      <g className="bean-body">
        {!sip && <path d={ARMS[table ? 'down' : pose][0]} {...limb} />}<path className={pose === 'wave' ? 'arm-wave' : ''} d={ARMS[pose][1]} {...limb} />
        <path d={BODY} fill={c.bean} />
        {live ? <><g><animate attributeName="opacity" calcMode="discrete" {...loop} values="1;1;1;0;0;1;1" /><Face face={face} color={c.face} /></g><g opacity="0"><animate attributeName="opacity" calcMode="discrete" {...loop} values="0;0;0;1;1;0;0" /><Face face="sleepy" color={c.face} /></g></> : <Face face={face} color={c.face} />}
        {sip && <path d={SIP.rest} {...limb}>{live && <animate attributeName="d" {...loop} values={[SIP.rest, SIP.rest, SIP.reach, SIP.mouth, SIP.mouth, SIP.reach, SIP.rest].join(';')} />}</path>}
      </g>
      {sip && (
        <g transform="translate(-24 75)">
          {live && <animateTransform attributeName="transform" type="translate" {...loop} values="-24 75;-24 75;-24 75;40 62;40 62;-24 75;-24 75" />}
          <g>{live && <animateTransform attributeName="transform" type="rotate" {...loop} values="0;0;0;34;34;0;0" />}{CUP}</g>
        </g>
      )}
    </>
  )
}
export function Bean({ color = 'butter', face = 'smile', pose = 'down', size = 70, move = 'bob', coffee }: { color?: string; face?: string; pose?: string; size?: number; move?: string; coffee?: boolean }) {
  return (
    <svg className={'bean ' + move} width={coffee ? size * 1.87 : size} height={coffee ? size * 1.19 : size * 1.1} viewBox={coffee ? '-92 -4 224 143' : '-10 -4 120 132'} aria-hidden="true">
      {coffee && rug(20, 90)}{coffee && TABLE}
      <Body color={color} face={face} pose={pose} table={coffee} sip={coffee} />
    </svg>
  )
}
export function Visit({ host, guest, hostCoffee, guestCoffee, size = 68 }: { host: string; guest: string; hostCoffee?: boolean; guestCoffee?: boolean; size?: number }) {
  if (!hostCoffee) return <span className="two"><Bean color={guest} pose="wave" size={size} /><Bean color={host} size={size} /></span>
  return (
    <svg className="bean bob" width={size * 2.85} height={size * 1.19} viewBox="-208 -4 342 143" aria-hidden="true">
      {rug(-37, 150)}{TABLE}
      <g transform="translate(-74 0) scale(-1 1)"><Body color={guest} table sip={guestCoffee} begin="6s" /></g>
      <Body color={host} table sip />
    </svg>
  )
}
export function Ghost({ size = 24, width = 5 }: { size?: number; width?: number }) {
  return <svg className="av" width={size} height={size * 1.2} viewBox="-4 -4 108 128" aria-hidden="true"><path d={BODY} fill="none" stroke="#A4A3A5" strokeWidth={width} strokeLinecap="round" strokeDasharray={`${width * 2.2} ${width * 2.2}`} /><Face face="smile" color="#A4A3A5" /></svg>
}
export function Av({ color = 'butter', face = 'smile', size = 20 }: { color?: string; face?: string; size?: number }) {
  const c = COLORS[color]
  return <svg className="av" width={size} height={size * 1.2} viewBox="0 0 100 120" aria-hidden="true"><path d={BODY} fill={c.bean} /><Face face={face} color={c.face} /></svg>
}
export function Peanut({ a = 'butter', b = PT_COLOR, size = 16 }: { a?: string; b?: string; size?: number }) {
  const one = (k: string, t: string) => <g transform={t}><path d={BODY} fill={COLORS[k].bean} /><Face face="smile" color={COLORS[k].face} /></g>
  return <svg className="av" width={size} height={size * 0.86} viewBox="-6 -6 206 176" aria-hidden="true">{one(b, 'translate(86 6) rotate(-24 50 60)')}{one(a, 'translate(8 44) rotate(-24 50 60)')}</svg>
}
export function Avatar({ color, online, size = 40, face }: { color: string; online?: boolean; size?: number; face?: string }) {
  return <span className="avatar" style={{ width: size, height: size, background: COLORS[color].stage }}><Av color={color} face={face} size={size * 0.45} />{online && <i />}</span>
}

export function press(onTap?: () => void, onLong?: () => void) {
  const ref = useRef<any>({})
  return {
    onPointerDown: () => { ref.current.long = false; ref.current.t = setTimeout(() => { ref.current.long = true; onLong?.() }, 450) },
    onPointerUp: () => clearTimeout(ref.current.t),
    onPointerLeave: () => clearTimeout(ref.current.t),
    onClick: () => { if (!ref.current.long) onTap?.() },
    onContextMenu: (e: any) => { e.preventDefault(); clearTimeout(ref.current.t); ref.current.long = true; onLong?.() },
  }
}

export function Tag({ name }: { name?: string }) {
  return <span className="tag"><i style={{ background: (name && TAGS[name]) || NO_TAG }} />{(name && TAG_NAME[name]) || name || '태그 없음'}</span>
}
export function Toggle({ on, onClick, label }: { on: boolean; onClick?: () => void; label: string }) {
  return <button className={'toggle' + (on ? ' on' : '')} role="switch" aria-checked={on} aria-label={label} onClick={onClick}><i /></button>
}
export function Head({ title, right, onBack }: { title?: string; right?: ReactNode; onBack?: () => void }) {
  const { back } = useApp()
  return (
    <header className="head">
      <button className="ib" aria-label="뒤로" onClick={onBack || back}><Icon name="back" /></button>
      <h1>{title}</h1>
      {right}
    </header>
  )
}
export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="veil" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}><i className="grab" />{children}</div>
    </div>
  )
}
export function InputBar({ value, placeholder, onChange, onSend, onFocus, auto, face, onStock }: { value?: string; placeholder: string; onChange?: (v: string) => void; onSend?: () => void; onFocus?: () => void; auto?: boolean; face?: string; onStock?: () => void }) {
  const { st } = useApp()
  return (
    <div className="inputbar">
      {onStock && <button className="stock" aria-label="창고" onClick={onStock}><Spot name="box" color={st.color} /></button>}
      <form className={face ? 'bean' : ''} onSubmit={e => { e.preventDefault(); onSend?.() }}>
        {face && <Av color={face} size={28} />}
        <input aria-label="한 줄로 입력" placeholder={placeholder} value={value ?? ''} autoFocus={auto} readOnly={!onChange} onChange={e => onChange?.(e.target.value)} onFocus={onFocus} />
        <button className="send" aria-label="보내기"><Icon name="send" /></button>
      </form>
    </div>
  )
}
export function PlanRow({ p, me, onOpen }: { p: Plan; me: string; onOpen?: () => void }) {
  const El: any = onOpen ? 'button' : 'div'
  return (
    <El className={'plan' + (p.tag ? ' tagged' : '')} onClick={onOpen} style={p.tag ? { '--tag': TAGS[p.tag] || NO_TAG } as any : undefined}>
      <time>{p.t || '종일'}{(p.end || p.days) && <small>{p.end ? '~' + p.end : p.days}</small>}</time><span className="tcol">{p.tag && <Tag name={p.tag} />}<span className="tt">{p.title}</span></span>
    </El>
  )
}
export function Box({ kind, tint, small }: { kind: MarkT; tint?: string; small?: boolean }) {
  return <span className={'box' + (small ? ' small' : '')} style={tint ? { background: COLORS[tint].stage, borderColor: COLORS[tint].bean } : undefined}><Mark kind={kind} size={small ? 16 : 20} /></span>
}
export const PICKS: MarkT[] = ['done', 'partial', 'later', 'dropped']
export function TaskRow({ t, me, tint, onTap, onLong, onPick, onOpen, right, children }: { t: Task; me: string; tint?: string; onTap?: () => void; onLong?: () => void; onPick?: (m: MarkT) => void; onOpen?: () => void; right?: ReactNode; children?: ReactNode }) {
  const dim = t.mark === 'done' || t.mark === 'dropped', p = press(onTap, onLong)
  return (
    <>
      <div className={'task' + (t.tag ? ' tagged' : '')} style={t.tag ? { '--tag': TAGS[t.tag] || NO_TAG } as any : undefined}>
        <button className="mk" aria-label={MARK_NAME[t.mark] + ' 표시'} disabled={!onTap} {...p} onClick={e => { e.stopPropagation(); p.onClick() }}><Box kind={t.mark} tint={tint && (t.together || t.from) ? tint : undefined} /></button>
        <button className={'title' + (dim ? ' dim' : '')} disabled={!onOpen} onClick={onOpen} aria-label={t.title}>
          <span className="tcol">{t.tag && <Tag name={t.tag} />}<span className="tline">{t.secret && <Icon name="lock" size={15} />}<span className="tt">{t.step || t.title}</span></span></span>
        </button>
        {right ?? (<>{t.react && tint && <span className="rx-on" style={{ background: COLORS[tint].stage }}><Av color={tint} face={t.react} size={18} /></span>}{t.step ? null : t.due ? <span className="meta">{t.due}</span> : t.laterTo ? <span className="meta">{t.laterTo}</span> : t.alarm ? <span className="meta">{t.remind !== 'off' && <Icon name="bell" size={14} />}{t.alarm}</span> : null}</>)}
      </div>
      {onPick && <div className="pickwrap"><div className="mk-pick" onClick={e => e.stopPropagation()}>{PICKS.map(m => <button key={m} aria-label={MARK_NAME[m]} className={t.mark === m ? 'on' : ''} onClick={() => onPick(m)}><Mark kind={m} size={22} /></button>)}</div></div>}
      {children}
    </>
  )
}
export function Chart({ data, tags, labels, h = 150 }: { data: number[][]; tags: string[]; labels: [number, string][]; h?: number }) {
  const n = data[0].length, W = 318, x = (i: number) => (i * W) / (n - 1)
  const top = Math.max(...data[0].map((_, i) => data.reduce((s, r) => s + r[i], 0))), u = (h - 14) / top
  let base = data[0].map(() => h)
  return (
    <svg className="chart" width="100%" viewBox={`0 0 ${W} ${h + 22}`} role="img" aria-label="태그별로 한 일의 양">
      {data.map((row, k) => {
        const up = row.map((v, i) => base[i] - v * u)
        const pts = [...up.map((y, i) => `${x(i).toFixed(1)},${y.toFixed(1)}`), ...base.map((y, i) => `${x(i).toFixed(1)},${y.toFixed(1)}`).reverse()].join(' ')
        base = up
        return <polygon key={k} points={pts} fill={TAGS[tags[k]] || NO_TAG} />
      })}
      {labels.map(([i, s]) => <text key={s} x={x(i)} y={h + 16} fontSize="12" fill="#666567" textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{s}</text>)}
    </svg>
  )
}
export function Legend({ tags }: { tags: string[] }) {
  return <div className="legend">{[...tags].map(t => <span key={t}><i style={{ background: TAGS[t] || NO_TAG }} />{TAG_NAME[t] || t || '태그 없음'}</span>)}</div>
}
