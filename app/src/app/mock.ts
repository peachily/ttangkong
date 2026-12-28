export const ME = '메타몽'
export const PT = '푸린'

export type Theme = { name: string; bean: string; face: string; stage: string; bg: string }
export const COLORS: Record<string, Theme> = {
  butter: { name: '버터', bean: '#F3CB69', face: '#1C1B1D', stage: '#FCF4DE', bg: '#FEFBF4' },
  peach: { name: '복숭아', bean: '#F8C8C0', face: '#1C1B1D', stage: '#FDF3F1', bg: '#FFFBFB' },
  blueberry: { name: '블루베리', bean: '#303C68', face: '#FAFAFA', stage: '#D1D4DE', bg: '#F7F7F9' },
  matcha: { name: '말차', bean: '#B3CF98', face: '#1C1B1D', stage: '#EEF4E8', bg: '#FAFCF8' },
  soda: { name: '소다', bean: '#AFCFEB', face: '#1C1B1D', stage: '#EDF4FB', bg: '#F9FCFE' },
  grape: { name: '포도', bean: '#C9B9E6', face: '#1C1B1D', stage: '#F3F0FA', bg: '#FBFAFD' },
  milk: { name: '우유', bean: '#F1ECE3', face: '#1C1B1D', stage: '#E2D8C8', bg: '#FAF8F4' },
  tangerine: { name: '귤', bean: '#F2AD83', face: '#1C1B1D', stage: '#FCEDE4', bg: '#FEF9F6' },
  cocoa: { name: '코코아', bean: '#BF9C83', face: '#1C1B1D', stage: '#F1E9E4', bg: '#FBF8F6' },
}
export const ORDER = ['butter', 'peach', 'blueberry', 'matcha', 'soda', 'grape', 'milk', 'tangerine', 'cocoa']
export const FREE = ['butter', 'milk', 'blueberry']
export const PT_COLOR = 'matcha'
export const PT_PAID = true

export const TAGS: Record<string, string> = { 기획서: '#F2AD83', LC: '#AFCFEB', 단어: '#C9B9E6', 운동: '#B3CF98', 모의고사: '#F8C8C0', 독서: '#F3D98B' }
export const NO_TAG = '#E1E1E2'

export type Mark = 'todo' | 'done' | 'partial' | 'dropped' | 'later'
export const MARK_NAME: Record<Mark, string> = { todo: '아직 안 함', done: '완료', partial: '부분 완료', dropped: '안 함', later: '다음에 하기' }

export type Task = {
  id: string; title: string; mark: Mark; tag?: string; due?: string; laterTo?: string; alarm?: string
  repeat?: string; together?: boolean; pending?: boolean; secret?: boolean; from?: boolean; steps?: string[]; step?: string; memo?: string; react?: string; remind?: string
}
export type Plan = { t?: string; end?: string; days?: string; title: string; who?: 'me' | 'pt'; together?: boolean; tag?: string }

export const TASKS: Task[] = [
  { id: 'wake', title: '기상', mark: 'done', alarm: '07:00', repeat: '매일' },
  { id: 'mail', title: '메일 확인하기', mark: 'done', tag: '기획서', react: 'happy', alarm: '09:00', secret: true, together: true },
  { id: 'plan', title: '기획서 정리하기', mark: 'todo', tag: '기획서', due: '금요일까지', alarm: '09:00', memo: '목차까지만 먼저', steps: ['목차 잡기'], step: '자료 모으기' },
  { id: 'word', title: '영어 단어 한 페이지', mark: 'done', tag: '단어', repeat: '매일' },
  { id: 'study', title: '같이 30분 공부', mark: 'todo', together: true },
  { id: 'parcel', title: '택배 반품 신청', mark: 'todo' },
  { id: 'run', title: '운동하기', mark: 'todo', tag: '운동', repeat: '주 3회' },
  { id: 'dentist', title: '치과 예약 전화', mark: 'later', laterTo: '12/21' },
  { id: 'laundry', title: '빨래 개기', mark: 'dropped' },
]
export const PLANS: Plan[] = [
  { title: '토익 접수 기간', days: '~19일' },
  { t: '09:00', end: '10:30', title: '수학 수업' },
  { t: '19:00', title: `${PT}과 저녁 식사`, together: true },
]

