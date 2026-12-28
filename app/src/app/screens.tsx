import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AppCtx, Av, Avatar, Bean, Box, Chart, Ghost, Head, Icon, InputBar, Legend, Mark, Peanut, PICKS, PlanRow, Sheet, Spot, Tag, TaskRow, Toggle, Visit, press, useApp } from './ui'
import { COLORS, DAYS, DAY_TIMES, DONE_BY, FREE, GOALS, NO_TAG, PALETTE, TAG_NAME, DOW, MARK_NAME, ME, MINE, ORDER, PLANS, PT, PT_COLOR, PT_DAYS, PT_PAID, PT_PLANS, PT_TALK, PT_TASKS, SERIES, TAGS, TALK, TIMES, TODAY, WEEK, dayName, dow, type Goal, type Mark as MarkT, type Plan, type Task } from './mock'
import { BODY } from './paths'

const DAY_IDS = ['08-first', '09-today', '27-month', '10-today-scrolled', '13-input', '14-input-sent', '15-saved', '18-pick', '19-later', '23-past', '16-stored', '22-split-ask', '24-all-done', '32-request', '34-rest', '37-morning', '42-coffee']
export const FAMILY: Record<string, string> = {
  ...Object.fromEntries(DAY_IDS.map(k => [k, 'day'])),
  '20-detail': 'detail', '21-tag': 'detail', '25-storage': 'storage', '26-storage-item': 'storage',
  '39-settings': 'settings', '40-disconnect': 'settings',
}

const PLAN_REPLY = '응, 금요일 18:00에 기획서 마감을 넣고 오늘부터 매일 할 일에 보여 줄게. 다른 것도 있어?'
const PLAN_SAVED = '기획서 정리를 할 일에 넣었어. 금요일까지 매일 보여 주고, 금요일 일정엔 ‘기획서 마감’도 넣었어.'
const did = (t: Task) => t.mark === 'done' || t.mark === 'partial'
const put = (storage: any[], tag: string | undefined, item: string) => (storage.some(g => g.tag === (tag || '')) ? storage.map(g => (g.tag === (tag || '') ? { ...g, items: [...g.items, item] } : g)) : [...storage, { tag: tag || '', items: [item] }])
const patchTask = (st: any, id: string, p: Partial<Task>) => st.tasks.map((t: Task) => (t.id === id ? { ...t, ...p } : t))

function Step({ n, title, onBack }: { n?: string; title: string; onBack?: () => void }) {
  return <>{onBack ? <Head onBack={onBack} /> : <div className="stepbar">시작하기 {n}</div>}<h1 className="page">{title}</h1></>
}
function Foot({ children }: { children: ReactNode }) {
  return <div className="foot">{children}</div>
}

function Login() {
  const { go } = useApp()
  return (
    <div className="center-col">
      <div className="login-top"><Bean size={144} pose="wave" /><h1 className="logo">땅콩</h1></div>
      <Foot>
        <button className="btn line" onClick={() => go('02-name')}><img src="./apple.svg" alt="" width="20" height="20" />Apple로 계속하기</button>
        <button className="btn line" onClick={() => go('02-name')}><img src="./google.svg" alt="" width="20" height="20" />Google로 계속하기</button>
      </Foot>
    </div>
  )
}
function Name() {
  const { st, go } = useApp(), next = () => go(st.fromSettings ? '39-settings' : '03-color', { fromSettings: false })
  return (
    <>
      <Step n={st.fromSettings ? undefined : '1/4'} title="내 땅콩 이름을 지어 주세요" onBack={st.fromSettings ? next : undefined} />
      <div className="namebean"><Bean color={st.color} size={96} pose="wave" /></div>
      <div className="pad"><input className="field big" aria-label="땅콩 이름" defaultValue={ME} />{!st.fromSettings && <p className="hint">설정에서 언제든 바꿀 수 있어요.</p>}</div>
      <Foot><button className="btn dark" onClick={next}>{st.fromSettings ? '저장' : '다음'}</button></Foot>
    </>
  )
}
function Color() {
  const { st, go, set } = useApp()
  const shown = st.tryColor || st.color, locked = !st.paid && !FREE.includes(shown), home = st.fromSettings ? '39-settings' : '04-times'
  return (
    <>
      <Step n="2/4" title="내 땅콩 색을 골라 주세요" onBack={st.fromSettings ? () => go('39-settings', { fromSettings: false, tryColor: '' }) : undefined} />
      <div className="stage tall" style={{ background: COLORS[shown].stage }}><div className="stand"><Bean color={shown} size={144} pose="wave" /><i style={{ background: COLORS[shown].bean }} /></div></div>
      <div className="swatches">
        {[...FREE, ...ORDER.filter(k => !FREE.includes(k))].map(k => (
          <button key={k} className={k === shown ? 'on' : ''} onClick={() => set(st.paid || FREE.includes(k) ? { color: k, tryColor: '' } : { tryColor: k })}><i style={{ background: COLORS[k].bean }}>{!st.paid && !FREE.includes(k) && <span><Icon name="lock" size={12} /></span>}</i>{COLORS[k].name}</button>
        ))}
      </div>
      <div className="pad"><p className="hint">{locked ? '자물쇠가 있는 색은 커피땅콩이 되면 고를 수 있어요.' : st.fromSettings ? '' : '설정에서 언제든 바꿀 수 있어요.'}</p></div>
      <Foot>{locked ? <button className="btn dark" onClick={() => go('41-pay', { payFrom: '03-color' })}>커피 마시고 {COLORS[shown].name} 쓰기</button>
        : <button className="btn dark" onClick={() => go(home, { fromSettings: false, tryColor: '' })}>{COLORS[shown].name}로 할게요</button>}</Foot>
    </>
  )
}
function TimeRows() {
  const { st, set } = useApp()
  return <>{DAY_TIMES.map(([k, name, def]) => <label key={k} className="row timerow"><span>{name}</span><input type="time" aria-label={name} value={st.times[k] || def} onChange={e => set({ times: { ...st.times, [k]: e.target.value } })} /></label>)}</>
}
function Times() {
  const { go } = useApp()
  return (
    <>
      <Step n="3/4" title="하루가 보통 어떻게 흘러가나요?" />
      <div className="scroll pad rows"><TimeRows /><p className="hint">‘나갈 때’, ‘집에 오면’, ‘자기 전에’ 같은 말을 이 시간으로 알아들어요. 설정에서 언제든 바꿀 수 있어요.</p></div>
      <Foot><button className="btn dark" onClick={() => go('05-connect')}>다음</button><button className="btn text" onClick={() => go('05-connect', { times: {} })}>나중에 정할게요</button></Foot>
    </>
  )
}
function Connect() {
  const { st, go, toast } = useApp()
  const next = (linked: boolean) => go(linked ? '06-connected' : '07-tutorial', { linked, step: 0 })
  return (
    <>
      <Step n="4/4" title="짝꿍과 연결할까요?" />
      <div className="pair"><Bean color={st.color} size={96} pose="wave" /><span className="ghost"><Bean color={PT_COLOR} size={96} move="" /></span></div>
      <div className="pad">
        {st.paid ? (
          <div className="card code">
            <p>내 초대 코드</p>
            <div><b>KONG 4821</b><button className="ib" aria-label="코드 복사" onClick={() => toast('코드를 복사했어요')}><Icon name="copy" /></button></div>
            <button className="btn dark mid" onClick={() => toast('초대 링크를 보냈어요')}>초대 링크 보내기</button>
          </div>
        ) : (
          <div className="card code">
            <p>내가 초대하기</p>
            <h3>커피땅콩이 되면 짝꿍을 초대할 수 있어요</h3>
            <button className="btn dark mid" onClick={() => go('41-pay', { payFrom: '05-connect' })}>알아보기</button>
          </div>
        )}
        <p className="label">짝꿍에게 코드를 받았다면 (무료)</p>
        <div className="join"><input className="field" aria-label="코드 입력" placeholder="코드 입력" /><button className="btn line mid" onClick={() => next(true)}>연결</button></div>
      </div>
      <Foot><button className="btn text" onClick={() => next(false)}>혼자 먼저 써 볼게요</button></Foot>
    </>
  )
}
function Connected() {
  const { st, go } = useApp()
  return (
    <div className="fill" style={{ background: COLORS[PT_COLOR].stage }}>
      <div className="hero"><h1>{PT}과 연결됐어요</h1><p>이제 두 땅콩이 함께해요</p></div>
      <div className="near"><Peanut a={st.color} size={220} /></div>
      <Foot><button className="btn dark" onClick={() => go('07-tutorial', { step: 0 })}>시작하기</button></Foot>
    </div>
  )
}
type Step = { title: string; sub?: string; r: number; find: (el: HTMLElement) => (Element | null)[] }
const row = (el: HTMLElement, i: number) => el.querySelectorAll('.body section:last-child .task')[i]
const TOUR = (linked: boolean, i: number): Step[] => [
  { title: '생각나는 대로 한 줄만 써요', sub: '일정과 할 일은 땅콩이 나눠 담아요', r: 32, find: el => [el.querySelector('.inputbar form')] },
  { title: '했으면 네모를 한 번 눌러요', r: 16, find: el => [row(el, i)] },
  { title: '길게 누르면 골라요', sub: PICKS.map(m => MARK_NAME[m]).join(' · '), r: 16, find: el => [row(el, i), el.querySelector('.mk-pick')] },
  { title: '땅콩을 누르면 한 말이 다 보여요', sub: '길게 누르면 오늘 하루 쉴 수 있어요', r: 28, find: el => [el.querySelector('.stage')] },
  { title: '목표는 여기', r: 30, find: el => [el.querySelector('.top button')] },
  { title: '나중에 할 일은 창고에', r: 30, find: el => [el.querySelector('.inputbar .stock')] },
  { title: linked ? '짝꿍 공간으로 놀러 가요' : '짝꿍은 여기서 초대해요', r: 30, find: el => [el.querySelector('.top button:last-child')] },
]
function Tutorial() {
  const app = useApp(), { st, go, set } = app
  const i = 0, list: Task[] = [...st.tasks.filter((t: Task) => t.mark === 'todo'), ...st.tasks.filter((t: Task) => t.mark !== 'todo')], steps = TOUR(st.linked, i)
  const n = Math.min(st.step || 0, steps.length - 1), s = steps[n], last = n === steps.length - 1
  const done = () => go(st.fromSettings ? '39-settings' : '08-first', { fromSettings: false })
  const root = useRef<HTMLDivElement>(null), [box, setBox] = useState<{ x: number; y: number; w: number; h: number; W: number; H: number } | null>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const el = root.current, scr = el?.parentElement
      if (!el || !scr) return
      const els = s.find(scr).filter(Boolean) as Element[]
      if (!els.length) return
      els[els.length - 1].scrollIntoView({ block: 'nearest' })
      const o = el.getBoundingClientRect(), k = o.width / el.offsetWidth || 1, rs = els.map(e => e.getBoundingClientRect())
      const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), r = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom))
      setBox({ x: (l - o.left) / k - 6, y: (t - o.top) / k - 6, w: (r - l) / k + 12, h: (b - t) / k + 12, W: el.offsetWidth, H: el.offsetHeight })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [n, st.linked])
  const under = { ...app, st: { ...st, tasks: list, plans: st.plans.slice(0, 1), visiting: false, cheer: false, cal: 'week', wk: 0, adding: '', picking: n === 2 ? list[i]?.id : '' }, go: () => {}, set: () => {}, toast: () => {} }
  const cx = box ? box.x + box.w / 2 : 0, up = box ? box.y + box.h / 2 < box.H / 2 : false
  const arrow = box && <svg className="coach-arrow" width="30" height="40" viewBox="0 0 30 40" style={{ marginLeft: Math.max(0, Math.min(box.W - 78, cx - 39)), transform: up ? undefined : 'scaleY(-1)' }} aria-hidden="true"><path d="M17 38C9 30 9 18 15 5M6 13 15 4l8 10" /></svg>
  return (
    <>
      <div className="under" inert><AppCtx.Provider value={under}><Day v="today" /></AppCtx.Provider></div>
      <div className="coach" ref={root}>
        {box && <div className="hole" style={{ left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: Math.min(s.r, box.h / 2) }} />}
        {box && (
          <div className="coach-say" style={up ? { top: box.y + box.h + 10 } : { bottom: box.H - box.y + 10 }}>
            {up && arrow}
            <div className="coach-text" key={n} style={{ textAlign: cx < 130 ? 'left' : cx > 260 ? 'right' : 'center' }}><h2>{s.title}</h2>{s.sub && <p>{s.sub}</p>}</div>
            <div className="coach-nav"><div className="dots">{steps.map((_, k) => <i key={k} className={k === n ? 'on' : ''} />)}</div><button className="skip" onClick={done}>건너뛰기</button><button className="next" onClick={() => (last ? done() : set({ step: n + 1 }))}>{last ? '시작하기' : '다음'}</button></div>
            {!up && arrow}
          </div>
        )}
      </div>
    </>
  )
}


