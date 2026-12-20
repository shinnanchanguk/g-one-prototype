import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Radar, radarColor } from '../components/charts.jsx';
import Icon from '../components/Icon.jsx';
import { Avatar, Chip, Modal, PageHead, Panel } from '../components/ui.jsx';
import { AREA_QUESTIONS, AREAS, GROWTH_TYPES, MENTORS, MODULES, ROOMS, SCALE, TODAY, TRAININGS } from '../data/seed.js';
import { ModuleCard, TrainingCard, trainingState } from '../components/cards.jsx';
import { useTourCmd } from '../tour/bus.js';
import { anonBand, uid, useStore } from '../store.jsx';

export const AREA_CAT = Object.fromEntries(AREAS.map((a) => [a.key, a.cat]));
const STEPS = ['고민 입력', '성장 출발점 찾기', 'AI 성장 키워드', '도움 찾기', '새 성장 목표'];
const EXAMPLE_SCORES = Object.fromEntries(AREAS.map((a, i) => [a.key, [3, 3, 2, 3, 2, 3, 3, 3, 2, 1][i]]));
const SAMPLE = '수학 시간에 발표하는 아이들이 늘 같아요. 조용한 아이들도 스스로 질문하고 생각을 나누는 수업을 만들고 싶습니다. 요즘은 업무에 지쳐서 수업 준비할 여유도 부족해요.';

function analyze(text, scores) {
  const hits = GROWTH_TYPES.map((g) => ({ g, n: g.words.filter((w) => text.includes(w)).length }));
  const best = hits.sort((a, b) => b.n - a.n)[0];
  const strong = [...AREAS].sort((a, b) => scores[b.key] - scores[a.key])[0];
  const type = best.n ? best.g : GROWTH_TYPES.find((g) => g.area === strong.key) ?? GROWTH_TYPES[0];
  const words = [...new Set(GROWTH_TYPES.flatMap((g) => g.words).filter((w) => text.includes(w)))].slice(0, 6);
  const low = [...AREAS].sort((a, b) => scores[a.key] - scores[b.key]).slice(0, 3);
  return { type, words: words.length ? words : ['성찰', '수업 개선'], low, strong };
}