export const WEEK = [14, 15, 16, 17, 18, 19, 20]
export const DOW = ['월', '화', '수', '목', '금', '토', '일']
export const TODAY = 17
export const dow = (d: number) => DOW[d % 7]
export const dayName = (d: number) => `12월 ${d}일 ${dow(d)}요일`

export type DayData = { say: string; link?: string; plans: Plan[]; tasks: Task[] }
const t = (title: string, mark: Mark = 'todo', x: Partial<Task> = {}): Task => ({ id: title, title, mark, ...x })
export const DAYS: Record<number, DayData> = {
  14: { say: '이날은 4개를 했어.', plans: [], tasks: [t('기상', 'done', { alarm: '07:00' }), t('메일 확인하기', 'done'), t('LC 파트 2', 'done', { tag: 'LC' }), t('러닝 30분', 'partial', { tag: '운동' })] },
  15: { say: '이날은 3개를 했어.', plans: [], tasks: [t('기상', 'done', { alarm: '07:00' }), t('영어 단어 한 페이지', 'done', { tag: '단어' }), t('기획서 자료 모으기', 'done', { tag: '기획서' })] },
  16: { say: '어제는 5개를 했어. 나머지는 창고에 넣어 뒀어.', link: '창고 보기', plans: [], tasks: [t('기상', 'done', { alarm: '07:00' }), t('은행 서류 제출', 'done'), t('토익 단어 50개', 'done', { tag: '단어' }), t('기획서 목차 잡기', 'partial', { tag: '기획서' }), t('영어 단어 한 페이지', 'done', { tag: '단어' })] },
  18: { say: '금요일엔 10시에 팀 발표가 있어.', plans: [{ t: '10:00', title: '팀 발표' }, { t: '18:00', title: '기획서 마감', tag: '기획서' }], tasks: [t('기상', 'todo', { alarm: '07:00' }), t('기획서 정리하기', 'todo', { due: '오늘까지', tag: '기획서' }), t('발표 자료 챙기기'), t('영어 단어 한 페이지', 'todo', { tag: '단어' }), t('운동하기', 'todo', { tag: '운동' }), t('택배 반품 신청')] },
  19: { say: '토요일엔 2시에 모의고사가 있어.', plans: [{ t: '14:00', title: '모의고사' }], tasks: [t('기상', 'todo', { alarm: '07:00' }), t('영어 단어 한 페이지', 'todo', { tag: '단어' }), t('운동하기', 'todo', { tag: '운동' })] },
  20: { say: `일요일엔 ${PT}과 점심 약속이 있어.`, plans: [{ t: '12:00', title: `${PT}과 점심`, together: true }], tasks: [t('기상', 'todo', { alarm: '07:00' }), t('영어 단어 한 페이지', 'todo', { tag: '단어' })] },
}

export const MINE = [3, 8, 24, 29]


export const PT_TALK: { day: string; turns: [string, string][] }[] = [
  { day: '어제', turns: [['me', '내일 우산 챙겨'], ['pt', '받았어. 고마워!'], ['pt', '충전기 챙기기']] },
  { day: '오늘', turns: [['me', '세탁소 들르기'], ['pt', '받았어.']] },
]
export const TALK: { day: string; turns: [string, string][] }[] = [
  { day: '어제', turns: [['me', '운동 매일 30분'], ['ai', '응, ‘운동 30분’을 매일 할 일에 넣었어.'], ['me', '언젠가 기타 배우기'], ['ai', '‘기타 배우기’는 창고에 넣어 뒀어.']] },
  { day: '오늘', turns: [['me', '금요일까지 기획서'], ['ai', '응, 금요일 18:00에 기획서 마감을 넣고 오늘부터 매일 할 일에 보여 줄게.'], ['ai', '‘택배 반품 신청’이 사흘째 넘어왔어. 제일 먼저 할 작은 것 하나만 말해 줄래?'], ['me', '괜찮아'], ['ai', '알겠어. 그대로 둘게.']] },
]

export const STORAGE: { tag: string; items: string[] }[] = [
  { tag: 'LC', items: ['파트 3 오답 정리', '쉐도잉 해 보기'] },
  { tag: '기획서', items: ['경쟁 앱 조사', '목차 다시 보기', '피드백 정리'] },
  { tag: '운동', items: ['러닝 30분'] },
  { tag: '단어', items: ['단어장 앱 정리'] },
  { tag: '', items: ['노트북 정리', '앱 이름 아이디어', '이불 빨래'] },
]