function Talk() {
  const { st, set, back } = useApp()
  const pt = st.talkPt, key = pt ? 'ptTalk' : 'talk'
  const box = useRef<HTMLDivElement>(null), more: string[] = st[key] || []
  useEffect(() => { box.current?.scrollTo(0, 9999) }, [more.length])
  const send = () => { const x = (st.text || '').trim(); if (x) set(pt ? { text: '', ptTalk: [...more, x] } : { text: '', talk: [...more, x], tasks: [...st.tasks, { id: 'k' + st.tasks.length, title: x, mark: 'todo' }] }) }
  const c = pt ? PT_COLOR : st.color
  return (
    <div className="fill" style={{ background: COLORS[c].stage }}>
      <Head title={pt ? PT : ME} onBack={back} />
      <div className="chat scroll" ref={box}>
        {(pt ? PT_TALK : TALK).map(d => (
          <div key={d.day} className="turn"><p className="chatday">{d.day}</p>{d.turns.map(([who, x], i) => (who === 'me' ? <div key={i} className="mine">{x}</div> : <div key={i} className="ai"><Av color={c} size={26} /><div>{x}</div></div>))}</div>
        ))}
        {more.map((x, i) => <div key={i} className="turn"><div className="mine">{x}</div>{!pt && <div className="ai"><Av color={c} size={26} /><div>‘{x}’를 오늘 할 일에 넣었어.</div></div>}</div>)}
      </div>
      <InputBar face={pt ? undefined : st.color} placeholder={pt ? `${PT}에게 부탁하기 · 일정, 할 일` : '오늘은 무슨 일을 할까?'} value={st.text} onChange={text => set({ text })} onSend={send} />
    </div>
  )
}

const KEYS = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ']
function Keyboard() {
  return <div className="kbd" aria-hidden="true">{KEYS.map(r => <div key={r}>{[...r].map(k => <i key={k}>{k}</i>)}</div>)}<div><i className="fn" /><i className="space">스페이스</i><i className="fn" /></div></div>
}

function Later() {
  const { st, go, set, toast } = useApp()
  const d = st.later, t = st.tasks.find((x: Task) => x.id === st.sel), title = st.moving || t?.title
  const move = () => {
    const p: any = { moving: null }
    if (st.moving && d) p.storage = st.storage.map((g: any) => ({ ...g, items: g.items.filter((x: string) => x !== st.moving) }))
    else if (t && d) p.tasks = patchTask(st, t.id, { mark: 'later', laterTo: `12/${d}` })
    else if (t) { p.tasks = st.tasks.filter((x: Task) => x.id !== t.id); p.storage = put(st.storage, t.tag, t.title) }
    if (st.moving && !d) { go('25-storage', { moving: null }); return }
    go('09-today', p); toast(d ? `12월 ${d}일로 옮겼어요` : '창고에 넣어 뒀어요')
  }
  return (
    <Sheet onClose={() => go('09-today')}>
      <h2>언제 할까요?</h2><p className="sub">{title}</p>
      <div className="chips gap wrap">{([['내일', 18], ['이번 주말', 19], ['다음 주 ' + dow(TODAY) + '요일', TODAY + 7], ['날짜 없이', 0]] as [string, number][]).map(([s, v]) => <button key={s} className={'chip pick' + (d === v ? ' on' : '')} onClick={() => set({ later: v })}>{s}</button>)}</div>
      <h3>12월</h3>
      <div className="cal-head">{DOW.map(x => <span key={x}>{x}</span>)}</div>
      <div className="cal small"><span />{Array.from({ length: 31 }, (_, i) => i + 1).map(x => <button key={x} disabled={x < TODAY} className={x === d ? 'on' : x === TODAY ? 'today' : ''} onClick={() => set({ later: x })}>{x}</button>)}</div>
      <button className="btn dark" onClick={move}>{d ? `12월 ${d}일(${dow(d)})로 옮기기` : '창고에 두기'}</button>
    </Sheet>
  )
}

