import { StrictMode, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { AppCtx } from './app/ui'
import { FAMILY, Screen } from './app/screens'
import { COLORS, GOALS, PAST_GOALS, PLANS, STORAGE, TAGS, TAG_NAME, TASKS } from './app/mock'
import { ALL, GROUPS, INFO } from './demo/screens'
import { SPEC } from './demo/spec'

const Lines = ({ t }: { t: string }) => <ul>{t.split('\n').map((x, i) => <li key={i}>{x}</li>)}</ul>

const DEFAULTS = {
  color: 'butter', linked: true, paid: false, restDay: false, tryColor: '', payFrom: '', tasks: TASKS, storage: STORAGE, sel: 'parcel', text: '', day: 16, later: 18, rx: { 'p-lc': 'eyesmile' }, rxOpen: '', np: null, stepText: '', picking: '', visiting: false, words: {}, talkPt: false, ptTalk: [], times: {}, wk: 0, mo: 0, ptWk: 0, ptMo: 0,
  auto: false, quiet: false, step: 0, chat: 0, said: [], goals: GOALS, pastGoals: PAST_GOALS, span: 'month', editGoal: 0, draftGoal: null, pastView: false, editing: false, warn: false, item: '경쟁 앱 조사', moving: null,
  more: false, cheer: false, fromSettings: false, kind: '할 일', editYear: false, ask: '', draft: '', sentGone: false, sentTitle: '', idea: '', quick: '', adding: '', plans: PLANS, sheet: '', talk: [], cal: 'week', ptMonth: false, ptDay: 0,
}
const fresh = TASKS.map(t => (t.id === 'plan' ? { ...t, mark: 'todo' } : t))
const EXTRA: Record<string, any> = { '12-plan-detail': { np: { orig: '수학 수업', title: '수학 수업', mode: 'range', t: '09:00', t2: '10:30' } }, '24-all-done': { tasks: TASKS.map(t => (t.mark === 'todo' ? { ...t, mark: 'done' } : t)) },
  '16-stored': { savedTo: 'storage', savedItem: '앱 이름 아이디어', savedSay: '‘앱 이름 아이디어’는 창고에 넣어 뒀어.', savedToast: '창고에 넣었어요' }, '14-input-sent': { tasks: fresh, savedPlan: true, savedId: 'plan' }, '15-saved': { tasks: fresh, savedPlan: true, savedId: 'plan' } }
const preset = (id: string) => ({ ...DEFAULTS, ...(INFO(id).set || {}), ...(EXTRA[id] || {}) })

const q = new URLSearchParams(location.search)
if (q.has('still')) document.documentElement.classList.add('still')
const first = ALL.some(x => x.id === q.get('screen')) ? q.get('screen')! : '01-login'

function Root() {
  const [id, setId] = useState(first)
  const [st, setSt] = useState<any>(() => preset(first))
  const [note, setNote] = useState<{ text: string; k: number } | null>(null)
  const [spec, setSpec] = useState(q.has('spec'))
  const [size, setSize] = useState([innerWidth, innerHeight])
  const hist = useRef<string[]>([])
  useEffect(() => { const f = () => setSize([innerWidth, innerHeight]); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  useEffect(() => { if (note) { const t = setTimeout(() => setNote(null), 2000); return () => clearTimeout(t) } }, [note])
  const bare = q.has('bare') || size[0] < 900
  const scale = bare ? 1 : Math.min(1, (size[1] - 48) / 844)

  const ctx = useMemo(() => ({
    id, st,
    go: (to: string, patch?: any) => { if (patch) setSt((s: any) => ({ ...s, ...patch })); hist.current.push(id); setId(to) },
    set: (patch: any) => setSt((s: any) => ({ ...s, ...patch })),
    back: () => setId(hist.current.pop() || '09-today'),
    toast: (text: string) => setNote({ text, k: Date.now() }),
  }), [id, st])
  const jump = (to: string) => { hist.current = []; setNote(null); setSt(preset(to)); setId(to); setSpec(false) }

  for (const g of [...st.goals, ...st.pastGoals]) { TAGS[g.key] = g.color; TAG_NAME[g.key] = g.tag }
  const c = COLORS[st.color]
  const phone = (
    <div className={'phone' + (bare && !q.has('bare') ? '' : ' framed')} data-screen={id} style={{ '--accent': c.bean, '--on-accent': c.face, '--stage': c.stage, '--bg': c.bg } as any}>
      <AppCtx.Provider value={ctx}>
        <div className="screen" key={FAMILY[id] || id}><Screen id={id} /></div>
      </AppCtx.Provider>
      {note && <div className="toast" key={note.k}>{note.text}</div>}
      {!(bare && !q.has('bare')) && <><div className="statusbar" aria-hidden="true"><b>9:41</b><svg width="68" height="14" viewBox="0 0 68 14" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1" /><rect x="5" y="6.5" width="3" height="6.5" rx="1" /><rect x="10" y="4" width="3" height="9" rx="1" /><rect x="15" y="1.5" width="3" height="11.5" rx="1" /><path d="M31 3.2a8.6 8.6 0 0 1 6.1 2.5l-1.3 1.3a6.8 6.8 0 0 0-9.6 0l-1.3-1.3A8.6 8.6 0 0 1 31 3.2zm0 3.7c1.3 0 2.500.5 3.400 1.400l-1.300 1.300a3 3 0 0 0-4.200 0l-1.300-1.300A4.800 4.800 0 0 1 31 6.900zm0 3.500 1.300 1.400-1.300 1.300-1.300-1.300z" /><rect x="43.500" y="1.500" width="21" height="11" rx="3.500" fill="none" stroke="currentColor" opacity=".4" /><rect x="45.500" y="3.500" width="17" height="7" rx="2" /><rect x="66" y="5" width="1.500" height="4" rx=".75" opacity=".4" /></svg></div><i className="homebar" aria-hidden="true" /></>}
    </div>
  )
  if (bare) return phone

  const info = INFO(id)
  return (
    <div className="demo">
      <aside className="d-list">
        <h1>땅콩</h1>
        <p className="d-sub">시연용 · 화면 {ALL.length}가지</p>
        <nav>
          <button className={'d-specbtn' + (spec ? ' on' : '')} onClick={() => setSpec(true)}>기능 정리</button>
          {GROUPS.map(g => (
            <section key={g.name}>
              <h2>{g.name}</h2>
              {g.items.map(x => (
                <button key={x.id} className={!spec && x.id === id ? 'on' : ''} onClick={() => jump(x.id)}><i>{x.id.slice(0, 2)}</i>{x.title}</button>
              ))}
            </section>
          ))}
        </nav>
      </aside>

      {spec && (
        <main className="d-spec">
          <h2>기능 정리</h2>
          <p className="d-spec-sub">화면만 봐서는 알 수 없는 규칙과 아직 정하지 않은 것. 화면은 왼쪽 목록에서 선택</p>
          <div className="d-spec-grid">
            {SPEC.map(s => (
              <section key={s.title}>
                <h3>{s.title}{s.note && <small>{s.note}</small>}</h3>
                <dl>{s.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </section>
            ))}
          </div>
        </main>
      )}

      {!spec && <>
        <main className="d-stage">
          <div className="d-phone" style={{ width: 390 * scale, height: 844 * scale }}><div style={{ transform: `scale(${scale})` }}>{phone}</div></div>
        </main>
        <aside className="d-note">
          <p className="d-no">{`${id.slice(0, 2)} / ${ALL.length}`}</p>
          <h2>{info.title}</h2>
          <h3>화면</h3><Lines t={info.what} />
          {info.tap && <><h3>눌러 보기</h3><Lines t={info.tap} /></>}
          {info.fake && <><h3>시연용이라 가짜인 것</h3><Lines t={info.fake} /></>}
          <div className="d-foot">
            <p>왼쪽 목록에서 화면 선택. 휴대폰 안은 실제 앱처럼 눌러서 이동</p>
            <p>서버, 로그인, AI, 알림, 짝꿍은 모두 가짜. 이 설명판은 앱에 포함되지 않음</p>
          </div>
        </aside>
      </>}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