export const PT_PLANS: Plan[] = [
  { t: '13:00', title: '학원', who: 'pt' },
  { t: '19:00', title: `${ME}이랑 저녁 식사`, who: 'pt', together: true },
]
export const PT_DAYS: Record<number, Plan[]> = { 5: [{ t: '18:00', title: '동아리 모임' }], 11: [{ t: '14:00', title: '치과' }], 20: [{ t: '12:00', title: `${ME}과 점심` }] }
export const PT_TASKS: Task[] = [
  { id: 'p-lc', title: '토익 LC 2세트', mark: 'done' },
  { id: 'p-bank', title: '은행 서류 제출', mark: 'done' },
  { id: 'p-study', title: '같이 30분 공부', mark: 'todo', together: true },
  { id: 'p-book', title: '도서관 책 반납', mark: 'todo', from: true },
  { id: 'p-slide', title: '발표 자료 정리', mark: 'todo', step: '목차 옮기기' },
  { id: 'p-secret', title: '비공개 할 일', mark: 'done', secret: true },
]

export const SERIES = {
  tags: ['LC', '기획서', '운동', '단어', ''],
  month: [[1, 2, 3, 4, 3, 5, 4, 5], [2, 2, 3, 5, 6, 5, 6, 4], [1, 2, 1, 2, 3, 2, 3, 3], [2, 3, 3, 3, 2, 3, 4, 4], [2, 2, 2, 3, 2, 2, 2, 3]],
  year: [[0, 1, 2, 2, 3, 3, 4, 4, 5, 4, 5, 5], [1, 1, 0, 2, 3, 2, 1, 3, 4, 5, 6, 5], [3, 2, 2, 1, 1, 2, 3, 3, 2, 2, 3, 3], [2, 2, 3, 3, 2, 3, 3, 2, 3, 3, 3, 4], [3, 3, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2]],
}

export type Goal = { key: string; tag: string; text: string; color: string; until?: string; how?: 'done' | 'rest' }
export const TAG_NAME: Record<string, string> = {}
export const PALETTE = ['#F2AD83', '#AFCFEB', '#C9B9E6', '#B3CF98', '#F8C8C0', '#F3D98B', '#9FD6CF', '#E6B8D6']
export const DONE_BY: Record<string, { title: string; when: string }[]> = {
  기획서: [{ title: '메일 확인하기', when: '오늘' }, { title: '기획서 목차 잡기', when: '12월 16일' }, { title: '기획서 자료 모으기', when: '12월 15일' }],
  LC: [{ title: 'LC 오답 보기', when: '12월 15일' }, { title: 'LC 파트 2', when: '12월 14일' }],
  단어: [{ title: '토익 단어 50개', when: '12월 16일' }, { title: '영어 단어 한 페이지', when: '12월 15일' }],
  운동: [{ title: '러닝 30분', when: '12월 14일' }, { title: '스트레칭', when: '12월 12일' }],
  자격증: [{ title: '시험장 가는 길 확인', when: '11월 7일' }, { title: '기출 3회 풀기', when: '11월 6일' }],
  산책: [{ title: '아침 산책 20분', when: '11월 18일' }],
}
export const GOALS: Goal[] = [
  { key: '기획서', tag: '기획서', text: '기획서 끝내고 앱 시안까지', color: '#F2AD83', until: '12월 18일까지' },
  { key: 'LC', tag: 'LC', text: '토익 LC 매일 조금씩', color: '#AFCFEB' },
  { key: '단어', tag: '단어', text: '영어 단어 꾸준히 외우기', color: '#C9B9E6' },
  { key: '운동', tag: '운동', text: '운동 습관 만들기', color: '#B3CF98' },
]
export const PAST_GOALS: Goal[] = [{ key: '자격증', tag: '자격증', text: '컴활 2급 따기', color: '#9FD6CF', how: 'done' }, { key: '산책', tag: '산책', text: '아침 산책', color: '#B3CF98', how: 'rest' }]
export const TIMES: [string, string][] = [['아침', '07:00 ~ 10:00'], ['점심', '12:00 ~ 13:00'], ['오후', '13:00 ~ 18:00'], ['저녁', '18:00 ~ 22:00'], ['밤', '22:00 ~ 24:00']]
export const DAY_TIMES: [string, string, string][] = [['wake', '일어나는 시간', '07:00'], ['out', '나가는 시간', '08:00'], ['home', '들어오는 시간', '19:00'], ['sleep', '자는 시간', '23:30']]