function Day({ v }: { v: string }) {
  const { st, go, set, toast, id } = useApp()
  const month = st.cal === 'month'
  const me = st.color, kb = v === 'input' || v === 'input-sent', small = v === 'today-scrolled'
  const day = v === 'past' ? st.day : v === 'morning' ? 18 : TODAY, live = day === TODAY, data = DAYS[day]
  const tasks: Task[] = (v === 'first' ? [] : live ? st.tasks : v === 'morning' ? data.tasks.map(t => (t.title === '기상' ? { ...t, mark: 'done' } : t)) : data.tasks).map((t: Task) => (st.linked ? t : { ...t, together: false, react: undefined }))
  const solo = <T extends { together?: boolean }>(xs: T[]) => (st.linked ? xs : xs.map(x => ({ ...x, together: false })))
  const mine = v === 'first' ? [] : [...MINE, ...Object.entries(DAYS).flatMap(([d, x]) => (+d === TODAY ? [] : days(+d, x.plans))), ...days(TODAY, st.plans)]
  const marks: Dots = { c: COLORS[me].bean, on: d => mine.includes(d) }
  const plans = solo([...(v === 'first' ? [] : live ? st.plans : data.plans)]).sort((a, b) => (a.t || '').localeCompare(b.t || ''))
  const real = tasks, count = real.filter(did).length, plan = tasks.find(t => t.id === 'plan')
  const stock = st.storage.some((g: any) => g.items.length), clear = v === 'today' && !real.some(t => t.mark === 'todo') && stock
  const record = !live && day < TODAY
  const listRef = useRef<HTMLDivElement>(null), stage = press(() => live && !kb && go('17-talk', { talkPt: false }), () => live && !kb && go('34-rest'))
  useEffect(() => { if (st.cheer) { const t = setTimeout(() => set({ cheer: false }), 1400); return () => clearTimeout(t) } }, [st.cheer])

  const asking = v === 'split-ask', askT: Task | undefined = asking ? st.tasks.find((t: Task) => t.id === st.sel) : undefined
  const say = ({
    first: '오늘은 아직 비어 있어. 아래에 한 줄로 적어 봐!', 'input-sent': st.reply || PLAN_REPLY, saved: st.savedSay || PLAN_SAVED,
    'split-ask': `‘${askT?.title}’이 사흘째 넘어왔어. 제일 먼저 할 작은 것 하나만 말해 줄래?`,

    request: `${PT}이 ‘충전기 챙기기’를 부탁했어. 집에 오는 19:00에 알려 줄게.`,
    morning: '좋은 아침! 10시에 팀 발표가 있어.', past: data?.say,
  } as any)[v] ?? (v !== 'today' ? null : clear ? (real.length ? '오늘 할 일은 다 했어. 창고에서 하나 꺼낼래?' : '오늘은 비어 있네. 창고에서 하나 꺼낼래?') : null) ?? (count ? `오늘 ${count}개 했어.` : '오늘은 뭐부터 해 볼까?')
  const face = st.cheer || kb || v === 'saved' ? 'happy' : v === 'first' ? 'sleepy' : v === 'morning' || v === 'request' ? 'hello' : 'smile'
  const pose = st.cheer ? 'up' : v === 'saved' || v === 'request' ? 'wave' : 'down'

  const accept = (ok: boolean) => { go('09-today', ok ? { tasks: [...st.tasks, { id: 'charger', title: '충전기 챙기기', mark: 'todo', alarm: '19:00', from: true }] } : undefined); toast(ok ? '오늘 할 일에 넣었어요' : '받지 않았어요') }
  const toToday = () => { go('09-today', { storage: st.storage.map((g: any) => ({ ...g, items: g.items.filter((x: string) => x !== st.savedItem) })), tasks: [...st.tasks, { id: 'i' + st.tasks.length, title: st.savedItem, mark: 'todo' }] }); toast('오늘 할 일에 넣었어요') }
  const toStock = () => { const t = st.tasks.find((x: Task) => x.id === st.savedId); if (t) { go('09-today', { tasks: st.tasks.filter((x: Task) => x.id !== t.id), storage: put(st.storage, t.tag, t.title) }); toast('창고에 넣어 뒀어요') } }
  const setStep = () => { const x = (st.stepText || '').trim(); if (!x || !askT) return; go('09-today', { stepText: '', tasks: patchTask(st, askT.id, { step: x }) }); toast('오늘은 이것 하나만 보여요') }
  const chips: [string, () => void][] = clear ? [['창고 보기', () => go('25-storage')]] : ({
    saved: st.savedTo === 'storage' ? [['창고 보기', () => go('25-storage')], ['오늘 하기', toToday]] : [...(st.savedPlan ? [['금요일 일정 보기', () => go('23-past', { day: 18 })]] : [['창고에 넣기', toStock]]), ['고치기', () => go('20-detail', { sel: st.savedId })]],
    'split-ask': [['괜찮아', () => go('09-today')]],

    request: [['받기', () => accept(true)], ['안 받기', () => accept(false)]],
  } as any)[v] || []
  const link: [string, () => void] | null = data?.link && v === 'past' ? [data.link, () => go('25-storage')] : null

  const send = () => {
    const text = (st.text || '').trim()
    if (!text) return
    if (/아이디어|언젠가|나중에/.test(text)) { go('14-input-sent', { text: '', before: st.tasks, beforeStorage: st.storage, storage: put(st.storage, '', text), savedTo: 'storage', savedItem: text, savedPlan: false, reply: `‘${text}’는 창고에 넣어 뒀어. 다른 것도 있어?`, savedSay: `‘${text}’는 창고에 넣어 뒀어.`, savedToast: '창고에 넣었어요' }); return }
    const isPlan = text.includes('기획서'), id = isPlan ? 'plan' : 'n' + st.tasks.length
    const fresh: Task = isPlan ? { ...st.tasks.find((t: Task) => t.id === 'plan'), mark: 'todo' } : { id, title: text, mark: 'todo' }
    const rest = st.tasks.filter((t: Task) => t.id !== id), at = rest.findIndex((t: Task) => t.mark !== 'done')
    go('14-input-sent', { text: '', before: st.tasks, beforeStorage: st.storage, savedTo: 'today', tasks: [...rest.slice(0, at), fresh, ...rest.slice(at)], savedId: id, savedPlan: isPlan,
      reply: isPlan ? PLAN_REPLY : `‘${text}’를 오늘 할 일에 넣었어. 다른 것도 있어?`, savedSay: isPlan ? PLAN_SAVED : `‘${text}’를 오늘 할 일에 넣었어.`, savedToast: isPlan ? '할 일 1개, 일정 1개를 저장했어요' : '할 일 1개를 저장했어요' })
  }
  const closeKb = () => kb && go(v === 'input-sent' ? '15-saved' : '09-today')
  const tap = (t: Task) => { const m: MarkT = t.mark === 'todo' ? 'done' : 'todo'; go('09-today', { picking: '', tasks: patchTask(st, t.id, { mark: m, laterTo: undefined }), cheer: m === 'done' }) }
  const pick = (t: Task, m: MarkT) => (m === 'later' ? go('19-later', { picking: '', sel: t.id, later: 18 }) : go('09-today', { picking: '', tasks: patchTask(st, t.id, { mark: m, laterTo: undefined }), cheer: m === 'done' }))

  const shown = v === 'morning' && !st.more ? real.slice(0, 3) : real
  const quick = st.adding === 'task' && (
    <form className="quick" onSubmit={e => { e.preventDefault(); const x = (st.quick || '').trim(); set(!x ? { adding: '' } : { quick: '', adding: '', tasks: [...st.tasks, { id: 'q' + st.tasks.length, title: x, mark: 'todo' }] }) }}>
      <input autoFocus aria-label="할 일 직접 쓰기" placeholder="할 일 직접 쓰기" value={st.quick || ''} onChange={e => set({ quick: e.target.value })} onBlur={() => !(st.quick || '').trim() && set({ adding: '' })} />
    </form>
  )
  return (
    <>
      <div className="scroll" onClick={() => { closeKb(); st.picking && set({ picking: '' }) }}>
        <Top day={v === 'morning' ? 18 : TODAY} />
        {small ? (
          <button className="stage mini" onClick={() => go('09-today')}><Av color={me} size={26} /><span>{count ? `오늘 ${count}개 했어` : '오늘 할 일'}</span></button>
        ) : (
          <div className={'stage' + (kb ? ' kb' : live ? ' tap' : '')} {...stage} onClick={e => { if (!(e.target as HTMLElement).closest('button')) stage.onClick() }}>
            <div className="bubble"><p>{say}</p>{link && <button onClick={link[1]}>{link[0]}</button>}</div>
            {chips.length > 0 && <div className="chips">{chips.map(([s, f]) => <button key={s} className="chip white" onClick={f}>{s}</button>)}</div>}
            <div className="stage-bean">{st.visiting && st.linked && v === 'today' ? <Visit host={me} guest={PT_COLOR} hostCoffee={st.paid} guestCoffee={PT_PAID} size={64} /> : <Bean color={me} face={face} pose={pose} size={68} move={st.cheer ? 'jump' : 'bob'} coffee={st.paid} />}</div>
          </div>
        )}
        <div className={'body' + (kb ? ' faded' : '')}>
          {small ? null : (
            <>
              <CalBar month={month} wk={st.wk} mo={st.mo} onMove={n => set(month ? { mo: st.mo + n } : { wk: st.wk + n })} onToday={() => go(month ? '27-month' : '09-today', { wk: 0, mo: 0 })}
                onPick={m => (m ? (v === 'today' ? go('27-month', { cal: 'month' }) : set({ cal: 'month' })) : id.endsWith('-month') ? go('09-today', { cal: 'week' }) : set({ cal: 'week' }))} />
              {month ? <Cal mo={st.mo} onMove={n => set({ mo: st.mo + n })} sel={day} marks={marks} onPick={d => (d === TODAY ? go('27-month') : DAYS[d] ? go('23-past', { day: d }) : toast('시연에서는 14~20일만 열려요'))} />
                : <WeekRow wk={st.wk} sel={day} marks={marks} onPick={d => (d === TODAY ? go('09-today') : go('23-past', { day: d }))} />}
            </>
          )}
          {record ? (
            <section><h2 className="daytitle">{dayName(day)} 기록</h2>{tasks.map(t => <TaskRow key={t.id} t={t} me={me} tint={PT_COLOR} />)}</section>
          ) : (
            <>
              {!small && (
                <section><div className="sec"><h2>일정</h2>{live && !kb && <button className="ib sm last" aria-label="일정 추가" onClick={() => go('11-new-plan', { np: null, adding: '' })}><Icon name="plus" size={20} /></button>}</div>
                  {plans.length ? plans.map(p => <PlanRow key={p.title} p={p} me={me} onOpen={live && !kb ? () => go('12-plan-detail', { np: { orig: p.title, title: p.title, multi: !!p.days, to: p.days ? parseInt(p.days.slice(1)) : 0, mode: !p.t ? 'all' : p.end ? 'range' : 'at', ...(p.t ? { t: p.t } : {}), ...(p.end ? { t2: p.end } : {}), tag: p.tag || '' } }) : undefined} />) : <div className="empty"><Av color={me} size={34} /><b>오늘 일정이 없어요</b></div>}
                </section>
              )}
              <section ref={listRef as any}><div className="sec"><h2>할 일</h2>{live && !kb && <button className="ib sm last" aria-label="할 일 추가" onClick={() => set({ adding: 'task', quick: '' })}><Icon name="plus" size={20} /></button>}</div>
                {quick}
                {!tasks.length && <div className="empty"><Av color={me} size={34} /><b>할 일이 없어요</b></div>}
                {shown.map(t => (
                  <TaskRow key={t.id} t={t} me={me} tint={PT_COLOR} onTap={live ? () => tap(t) : undefined} onLong={live ? () => set({ picking: t.id }) : undefined} onPick={live && st.picking === t.id ? m => pick(t, m) : undefined} onOpen={live ? () => (st.picking ? set({ picking: '' }) : go('20-detail', { sel: t.id })) : undefined} />
                ))}
                {shown.length < real.length && <button className="more" onClick={() => set({ more: true })}>{real.length - shown.length}개 더<Icon name="chevron-down" size={18} /></button>}
              </section>
            </>
          )}
        </div>
      </div>
      {v === 'saved' && <div className="toast fixed">{st.savedToast || '할 일 1개, 일정 1개를 저장했어요'}<button onClick={() => { go('09-today', st.before ? { tasks: st.before, storage: st.beforeStorage || st.storage } : undefined); toast('되돌렸어요') }}>되돌리기</button></div>}
      {asking ? <InputBar key={v} face={me} onStock={() => go('25-storage')} placeholder="먼저 할 작은 것 하나" value={st.stepText} onChange={stepText => set({ stepText })} onSend={setStep} /> : <InputBar key={kb ? 'kb' : 'idle'} face={me} onStock={kb ? undefined : () => go('25-storage')} placeholder="오늘은 무슨 일을 할까?" value={kb ? st.text : ''} auto={kb} onChange={kb ? text => set({ text }) : undefined} onSend={kb ? send : undefined} onFocus={kb ? undefined : () => go('13-input', { text: '' })} />}
      {kb && <Keyboard />}
      {v === 'later' && <Later />}
      {v === 'rest' && (
        <Sheet onClose={() => go('09-today')}>
          <div className="rest-ask"><Bean color={me} face="sleepy" size={96} move="breathe" /><h2>오늘 하루 쉴까요?</h2></div>
          <button className="btn dark" onClick={() => { go('35-rest-partner', { restDay: true }); toast(`${PT}에게는 이렇게 보여요`) }}>오늘 하루 쉬기</button>
          <button className="btn text" onClick={() => go('09-today')}>괜찮아요</button>
        </Sheet>
      )}
    </>
  )
}