export default function GrowthDesign() {
  const st = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const [share, setShare] = useState(true);
  const [scores, setScores] = useState({});
  const [thinking, setThinking] = useState(false);
  const [compare, setCompare] = useState(true);
  const [need, setNeed] = useState('');
  const [goal, setGoal] = useState('');
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  // 도움 찾기에서 고른 연수·모듈·학습방·멘토는 다른 화면으로 넘기지 않고 창으로 보여 준다(넘어가면 설계가 STEP 1로 돌아가던 문제)
  const [peek, setPeek] = useState(null);
  const [slot, setSlot] = useState('');

  // 튜토리얼: 예시 고민과 예시 응답을 채운 채로 원하는 단계를 보여 준다
  const fromTour = useRef(false);
  useTourCmd((d) => {
    if (!Number.isInteger(d.growth) || d.growth < 0 || d.growth > 4) return;
    setPeek(null);
    if (d.growth >= 0) setText((t) => (t.trim().length >= 10 ? t : SAMPLE));
    if (d.growth >= 1) setScores((sc) => (AREAS.every((a) => sc[a.key]) ? sc : EXAMPLE_SCORES));
    fromTour.current = d.growth === 2;
    setStep(d.growth);
  });
  useEffect(() => {
    const bar = document.querySelector('.stepper');
    if (!bar) return;
    bar.scrollIntoView({ block: 'nearest' });
    // 좁은 폭에서는 단계 줄이 옆으로 밀리므로, 지금 단계가 보이게 가운데로 가져온다
    const on = bar.querySelector('.is-on');
    if (on) bar.scrollLeft += on.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - on.offsetWidth) / 2;
  }, [step]);

  const filled = AREAS.every((a) => scores[a.key]);
  const res = useMemo(() => (filled ? analyze(text, scores) : null), [filled, text, scores]);
  const history = st.diagAll;

  useEffect(() => {
    if (step !== 2) return;
    // 둘러보기로 넘어온 경우에는 분석 흉내(잠깐 기다림)를 건너뛰어 화면이 바로 자리를 잡게 한다
    if (fromTour.current) { fromTour.current = false; setThinking(false); return; }
    setThinking(true);
    const t = setTimeout(() => setThinking(false), 1400);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => {
    if (step === 4 && res && !goal) {
      setGoal(`${res.type.title}로 한 걸음 나아가기`);
      const cat = AREA_CAT[res.low[0].key];
      setTasks([
        { t: `${TRAININGS.find((x) => x.cat === cat)?.title ?? '관련 연수'} 듣기`, kind: '배움', done: false },
        { t: '수업에서 4주 동안 실천하고 기록하기', kind: '배움', done: false },
        { t: '실천 성찰 글을 공동체에 나누기', kind: '나눔', done: false },
        { t: '같은 고민을 가진 동료와 멘토링으로 함께하기', kind: '동행', done: false },
      ]);
    }
  }, [step, res, goal]);

  const recs = res ? res.low.map((a) => ({
    area: a,
    trainings: TRAININGS.filter((t) => t.cat === AREA_CAT[a.key] && trainingState(t, st.s) !== 'closed').slice(0, 2),
    modules: MODULES.filter((m) => m.cat === AREA_CAT[a.key]).slice(0, 1),
    rooms: ROOMS.filter((r) => r.cat === AREA_CAT[a.key] && !r.done).slice(0, 1),
    mentor: MENTORS.find((m) => m.fields.includes(AREA_CAT[a.key])),
  })) : [];

  const save = () => {
    const g = { id: uid('g'), title: goal.trim(), area: res.low[0].key, created: TODAY, tasks };
    st.patch((s) => ({
      goals: [...s.goals, g],
      diagnoses: [...s.diagnoses, { date: TODAY, label: `${TODAY.slice(0, 4)}년 ${Number(TODAY.slice(5, 7))}월 (오늘)`, scores, type: res.type.title, worry: text }],
      myWorries: share && text.trim() ? [{ id: uid('w'), tag: '수업 고민', title: text.trim().slice(0, 36) + (text.length > 36 ? '…' : ''), body: text.trim(), author: `익명의 ${anonBand(st.s.profile)} 선생님`, date: TODAY, likes: 0, solved: false, mine: true, comments: [] }, ...s.myWorries] : s.myWorries,
    }));
    st.award('활동', 30, '성장 설계 완료');
    st.toast('성장 목표를 저장했어요 · 성장 여정에 연결했어요');
    nav('/growth/journey');
  };

  const canNext = [text.trim().length >= 10, filled, !thinking, true, goal.trim() && tasks.length][step];

  return (
    <div className="container">
      <PageHead crumbs={['성장', '성장 설계']} code="1.1 · 성장 출발점 찾기 · 성장 목표 세우기" title="성장 설계" desc="남이 매기는 평가가 아니라 “어떤 교사가 되고 싶은가”를 스스로 묻고, 지금까지의 내 경험을 바탕으로 성장을 설계합니다." />

      <ol className="stepper">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'is-on' : i < step ? 'is-done' : ''}>
            <button onClick={() => i < step && setStep(i)} disabled={i > step}>
              <span className="mono">STEP {i + 1}</span><b>{s}</b>
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Panel className="tour-gd" title="가장 깊은 수업 고민이나 도전하고 싶은 배움은 무엇인가요?" code="STEP 1" desc="서술형으로 편하게 적어 주세요. AI가 성장 키워드를 찾아 드려요.">
          <textarea className="ta" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="예) 학생들이 스스로 질문하는 수업을 만들고 싶은데, 어디서부터 바꿔야 할지 모르겠어요." aria-label="고민 서술" />
          <div className="row-between">
            <label className="check"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} /> 이 고민을 <b>쫑알쫑알</b>에도 익명으로 올려 동료 의견 받기</label>
            <button className="btn btn--line btn--sm" onClick={() => setText(SAMPLE)}>예시 문장 넣어 보기</button>
          </div>
        </Panel>
      )}

      {step === 1 && (
        <Panel className="tour-gd" title="성장 출발점 찾기" code="STEP 2" desc="10개 영역마다 지금 내 모습에 가장 가까운 것을 골라 주세요. 있는 그대로가 좋아요.">
          <div className="diag">
            {AREAS.map((a, i) => (
              <div key={a.key} className="diag__q">
                <div className="diag__txt"><span className="mono">{String(i + 1).padStart(2, '0')} · {a.name}</span><p>{AREA_QUESTIONS[a.key]}</p></div>
                <div className="diag__scale" role="radiogroup" aria-label={a.name}>
                  {SCALE.map((lbl, v) => (
                    <button key={v} role="radio" aria-checked={scores[a.key] === v + 1} className={scores[a.key] === v + 1 ? 'is-on' : ''} onClick={() => setScores({ ...scores, [a.key]: v + 1 })} title={lbl.slice(2)}>
                      <span className="lvl" aria-hidden>{SCALE.map((_, j) => <i key={j} className={j <= v ? 'is-on' : ''} />)}</span><span>{lbl.slice(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="row-between">
            <span className="mono">{Object.keys(scores).length} / 10 영역 골랐어요</span>
            <button className="btn btn--line btn--sm" onClick={() => setScores(EXAMPLE_SCORES)}>예시 응답 채우기</button>
          </div>
        </Panel>
      )}

      {step === 2 && res && (
        <div className="grid2">
          <Panel dark className="tour-gd" title="AI 성장 키워드 분석" code="STEP 3">
            {thinking ? (
              <div className="ai-think"><Icon name="spark" size={28} className="spin" /><p>고민 글과 고른 답을 읽고 있어요…</p></div>
            ) : (
              <div className="ai-result">
                <span className="mono c-orange">나의 성장 유형</span>
                <h3>{res.type.title}</h3>
                <p className="mono">찾은 키워드</p>
                <div className="chips">{res.words.map((w) => <span key={w} className="chip chip--glass">#{w}</span>)}</div>
                <p className="mono">강점 영역</p>
                <p>{res.strong.name}</p>
                <p className="mono">함께 키우면 좋을 영역</p>
                <div className="chips">{res.low.map((a) => <span key={a.key} className="chip chip--glass">{a.name}</span>)}</div>
                <p className="ai-note"><Icon name="info" size={14} /> 프로토타입에서는 낱말 규칙으로 흉내 냅니다. 실제 서비스에서는 AI 키워드 추출로 바뀝니다.</p>
              </div>
            )}
          </Panel>
          <Panel className="tour-gd-radar" title="10개 영역 한눈에 보기" code="나의 성장 출발점">
            <label className="check"><input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} /> 지난 기록과 겹쳐 보기</label>
            {(() => {
              const series = [...(compare ? history.slice(-2) : []), { label: '오늘', scores }];
              return (
                <>
                  <Radar areas={AREAS} series={series} />
                  <ul className="legend">{series.map((s, i) => <li key={s.label}><span className="dot" style={{ background: radarColor(i, series.length) }} />{s.label}</li>)}</ul>
                </>
              );
            })()}
          </Panel>
        </div>
      )}

      {step === 3 && res && (
        <Panel className="tour-gd" title="도움 찾기" code="STEP 4" desc="필요한 배움과 동료의 도움을 적으면, 함께 키우면 좋을 영역에 맞춰 배움을 연결해 드려요.">
          <textarea className="ta" rows={3} value={need} onChange={(e) => setNeed(e.target.value)} placeholder="예) 짝 토의 구조를 실제로 써 본 선생님의 수업을 보고 싶어요." aria-label="필요한 도움" />
          <div className="recs">
            {recs.map((r) => (
              <div key={r.area.key} className="rec">
                <p className="rec__head"><span className="mono">함께 키울 영역</span><b>{r.area.name}</b></p>
                <ul>
                  {r.trainings.map((t) => <li key={t.id}><Icon name="school" size={15} className="c-blue" /><button className="linkbtn rec__open" onClick={() => setPeek({ kind: 'training', item: t })}>{t.title}</button><span className="mono">{t.type}연수 · {t.hours ? `${t.hours}시간` : '인정시간 없음'}</span></li>)}
                  {r.modules.map((m) => <li key={m.id}><Icon name="layers" size={15} className="c-purple" /><button className="linkbtn rec__open" onClick={() => setPeek({ kind: 'module', item: m })}>{m.title}</button><span className="mono">배움 모듈</span></li>)}
                  {r.rooms.map((m) => <li key={m.id}><Icon name="book" size={15} className="c-orange" /><button className="linkbtn rec__open" onClick={() => setPeek({ kind: 'room', item: m })}>{m.title}</button><span className="mono">학습방</span></li>)}
                  {r.mentor && <li><Icon name="users" size={15} className="c-green" /><button className="linkbtn rec__open" onClick={() => { setSlot(''); setPeek({ kind: 'mentor', item: r.mentor, area: r.area }); }}>{r.mentor.name} 멘토 ({r.mentor.verified ?? r.mentor.role})</button><span className="mono">멘토</span></li>}
                </ul>
              </div>
            ))}
          </div>
          <p className="rec__hint"><Icon name="info" size={14} /> 이름을 누르면 이 화면에서 바로 자세히 보고 신청하거나 담을 수 있어요. 설계는 그대로 이어져요.</p>
        </Panel>
      )}

      {step === 4 && res && (
        <Panel className="tour-gd" title="새로운 성장 목표 세우기" code="STEP 5" desc="목표별로 배움·나눔·동행 과제를 연결하면 나의 성장 여정에 쌓여요.">
          <label className="field"><span className="field__label">성장 목표</span><input className="input" value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
          <p className="field__label">실천 과제</p>
          <ul className="tasks">
            {tasks.map((t, i) => (
              <li key={i}><Chip tone={{ 배움: 'blue', 나눔: 'orange', 동행: 'green' }[t.kind]}>{t.kind}</Chip><span>{t.t}</span>
                <button className="iconbtn iconbtn--sm" onClick={() => setTasks(tasks.filter((_, j) => j !== i))} aria-label="과제 삭제"><Icon name="x" size={14} /></button></li>
            ))}
          </ul>
          <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (newTask.trim()) { setTasks([...tasks, { t: newTask.trim(), kind: '배움', done: false }]); setNewTask(''); } }}>
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="과제 더하기 (예: 학생 질문 수 기록하기)" aria-label="과제 추가" />
            <button className="btn btn--sm btn--line" type="submit"><Icon name="plus" size={14} />더하기</button>
          </form>
        </Panel>
      )}

      <RecPeek peek={peek} onClose={() => setPeek(null)} slot={slot} setSlot={setSlot} goal={res?.type.title} />

      <div className="stepnav">
        <button className="btn btn--line" disabled={step === 0} onClick={() => setStep(step - 1)}><Icon name="left" size={16} />이전</button>
        {step < 4
          ? <button className="btn btn--dark" disabled={!canNext} onClick={() => setStep(step + 1)}>다음 단계<Icon name="right" size={16} /></button>
          : <button className="btn btn--orange" disabled={!canNext} onClick={save}><Icon name="flag" size={16} />목표 저장하고 성장 여정에 연결</button>}
      </div>

      <Panel title="지난 성장 출발점" code="그때의 고민과 성장 유형" className="mt">
        <div className="hist">
          {history.map((h, i) => (
            <div key={h.date + i} className="hist__item">
              <span className="mono">{h.label}</span>
              <b>{h.type ?? '성장 유형을 아직 찾지 않았어요'}</b>
              {h.worry && <span className="hist__worry">{h.worry}</span>}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function RecPeek({ peek, onClose, slot, setSlot, goal }) {
  const st = useStore();
  if (!peek) return <Modal open={false} onClose={onClose} />;
  const { kind, item } = peek;
  if (kind === 'training') {
    return <Modal open onClose={onClose} title="연수 자세히 보기" wide><TrainingCard t={item} defaultOpen /></Modal>;
  }
  if (kind === 'module') {
    return <Modal open onClose={onClose} title="배움 모듈 자세히 보기" wide><ModuleCard m={item} /></Modal>;
  }
  if (kind === 'room') {
    const joined = item.mine || !!st.s.joinedRooms[item.id];
    return (
      <Modal open onClose={onClose} title={item.title} footer={
        <button className={`btn ${joined ? 'btn--line' : 'btn--orange'}`} onClick={() => { if (item.mine) return; st.toggle('joinedRooms', item.id); st.toast(joined ? '학습방에서 나왔어요' : '학습방에 들어왔어요 · 학습방 메뉴에서 이어서 볼 수 있어요'); }}>
          {joined ? <><Icon name="check" size={15} />학습 중</> : '학습방 들어가기'}
        </button>}>
        <p className="lead">{item.desc}</p>
        <dl className="dl"><dt>분야</dt><dd>{item.cat}</dd><dt>함께하는 선생님</dt><dd>{item.members.toLocaleString('ko-KR')}명 · 글 {item.posts}개</dd>{item.nextTask && <><dt>지금 하는 과제</dt><dd>{item.nextTask}</dd></>}</dl>
      </Modal>
    );
  }
  const m = item;
  const sent = st.mentoringsAll.some((x) => x.mentorId === m.id && x.step < 4);
  const apply = () => {
    if (!slot) { st.toast('가능 일정을 하나 골라 주세요', 'warn'); return; }
    const topic = `${peek.area.name} · ${goal ?? '성장 설계에서 찾은 고민'}`;
    st.patch((s) => ({ myMentorings: [{ id: uid('g'), role: '멘티', mentorId: m.id, partner: m.name, field: m.fields[0], topic, step: 0, created: TODAY, sessions: [], next: `${m.name} 멘토님 수락 대기 · 희망 ${slot}` }, ...s.myMentorings] }));
    st.award('활동', 10, `멘토링 신청: ${m.name}`);
    st.toast(`${m.name} 선생님께 멘토링을 신청했어요 · 멘토링 현황에서 볼 수 있어요`);
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={`${m.name} 선생님`} footer={sent ? <span className="mono">이미 신청한 멘토예요 · 멘토링 현황에서 볼 수 있어요</span> : <button className="btn btn--dark" onClick={apply}><Icon name="send" size={15} />멘토링 신청</button>}>
      {m.verified && <p className="vbadge"><Icon name="shield" size={16} /> 우수멘토 · {m.verified}</p>}
      <div className="detail-meta"><Avatar name={m.name} size={48} /><div><b>{m.name} 선생님</b><span>{m.school} · {m.role} · 경력 {m.years}년</span></div></div>
      <p className="lead">{m.intro}</p>
      <dl className="dl"><dt>분야</dt><dd>{m.fields.join(', ')}</dd><dt>가능 권역</dt><dd>{m.region.join(', ')}</dd><dt>활동 경험</dt><dd>멘토링 {m.sessions}회 · 평균 만족 {m.rating}점</dd></dl>
      {!sent && <>
        <p className="field__label">가능 일정</p>
        <div className="slots">{m.slots.map((sl) => <button key={sl} type="button" className={slot === sl ? 'is-on' : ''} onClick={() => setSlot(sl)}><Icon name="clock" size={14} />{sl}</button>)}</div>
      </>}
    </Modal>
  );
}