function NewPlan() {
  const { st, go, set, toast } = useApp()
  const np = { orig: '', title: '', multi: false, from: TODAY, to: 0, mode: 'all', t: '14:00', t2: '15:00', tag: '', ...(st.np || {}) }
  const up = (p: any) => set({ np: { ...np, ...p } })
  const title = np.title.trim(), to = np.multi ? np.to : 0, name = (d: number) => `12월 ${d}일(${dow(d)})`
  const tapDay = (d: number) => up(np.multi && !np.to && d > np.from ? { to: d } : { from: d, to: 0 })
  const save = () => {
    const here = np.from <= TODAY && (to || np.from) >= TODAY
    const p = { title, t: np.mode === 'all' ? undefined : np.t, end: np.mode === 'range' ? np.t2 : undefined, days: to ? `~${to}일` : undefined, tag: np.tag || undefined }
    const rest = st.plans.filter((x: any) => x.title !== np.orig), was = st.plans.find((x: any) => x.title === np.orig)
    go('09-today', { np: null, plans: here ? [...rest, { ...was, ...p }] : rest })
    toast(np.orig ? '고쳤어요' : here ? '일정을 넣었어요' : `${name(np.from)} 일정에 넣었어요`)
  }
  const Pick = ({ k, items }: { k: string; items: [any, string][] }) => <div className="radios" role="radiogroup">{items.map(([val, s]) => <button key={s} role="radio" aria-checked={np[k] === val} className={np[k] === val ? 'on' : ''} onClick={() => up({ [k]: val })}><i />{s}</button>)}</div>
  return (
    <>
      <Head title={np.orig ? '일정' : '새 일정'} onBack={() => go('09-today', { np: null })} />
      <div className="scroll pad newplan">
        <input className="namefield" autoFocus={!np.orig} aria-label="일정 이름" placeholder="일정 이름" value={np.title} onChange={e => up({ title: e.target.value })} />
        <div className="npsec"><h3>날짜</h3><Pick k="multi" items={[[false, '하루'], [true, '여러 날']]} /></div>
        <p className="npline"><b>{name(np.from)}{to ? ` ~ ${name(to)}` : ''}</b>{np.multi && !to && '부터 · 끝나는 날을 눌러요'}</p>
        <div className="cal-head">{DOW.map(x => <span key={x}>{x}</span>)}</div>
        <div className="cal small"><span />{Array.from({ length: 31 }, (_, i) => i + 1).map(x => <button key={x} disabled={x < TODAY} className={x === np.from || x === to ? 'on' : to && x > np.from && x < to ? 'mid' : x === TODAY ? 'today' : ''} onClick={() => tapDay(x)}>{x}</button>)}</div>
        <div className="npsec"><h3>시간</h3><Pick k="mode" items={[['all', '종일'], ['at', '시각'], ['range', '구간']]} /></div>
        {np.mode !== 'all' && <div className="nptime"><input className="field small" type="time" aria-label="시작 시간" value={np.t} onChange={e => up({ t: e.target.value })} />{np.mode === 'range' && <><span>~</span><input className="field small" type="time" aria-label="끝 시간" value={np.t2} onChange={e => up({ t2: e.target.value })} /></>}</div>}
        <div className="npsec"><h3>태그</h3></div>
        <div className="chips wrap">{[...st.goals.map((g: Goal) => g.key), ''].map((k: string) => <button key={k} className={'chip pick' + (np.tag === k ? ' on' : '')} onClick={() => up({ tag: k })}>{k && <i style={{ background: TAGS[k] }} />}{TAG_NAME[k] || k || '태그 없음'}</button>)}</div>
      </div>
      {np.orig ? (
        <div className="two bottom">
          <button className="btn line sq" aria-label="삭제" onClick={() => { go('09-today', { np: null, plans: st.plans.filter((x: any) => x.title !== np.orig) }); toast('지웠어요') }}><Icon name="trash" style={{ color: '#D64545' }} /></button>
          <button className="btn dark" disabled={!title} onClick={save}>저장</button>
        </div>
      ) : <Foot><button className="btn dark" disabled={!title} onClick={save}>저장</button></Foot>}
    </>
  )
}
function Detail({ tagOpen }: { tagOpen?: boolean }) {
  const { st, go, set, toast } = useApp()
  const t: Task = st.tasks.find((x: Task) => x.id === st.sel) || st.tasks[2]
  const up = (p: Partial<Task>) => set({ tasks: patchTask(st, t.id, p) })

  const date = t.due ? '오늘 ~ 12월 18일(금)' : t.laterTo ? `12월 ${t.laterTo.slice(3)}일(${dow(+t.laterTo.slice(3))})` : t.repeat ? '오늘부터' : '오늘'
  const Row = ({ k, children, onClick }: { k: string; children?: ReactNode; onClick?: () => void }) => <button className="row" onClick={onClick}><span>{k}</span><b>{children}<Icon name="chevron-right" size={20} /></b></button>
  return (
    <>
      <Head onBack={() => go('09-today')} />
      <div className="scroll pad detail">
        <input className="namefield" aria-label="할 일 이름" placeholder="할 일 이름" value={t.title} onChange={e => up({ title: e.target.value })} />
        <textarea className="memofield" aria-label="메모" placeholder="메모" rows={3} value={t.memo || ''} onChange={e => up({ memo: e.target.value || undefined })} />
        <h3>오늘 먼저 할 걸음</h3>
        <input className="field small stepfield" aria-label="지금 할 걸음" placeholder="작은 것 하나 (안 써도 됨)" value={t.step || ''} onChange={e => up({ step: e.target.value || undefined })} />
        {t.steps && <div className="steps">{t.steps.map(x => <span key={x} className="dim"><Box kind="done" small />{x}</span>)}</div>}
        <div className="rows">
          <Row k="태그" onClick={() => go('21-tag')}>{t.tag ? <Tag name={t.tag} /> : '없음'}</Row>
          <Row k="날짜" onClick={() => go('19-later', { later: 18 })}>{date}</Row>
          <Row k="시간" onClick={() => set({ sheet: 'time' })}>{t.alarm || '없음'}</Row>
          <Row k="알림" onClick={() => (t.alarm ? set({ sheet: 'alarm' }) : toast('시간을 먼저 정해 주세요'))}>{!t.alarm || t.remind === 'off' ? '없음' : t.remind || '정각'}</Row>
          <Row k="반복" onClick={() => set({ sheet: 'repeat' })}>{t.repeat || '안 함'}</Row>
          {st.linked && <div className="row"><span>짝꿍과 함께</span><Toggle label="짝꿍과 함께" on={!!t.together} onClick={() => up({ together: !t.together })} /></div>}
          <div className="row"><span>비공개</span><Toggle label="비공개" on={!!t.secret} onClick={() => up({ secret: !t.secret })} /></div>
        </div>
      </div>
      <div className="two bottom">
        <button className="btn line sq" aria-label="삭제" onClick={() => { go('09-today', { tasks: st.tasks.filter((x: Task) => x.id !== t.id) }); toast('지웠어요') }}><Icon name="trash" style={{ color: '#D64545' }} /></button>
        <button className="btn dark" onClick={() => { go('09-today'); toast('저장했어요') }}>저장</button>
      </div>
      {st.sheet === 'time' && (
        <Sheet onClose={() => set({ sheet: '' })}>
          <h2>시간</h2><p className="sub">{t.title}</p>
          <div className="opts">
            <label className={t.alarm ? 'on' : ''}><span>시간 정하기</span><input type="time" aria-label="시간" value={/^\d\d:\d\d$/.test(t.alarm || '') ? t.alarm : ''} onChange={e => up({ alarm: e.target.value || undefined })} /></label>
            <button className={t.alarm ? '' : 'on'} onClick={() => { up({ alarm: undefined, remind: undefined }); set({ sheet: '' }) }}><span>시간 없음</span></button>
          </div>
          <button className="btn dark" onClick={() => set({ sheet: '' })}>확인</button>
        </Sheet>
      )}
      {st.sheet === 'alarm' && (
        <Sheet onClose={() => set({ sheet: '' })}>
          <h2>알림</h2><p className="sub">{t.title} · {t.alarm}</p>
          <div className="opts">{[['off', '없음'], ['', '정각'], ['5분 전', '5분 전'], ['10분 전', '10분 전'], ['30분 전', '30분 전'], ['1시간 전', '1시간 전']].map(([val, name]) => <button key={name} className={(t.remind || '') === val ? 'on' : ''} onClick={() => { up({ remind: val || undefined }); set({ sheet: '' }) }}><span>{name}</span></button>)}</div>
        </Sheet>
      )}
      {st.sheet === 'repeat' && (
        <Sheet onClose={() => set({ sheet: '' })}>
          <h2>반복</h2><p className="sub">{t.title}</p>
          <div className="opts">{[['', '안 함'], ['매일', '매일'], ['평일', '평일'], [`매주 ${dow(TODAY)}요일`, `매주 ${dow(TODAY)}요일`], ['주 3회', '주 3회']].map(([val, name]) => <button key={name} className={(t.repeat || '') === val ? 'on' : ''} onClick={() => { up({ repeat: val || undefined }); set({ sheet: '' }) }}><span>{name}</span></button>)}</div>
        </Sheet>
      )}
      {tagOpen && (
        <Sheet onClose={() => go('20-detail')}>
          <h2>태그</h2><p className="sub">{t.title}</p>
          <div className="chips gap wrap">{[...st.goals.map((g: Goal) => g.key), ''].map((k: string) => <button key={k} className={'chip pick' + ((t.tag || '') === k ? ' on' : '')} onClick={() => go('20-detail', { tasks: patchTask(st, t.id, { tag: k || undefined }) })}>{k && <i style={{ background: TAGS[k] }} />}{TAG_NAME[k] || k || '태그 없음'}</button>)}</div>
        </Sheet>
      )}
    </>
  )
}

function Storage({ open }: { open?: boolean }) {
  const { st, go, set, back, toast } = useApp()
  const drop = (name: string) => st.storage.map((g: any) => ({ ...g, items: g.items.filter((x: string) => x !== name) }))
  const groups = st.storage.filter((g: any) => g.items.length), rows = [groups.slice(0, 2), groups.slice(2)].filter(r => r.length)
  const tag = st.storage.find((g: any) => g.items.includes(st.item))?.tag
  return (
    <>
      <Head title="창고" onBack={back} />
      <div className="scroll pad">
        {rows.map((r, i) => (
          <div key={i} className="shelf">
            <div>{r.map((g: any) => (
              <div key={g.tag} className="bin" style={{ '--c': TAGS[g.tag] || '#ECEBEC' } as any}>
                <div>{g.items.map((x: string) => <button key={x} onClick={() => go('26-storage-item', { item: x })}>{x}</button>)}</div>
                <b>{TAG_NAME[g.tag] || g.tag || '태그 없음'}</b>
              </div>
            ))}</div>
            <i />
          </div>
        ))}
        {!rows.length && <div className="empty tall"><Av color={st.color} size={40} /><b>창고가 비었어요</b></div>}
      </div>
      <InputBar placeholder="생각나는 것 넣어 두기" value={st.idea} onChange={idea => set({ idea })} onSend={() => { const v = (st.idea || '').trim(); if (v) { set({ idea: '', storage: put(st.storage, '', v) }); toast('창고에 넣었어요') } }} />
      {open && st.item && (
        <Sheet onClose={() => go('25-storage')}>
          <Tag name={tag} /><h2>{st.item}</h2>
          <button className="btn dark" onClick={() => { go('09-today', { storage: drop(st.item), tasks: [...st.tasks, { id: 's' + st.tasks.length, title: st.item, mark: 'todo', tag: tag || undefined }] }); toast('오늘 할 일로 꺼냈어요') }}>오늘 하기</button>
          <button className="btn line" onClick={() => go('19-later', { moving: st.item, later: 18 })}>날짜 정하기</button>
          <button className="btn text" onClick={() => { go('25-storage', { storage: drop(st.item) }); toast('창고에서 비웠어요') }}>비우기</button>
        </Sheet>
      )}
    </>
  )
}

const cells = (mo: number) => {
  const first = new Date(2026, 11 + mo, 1), lead = (first.getDay() + 6) % 7, prev = new Date(2026, 11 + mo, 0).getDate(), n = new Date(2026, 12 + mo, 0).getDate()
  const xs = [...Array.from({ length: lead }, (_, i) => -(prev - lead + 1 + i)), ...Array.from({ length: n }, (_, i) => i + 1)]
  return [...xs, ...Array.from({ length: (7 - (xs.length % 7)) % 7 }, (_, i) => -(i + 1))]
}
const weekDays = (wk: number) => WEEK.map(d => new Date(2026, 11, d + wk * 7))
const weekLabel = (wk: number) => { const m = weekDays(wk)[0], f = (new Date(m.getFullYear(), m.getMonth(), 1).getDay() + 6) % 7; return `${m.getMonth() + 1}월 ${Math.ceil((m.getDate() + f) / 7)}주차` }
const monthLabel = (mo: number) => { const d = new Date(2026, 11 + mo, 1); return (d.getFullYear() !== 2026 ? d.getFullYear() + '년 ' : '') + (d.getMonth() + 1) + '월' }
function Top({ goals, day = TODAY }: { goals?: boolean; day?: number }) {
  const { st, go } = useApp()
  return (
    <header className="top">
      {goals ? <button className="swap" aria-label="오늘로" onClick={() => go('09-today')}><Av color={st.color} size={22} /></button> : <button className="swap" aria-label="목표" onClick={() => go('28-goals')}><Spot name="flag" color={st.color} /></button>}
      <b className="date">{dayName(day)}</b>
      {goals ? <button className="swap right" aria-label="설정" onClick={() => go('39-settings')}><Icon name="settings" size={22} /></button> : st.linked ? <button aria-label={`짝꿍 ${PT}의 공간`} onClick={() => go('30-partner')}><Avatar color={PT_COLOR} /></button> : <button className="ghostpt" aria-label="짝꿍 연결" onClick={() => go('33-no-partner')}><Ghost size={24} /></button>}
    </header>
  )
}
function CalBar({ month, wk, mo, onMove, onToday, onPick }: { month?: boolean; wk: number; mo: number; onMove: (n: number) => void; onToday: () => void; onPick: (month: boolean) => void }) {
  const unit = month ? '달' : '주'
  return (
    <div className="calbar">
      <div className="calnav">
        <button aria-label={`이전 ${unit}`} onClick={() => onMove(-1)}><Icon name="chevron-right" size={20} style={{ transform: 'rotate(180deg)' }} /></button>
        <b>{month ? monthLabel(mo) : weekLabel(wk)}</b>
        <button aria-label={`다음 ${unit}`} onClick={() => onMove(1)}><Icon name="chevron-right" size={20} /></button>
      </div>
      <button className="todaybtn" aria-label="오늘" onClick={onToday}><Icon name="calendar" size={18} /></button>
      <Seg month={month} onPick={onPick} />
    </div>
  )
}
function WeekRow({ wk, sel, marks, onPick }: { wk: number; sel: number; marks: Dots; onPick?: (d: number) => void }) {
  const { toast } = useApp()
  return (
    <nav className="week" aria-label={weekLabel(wk)}>
      {wk ? weekDays(wk).map((x, i) => <button key={i} aria-label={`${x.getMonth() + 1}월 ${x.getDate()}일`} onClick={() => toast('시연에서는 14~20일만 열려요')}><span>{dow(WEEK[i])}</span><b>{x.getDate()}</b><i /></button>)
        : WEEK.map(d => <button key={d} aria-label={dayName(d)} className={d === sel ? 'on' : ''} onClick={() => onPick?.(d)}><span>{dow(d)}</span><b>{d}</b><i style={marks.on(d) ? { background: marks.c } : undefined} /></button>)}
    </nav>
  )
}
type Dots = { c: string; on: (d: number) => boolean }
const days = (d0: number, plans: Plan[]) => plans.flatMap(p => { const to = p.days ? parseInt(p.days.slice(1)) : d0; return Array.from({ length: Math.max(to - d0, 0) + 1 }, (_, k) => d0 + k) })
const ptDays = [...Object.keys(PT_DAYS).map(Number), ...days(TODAY, PT_PLANS)]
const ptMarks: Dots = { c: COLORS[PT_COLOR].bean, on: d => ptDays.includes(d) }
function Cal({ mo = 0, onMove, sel, marks, onPick }: { mo?: number; onMove?: (n: number) => void; sel: number; marks: Dots; onPick: (d: number) => void }) {
  const { toast } = useApp(), d0 = useRef<any>(null), here = mo === 0
  return (
    <div className="calwrap" onPointerDown={e => { d0.current = e.clientX }} onPointerUp={e => { const dx = e.clientX - (d0.current ?? e.clientX); d0.current = null; if (Math.abs(dx) > 50) onMove?.(dx < 0 ? 1 : -1) }}>
      <div className="cal-head">{DOW.map(x => <span key={x}>{x}</span>)}</div>
      <div className="cal" key={mo}>
        {cells(mo).map((d, i) => (
          <button key={i} aria-label={d > 0 ? (here ? dayName(d) : `${monthLabel(mo)} ${d}일`) : undefined} disabled={d < 0} className={(d < 0 ? 'out' : here && d === TODAY ? 'today' : '') + (here && d === sel ? ' sel' : '')} onClick={() => (here ? onPick(d) : toast('시연에서는 14~20일만 열려요'))}>
            <span>{Math.abs(d)}</span><i style={here && d > 0 && marks.on(d) ? { background: marks.c } : undefined} />
          </button>
        ))}
      </div>
    </div>
  )
}
function Seg({ month, onPick }: { month?: boolean; onPick: (month: boolean) => void }) {
  return <div className="viewseg" role="tablist" aria-label="달력 보기">{['주간', '월간'].map((x, i) => <button key={x} role="tab" aria-selected={!!month === !!i} className={!!month === !!i ? 'on' : ''} onClick={() => !!month !== !!i && onPick(!!i)}>{x}</button>)}</div>
}

function Goals() {
  const { st, go, set } = useApp()
  const goals: Goal[] = st.goals, past: Goal[] = st.pastGoals, year = st.span === 'year'
  const tags = SERIES.tags.filter(t => !t || goals.some(g => g.key === t))
  const data = (year ? SERIES.year : SERIES.month.map(r => r.slice(0, 5))).filter((_, i) => tags.includes(SERIES.tags[i]))
  return (
    <>
      <div className="scroll">
        <Top goals />
        <div className="body">
          <section className="first">
            <div className="sec"><h2>지금 목표</h2>{goals.length < 5 && <button className="ib sm last" aria-label="목표 추가" onClick={() => go('29-goal-detail', { pastView: false, editGoal: -1, editing: true, draftGoal: null, warn: false })}><Icon name="plus" size={20} /></button>}</div>
            {goals.map((g, i) => (
              <button key={g.key} className="goalitem tagged" aria-label={`${g.tag} 목표 보기`} style={{ '--tag': g.color } as any} onClick={() => go('29-goal-detail', { pastView: false, editGoal: i, editing: false, draftGoal: null, warn: false })}>
                <b>{g.text}</b><p><Tag name={g.key} />{g.until && <span>{g.until}</span>}</p>
              </button>
            ))}
            {!goals.length && <div className="empty"><Av color={st.color} size={34} /><b>목표가 없어도 괜찮아요</b><span>해내고 싶은 일이 생기면 + 로 하나만 적어 봐요</span></div>}
            {goals.length >= 5 && <p className="hint">한 번에 다섯 개까지만 둘 수 있어요</p>}
          </section>
          <section>
            <div className="sec"><h2>한 일</h2><div className="viewseg tight" role="tablist" aria-label="그래프 기간">{['이번 달', '올해'].map((x, i) => <button key={x} role="tab" aria-selected={year === !!i} className={year === !!i ? 'on' : ''} onClick={() => set({ span: i ? 'year' : 'month' })}>{x}</button>)}</div></div>
            <Chart data={data} tags={tags} labels={year ? [[0, '1월'], [3, '4월'], [6, '7월'], [9, '10월'], [11, '12월']] : [[0, '1일'], [1, '5일'], [2, '9일'], [3, '13일'], [4, '지금']]} h={128} />
            <Legend tags={tags} />
          </section>
          {past.length > 0 && (
            <section>
              <div className="sec"><h2>지나온 목표</h2></div>
              {past.map((g, i) => (
                <button key={g.key} className="goalitem tagged gone" aria-label={`${g.tag} 지나온 목표 보기`} style={{ '--tag': g.color } as any} onClick={() => go('29-goal-detail', { pastView: true, editGoal: i, editing: false, draftGoal: null, warn: false })}>
                  <b>{g.text}</b><p><Tag name={g.key} /><span>{g.how === 'done' ? '완료' : '그만함'}</span></p>
                </button>
              ))}
            </section>
          )}
        </div>
      </div>
      <InputBar face={st.color} onStock={() => go('25-storage')} placeholder="오늘은 무슨 일을 할까?" onFocus={() => go('13-input', { text: '' })} />
    </>
  )
}

function GoalDetail() {
  const { st, go, set, toast } = useApp()
  const goals: Goal[] = st.goals, past: Goal[] = st.pastGoals, isPast = !!st.pastView, fresh = !isPast && st.editGoal < 0
  const used = goals.map(g => g.color), free = PALETTE.filter(c => !used.includes(c))
  const base: Goal = isPast ? past[st.editGoal] : fresh ? { key: 'n' + (goals.length + past.length), tag: '', text: '', color: free[0] || PALETTE[0] } : goals[st.editGoal]
  if (!base) return null
  const editing = !isPast && (st.editing || fresh), d: Goal = editing ? st.draftGoal || base : base
  const ok = !!d.text.trim() && !!d.tag.trim()
  const up = (p: Partial<Goal>) => set({ draftGoal: { ...d, ...p } })
  const off = { editing: false, draftGoal: null, warn: false }
  const start = () => set({ editing: true, draftGoal: base })
  const cancel = () => (fresh ? go('28-goals', off) : set(off))
  const save = () => { if (fresh) set({ ...off, goals: [...goals, d], editGoal: goals.length }); else set({ ...off, goals: goals.map(x => (x === base ? d : x)) }); toast(fresh ? '목표를 넣었어요' : '고쳤어요') }
  const leave = (how: 'done' | 'rest') => { go('28-goals', { goals: goals.filter(x => x !== base), pastGoals: [{ ...base, how }, ...past] }); toast(how === 'done' ? '완료했어요' : '그만했어요. 언제든 이어할 수 있어요') }
  const resume = () => {
    if (goals.length >= 5) return toast('지금 목표가 다섯 개예요')
    const color = used.includes(base.color) ? free[Math.floor(Math.random() * free.length)] || base.color : base.color
    set({ goals: [...goals, { ...base, how: undefined, color }], pastGoals: past.filter(x => x !== base), pastView: false, editGoal: goals.length }); toast('다시 이어가요')
  }
  const did = DONE_BY[base.key] || []
  const asks: Record<string, [string, string, string, () => void]> = {
    save: ['이대로 고칠까요?', '같은 목표로 이어져요. 지금까지 한 일의 태그 이름과 색도 함께 바뀌어요.', '고치기', save],
    rest: ['이 목표를 그만할까요?', '지나온 목표로 옮겨져요. 한 일은 그대로 남고, 언제든 이어할 수 있어요.', '그만하기', () => leave('rest')],
    done: ['이 목표를 완료할까요?', '지나온 목표로 옮겨져요. 완료한 목표는 다시 이어할 수 없어요.', '완료하기', () => leave('done')],
    resume: ['이 목표를 이어할까요?', used.includes(base.color) ? '지금 목표로 돌아와요. 같은 색을 쓰는 목표가 있어서 색은 다른 것으로 바뀌어요.' : '지금 목표로 돌아와요.', '이어하기', () => { set({ warn: false }); resume() }],
  }
  const ask = asks[st.warn]
  return (
    <>
      {editing
        ? <header className="head"><button className="ib" aria-label="닫기" onClick={cancel}><Icon name="close" /></button><h1>{fresh ? '새 목표' : '목표 고치기'}</h1></header>
        : <Head title="목표" onBack={() => go('28-goals', off)}  />}
      <div className="scroll pad">
        <div className={'goalcard' + (editing ? ' editing' : '')} style={{ '--tag': d.color } as any}>
          <dl>
            <div><dt>목표</dt><dd>{editing ? <input aria-label="목표" placeholder="해내고 싶은 일" autoFocus value={d.text} onChange={e => up({ text: e.target.value })} /> : <b>{d.text}</b>}</dd></div>
            <div><dt>태그</dt><dd>{editing ? (
              <>
                <div className="tagcolors">{PALETTE.map((c, k) => <button key={c} aria-label={`색 ${k + 1}`} className={c === d.color ? 'on' : ''} style={{ background: c }} onClick={() => up({ color: c })} />)}</div>
                <input aria-label="태그" placeholder="짧은 이름" value={d.tag} onChange={e => up({ tag: e.target.value })} />
              </>
            ) : <span className="tag"><i style={{ background: d.color }} />{d.tag}</span>}</dd></div>
            <div><dt>기간</dt><dd>{editing ? <input aria-label="기간" placeholder="없어도 돼요" value={d.until || ''} onChange={e => up({ until: e.target.value })} /> : d.until || '없음'}</dd></div>
          </dl>
        </div>
        <div className="acts">
          {editing ? <><button className="btn line mid" onClick={cancel}>취소</button><button className="btn dark mid" disabled={!ok} onClick={() => (fresh ? save() : set({ warn: 'save' }))}>저장</button></>
            : isPast ? (base.how === 'done' ? <button className="btn line mid" disabled>이미 완료한 목표예요</button> : <button className="btn dark mid" onClick={() => (goals.length >= 5 ? toast('지금 목표가 다섯 개예요') : set({ warn: 'resume' }))}>이어하기</button>)
            : <><button className="btn line mid" onClick={start}>수정하기</button><button className="btn line mid" onClick={() => set({ warn: 'rest' })}>그만하기</button><button className="btn dark mid" onClick={() => set({ warn: 'done' })}>완료</button></>}
        </div>
        {!editing && (
          <section className="didlist">
            <div className="sec"><h2>한 일</h2></div>
            {did.map(x => <div key={x.title} className="didrow"><i style={{ background: d.color }} /><b>{x.title}</b><time>{x.when}</time></div>)}
            {!did.length && <p className="hint">이 태그가 붙은 할 일을 끝내면 여기에 쌓여요</p>}
          </section>
        )}
      </div>
      {ask && (
        <Sheet onClose={() => set({ warn: false })}>
          <h2>{ask[0]}</h2>
          <p className="sheetp">{ask[1]}</p>
          <button className="btn dark" onClick={ask[3]}>{ask[2]}</button>
          <button className="btn text" onClick={() => set({ warn: false })}>돌아가기</button>
        </Sheet>
      )}
    </>
  )
}

const ptVars = { '--stage': COLORS[PT_COLOR].stage, '--bg': COLORS[PT_COLOR].bg } as any
function Partner({ sent }: { sent?: boolean }) {
  const { st, go, set, toast } = useApp()
  const me = st.color, n = PT_TASKS.filter(did).length
  const what = st.sentTitle || '우산 챙기기', psel = st.ptDay || TODAY, pplans = psel === TODAY ? PT_PLANS : PT_DAYS[psel] || []
  return (
    <div className="fill" style={ptVars}>
      <Head title={`${PT}의 공간`} onBack={() => go('09-today')}  />
      <div className="scroll">
        <div className={'stage tap' + (sent ? '' : ' visit')} onClick={() => go('17-talk', { talkPt: true })}>
          <div className="bubble"><p>{sent ? (st.sentGone ? '부탁을 취소했어.' : `${PT}에게 ‘${what}’를 부탁했어. 내일 08:00 알림도 붙였어.`) : `${ME}이 놀러 왔다!`}</p></div>
          <div className={sent ? 'stage-bean' : 'visitors'}><Visit host={PT_COLOR} guest={me} hostCoffee={PT_PAID} guestCoffee={st.paid} size={sent ? 60 : 88} /></div>
        </div>
        {sent ? (
          <div className="body">
            <h2 className="daytitle">{PT}에게 부탁한 것</h2>
            {!st.sentGone && (
              <div className="card white line">
                <p><Icon name="bell" size={16} />할 일 + 알림 · {PT}이 확인하는 중</p><h2>{what}</h2><p>내일(금) 08:00 알림</p>
                <div className="two"><button className="btn line mid" onClick={() => go('30-partner')}>고치기</button><button className="btn line mid" onClick={() => { set({ sentGone: true }); toast('부탁을 취소했어요') }}>부탁 취소</button></div>
              </div>
            )}
          </div>
        ) : (
          <div className="body">
            <CalBar month={st.ptMonth} wk={st.ptWk} mo={st.ptMo} onMove={n => set(st.ptMonth ? { ptMo: st.ptMo + n } : { ptWk: st.ptWk + n })} onToday={() => set({ ptDay: TODAY, ptWk: 0, ptMo: 0 })} onPick={m => set({ ptMonth: m, ptDay: TODAY })} />
            {st.ptMonth ? <Cal mo={st.ptMo} onMove={n => set({ ptMo: st.ptMo + n })} sel={psel} marks={ptMarks} onPick={d => set({ ptDay: d })} /> : <WeekRow wk={st.ptWk} sel={psel} marks={ptMarks} onPick={d => set({ ptDay: d })} />}
            <section><div className="sec"><h2>일정</h2></div>{pplans.length ? pplans.map(p => <PlanRow key={p.title} p={p} me={PT_COLOR} />) : <div className="empty"><b>일정이 없어요</b></div>}</section>
            {psel === TODAY && <>
            <section><div className="sec"><h2>할 일</h2></div>
              {PT_TASKS.map(t => {
                const my = st.tasks.find((x: Task) => x.id === 'study'), can = did(t) && !t.secret, f = st.rx[t.id]
                const right = <>{can && f && <span className="rx-on" style={{ background: COLORS[me].stage }}><Av color={me} face={f} size={18} /></span>}{t.together && <span className="meta"><Av color={me} size={14} />{my && did(my) ? '나도 했어' : '나 아직'}</span>}</>
                return (
                  <TaskRow key={t.id} t={t} me={PT_COLOR} tint={me} right={right} onOpen={can ? () => set({ rxOpen: st.rxOpen === t.id ? '' : t.id }) : undefined}>
                    {can && st.rxOpen === t.id && <div className="rx-pick">{['happy', 'eyesmile', 'hello', 'sleepy'].map(x => <button key={x} aria-label={x} className={f === x ? 'on' : ''} onClick={() => { const { [t.id]: had, ...rest } = st.rx; set({ rx: had === x ? rest : { ...rest, [t.id]: x }, rxOpen: '' }) }}><Av color={me} face={x} size={24} /></button>)}</div>}
                  </TaskRow>
                )
              })}
            </section>
            </>}
          </div>
        )}
      </div>
      <InputBar placeholder={`${PT}에게 부탁하기 · 일정, 할 일`} value={st.ask} onChange={ask => set({ ask })} onSend={() => go('31-partner-send', { ask: '', sentGone: false, sentTitle: (st.ask || '').trim() || '우산 챙기기' })} />
    </div>
  )
}
function NoPartner() {
  const { st, go } = useApp()
  return (
    <>
      <Head title="짝꿍" onBack={() => go('08-first')} />
      <div className="alone"><div className="duo"><Bean color={st.color} pose="wave" size={144} /><Ghost size={110} width={2} /></div><h2>짝꿍이 있으면</h2>
        <ul className="perks"><li><Peanut a={st.color} size={30} /><span>서로의 오늘이 보여요</span></li><li><Av color={PT_COLOR} face="happy" size={22} /><span>해낸 일을 응원해 줘요</span></li><li><Box kind="todo" tint={PT_COLOR} /><span>할 일을 서로 부탁할 수 있어요</span></li></ul>
      </div>
      <Foot><button className="btn dark" onClick={() => go(st.paid ? '05-connect' : '41-pay', { payFrom: '05-connect' })}>짝꿍 초대하기</button><button className="btn text" onClick={() => go('05-connect')}>받은 코드 입력하기 (무료)</button></Foot>
    </>
  )
}
function Pay() {
  const { st, go, toast } = useApp()
  const to = st.payFrom || '39-settings'
  return (
    <>
      <Head title={st.paid ? '커피땅콩' : '커피땅콩 되기'} onBack={() => go(to)} />
      <div className="scroll pad pay">
        <div className="sip"><Bean color={st.tryColor || st.color} face={st.paid ? 'happy' : 'smile'} size={96} move="" coffee /></div>
        <h2>{st.paid ? <>{ME}은 커피땅콩이에요</> : <>커피 마시고<br />커피땅콩이 돼요</>}</h2>
        <p className="label">커피땅콩 혜택</p>
        <div className="perk"><Peanut a={st.tryColor || st.color} size={64} /><div><b>짝꿍 초대</b><p>짝꿍을 내가 초대할 수 있어요. 짝꿍이 바뀌어도 다시 결제하지 않아요.</p></div></div>
        <div className="perk"><div className="dots">{ORDER.map(k => <i key={k} style={{ background: COLORS[k].bean }} />)}</div><div><b>땅콩 색 아홉 가지</b><p>버터, 우유, 블루베리 말고도 모든 색을 고를 수 있어요.</p></div></div>
        <div className="perk"><div className="wmini"><i /><i /><i className="w" /></div><div><b>위젯 더 보기</b><p>일정까지 보이는 큰 위젯과 짝꿍 위젯을 쓸 수 있어요.</p></div></div>
        <p className="hint">{st.paid ? '한 번 결제해서 계속 쓸 수 있어요. 짝꿍이 바뀌어도 그대로예요.' : '한 번만 결제하면 계속 커피땅콩이에요. 커피땅콩이 아니어도 혼자 쓰는 기능은 전부 쓸 수 있어요. 초대받은 코드로 연결하는 것도 무료예요.'}</p>
      </div>
      <Foot>{st.paid ? <button className="btn dark" onClick={() => go(to)}>확인</button> : <><button className="btn dark" onClick={() => { const c = st.tryColor; go(to, c ? { paid: true, color: c, tryColor: '' } : { paid: true }); toast('커피땅콩이 됐어요') }}>커피 마시기</button><button className="btn text" onClick={() => go(to)}>다음에 할게요</button></>}</Foot>
    </>
  )
}
function RestPartner() {
  const { st, go } = useApp()
  const c = COLORS[st.color].bean
  return (
    <>
      <Head title={`${ME}의 공간`} onBack={() => go('09-today')} />
      <div className="resting">
        <svg width="200" height="160" viewBox="-14 -24 170 136" role="img" aria-label="누워 있는 땅콩의 뒷모습" style={{ overflow: 'visible' }}>
          <ellipse cx="72" cy="104" rx="68" ry="6" fill="#1C1B1D" opacity=".06" />
          <g transform="translate(136 0) rotate(90)"><path d="M38 110 L37 123" stroke={c} strokeWidth="8" strokeLinecap="round" /><path d="M62 110 L63 123" stroke={c} strokeWidth="8" strokeLinecap="round" /><path d={BODY} fill={c} /></g>
          <path className="zz" d="M128 -2 Q134 -8 140 -2 M140 -14 Q145 -19 150 -14" stroke="#666567" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".6" />
        </svg>
        <h2>쉬는 날</h2>
      </div>
    </>
  )
}

function Alarm() {
  const { st, go, toast } = useApp()
  const d = DAYS[18]
  return (
    <div className="fill" style={{ background: 'var(--stage)' }}>
      <div className="alarm"><p>{dayName(18)}</p><h1>07:00</h1><span><Icon name="bell" size={18} />기상</span></div>
      <div className="alarm-mid">
        {st.linked && <div className="bubble"><small><Av color={PT_COLOR} size={12} />{PT}이 붙여준 알림</small><p>일어나! 오늘 발표 화이팅</p></div>}
        <div className="stand"><Bean color={st.color} face="sleepy" size={144} move="breathe" /><i style={{ background: COLORS[st.color].bean }} /></div>
      </div>
      <div className="card white today"><p>오늘은</p>{d.plans.map(p => <PlanRow key={p.title} p={p} me={st.color} />)}</div>
      <Foot><button className="btn dark" onClick={() => go('37-morning', { more: false })}>일어났어</button><button className="btn text" onClick={() => toast('5분 뒤에 다시 울려요')}>5분 뒤에 다시</button></Foot>
    </div>
  )
}
function Widget() {
  const { st, go } = useApp()
  const real: Task[] = st.tasks, todo = real.filter(t => t.mark === 'todo' && t.id !== 'wake'), goal: Goal | undefined = st.goals[0]
  const item = st.storage.flatMap((g: any) => g.items)[0], c = COLORS[st.color]
  return (
    <div className="fill lock">
      <div className="widgets">
        <button className="w sq" style={{ background: c.stage }} onClick={() => go('09-today')}><p>지금 하나</p><b>{todo[0] ? todo[0].step || todo[0].title : '다 했어요'}</b><Bean color={st.color} size={52} move="" /></button>
        <button className="w sq" style={{ background: COLORS[PT_COLOR].stage }} onClick={() => go('09-today')}><p>짝꿍</p><b>{PT}</b><em>오늘 {PT_TASKS.filter(did).length}개 했어</em><Bean color={PT_COLOR} size={52} move="" /></button>
        <button className="w wide" onClick={() => go('09-today')}><p><span>오늘 할 일</span></p>{todo.slice(0, 3).map(t => <div key={t.id}><Box kind={t.mark} small />{t.step || t.title}</div>)}</button>
        <button className="w talk" onClick={() => go('13-input')}><Av color={st.color} size={22} /><span>{ME}에게 말하기</span><i><Icon name="send" size={20} /></i></button>
        {goal && <button className="w sq" style={{ background: `color-mix(in srgb, ${goal.color} 28%, #FFF)` }} onClick={() => go('28-goals')}><p><Tag name={goal.key} /></p><b className="g">{goal.text}</b><em>오늘 1개 했어</em></button>}
        <button className="w sq" onClick={() => go('25-storage')}><p>창고에서 하나</p><b className="g">{item || '창고가 비었어요'}</b><Spot name="box" color={st.color} size={34} /></button>
      </div>
    </div>
  )
}
function LockWidget() {
  const { st, go } = useApp()
  return (
    <div className="fill lock">
      <div className="clock"><p>{dayName(TODAY)}</p><h1>9:41</h1></div>
      <div className="lw">
        <button className="o" aria-label="내 땅콩" onClick={() => go('09-today')}><Av color={st.color} size={26} /></button>
        <button className="r" onClick={() => go('09-today')}><p>다음 일정</p><b>19:00 {PT}과 저녁 식사</b></button>
        <button className="o" aria-label={`${ME}에게 말하기`} onClick={() => go('13-input')}><Icon name="send" size={22} /></button>
      </div>
      <div className="lw-foot"><button aria-label={`${ME}에게 말하기`} onClick={() => go('13-input')}><Av color={st.color} size={24} /></button><span>{ME}에게 말하기</span></div>
    </div>
  )
}
function Settings({ ask }: { ask?: boolean }) {
  const { st, go, set, toast } = useApp()
  const Row = ({ k, children, onClick }: { k: string; children?: ReactNode; onClick?: () => void }) => <button className="row" onClick={onClick}><span>{k}</span><b>{children}<Icon name="chevron-right" size={20} /></b></button>
  return (
    <>
      <Head title="설정" />
      <div className="scroll pad rows settings">
        <h3>나</h3>
        <Row k="내 땅콩 이름" onClick={() => go('02-name', { fromSettings: true })}>{ME}</Row>
        <Row k="내 땅콩 색" onClick={() => go('03-color', { fromSettings: true })}><Av color={st.color} size={18} />{COLORS[st.color].name}</Row>
        <h3>짝꿍</h3>
        {st.linked ? (
          <>
            <div className="row"><span>{PT}</span><b className="soft"><Av color={PT_COLOR} size={18} />연결됨</b></div>
            <div className="row"><span>짝꿍의 부탁 바로 넣기</span><Toggle label="바로 넣기" on={st.auto} onClick={() => set({ auto: !st.auto })} /></div>
            <div className="row two"><span>오늘 하루 쉬기<small>오늘은 짝꿍이 놀러 오거나 응원할 수 없어요</small></span><Toggle label="오늘 하루 쉬기" on={st.restDay} onClick={() => { set({ restDay: !st.restDay }); toast(st.restDay ? '쉬는 날을 풀었어요' : '오늘은 쉬는 날이에요') }} /></div>
            {st.restDay && <Row k="짝꿍에게 보이는 모습" onClick={() => go('35-rest-partner')} />}
          </>
        ) : <Row k="짝꿍 초대하기" onClick={() => go('05-connect')} />}
        <h3>커피땅콩</h3>
        {st.paid ? <Row k="커피땅콩" onClick={() => go('41-pay', { payFrom: '39-settings' })}>혜택 보기</Row> : <Row k="커피 마시기" onClick={() => go('41-pay', { payFrom: '39-settings' })}>짝꿍 초대 · 모든 색 · 위젯</Row>}
        <h3>하루 시간</h3>
        <TimeRows />
        <p className="hint">바꾼 뒤에 적는 것부터 적용돼요. 이미 적어 둔 것과 지난 것은 그대로예요.</p>
        <h3>시간 표현</h3>
        {TIMES.map(([k, v]) => <Row key={k} k={k} onClick={() => set({ sheet: k })}>{st.words[k] || v}</Row>)}
        <h3>그 밖에</h3>
        <Row k="사용법 다시 보기" onClick={() => go('07-tutorial', { step: 0, fromSettings: true })} />
        <Row k="로그아웃" onClick={() => { go('01-login'); toast('로그아웃했어요') }} />
        <Row k="탈퇴하기" onClick={() => set({ sheet: 'leave' })} />
        {st.linked && <button className="danger" onClick={() => go('40-disconnect')}>짝꿍 연결 해제</button>}
      </div>
      {TIMES.filter(([k]) => k === st.sheet).map(([k, v]) => {
        const [a, b] = (st.words[k] || v).split(' ~ '), put = (x: string, y: string) => set({ words: { ...st.words, [k]: `${x} ~ ${y}` } })
        return (
          <Sheet key={k} onClose={() => set({ sheet: '' })}>
            <h2>‘{k}’{k === '오후' ? '는' : '은'} 언제인가요?</h2><p className="sub">땅콩에게 ‘{k}에’라고 말하면 이 시간으로 알아들어요.</p>
            <div className="nptime wide"><input className="field" type="time" aria-label="시작" value={a} onChange={e => put(e.target.value || a, b)} /><span>~</span><input className="field" type="time" aria-label="끝" value={b === '24:00' ? '00:00' : b} onChange={e => put(a, e.target.value || b)} /></div>
            <button className="btn dark" onClick={() => set({ sheet: '' })}>확인</button>
          </Sheet>
        )
      })}
      {st.sheet === 'leave' && (
        <Sheet onClose={() => set({ sheet: '' })}>
          <h2>정말 탈퇴할까요?</h2><p className="sub long">적어 둔 일정, 할 일, 목표, 창고가 모두 지워지고 되돌릴 수 없어요.</p>
          <button className="btn dark danger-bg" onClick={() => { go('01-login', { sheet: '' }); toast('탈퇴했어요') }}>탈퇴하기</button>
          <button className="btn text" onClick={() => set({ sheet: '' })}>그대로 둘게요</button>
        </Sheet>
      )}
      {ask && (
        <Sheet onClose={() => go('39-settings')}>
          <h2>{PT}과 연결을 해제할까요?</h2><p className="sub long">함께한 일정은 남고, 주고받은 응원은 지워져요.</p>
          <button className="btn dark danger-bg" onClick={() => { go('09-today', { linked: false }); toast('연결을 해제했어요') }}>연결 해제</button>
          <button className="btn text" onClick={() => go('39-settings')}>그대로 둘게요</button>
        </Sheet>
      )}
    </>
  )
}

export function Screen({ id }: { id: string }) {
  const k = id.slice(3)
  if (FAMILY[id] === 'day') return <Day v={({ pick: 'today', 'all-done': 'today', stored: 'saved', month: 'today', coffee: 'today' } as any)[k] || k} />
  switch (k) {
    case 'login': return <Login />
    case 'name': return <Name />
    case 'color': return <Color />
    case 'times': return <Times />
    case 'connect': return <Connect />
    case 'connected': return <Connected />
    case 'tutorial': return <Tutorial />
    case 'new-plan': return <NewPlan />
    case 'plan-detail': return <NewPlan />
    case 'detail': return <Detail />
    case 'tag': return <Detail tagOpen />
    case 'talk': return <Talk />
    case 'storage': return <Storage />
    case 'storage-item': return <Storage open />
    case 'goals': return <Goals />
    case 'goal-detail': return <GoalDetail />

    case 'partner': return <Partner />
    case 'partner-send': return <Partner sent />
    case 'no-partner': return <NoPartner />
    case 'rest-partner': return <RestPartner />
    case 'alarm': return <Alarm />
    case 'widget': return <Widget />
    case 'lock-widget': return <LockWidget />
    case 'pay': return <Pay />
    case 'settings': return <Settings />
    case 'disconnect': return <Settings ask />
  }
  return null
}
