import Icon from '../components/Icon.jsx';
import { QR } from './qr.js';
import { SHORT_TEXT } from './script.js';

// 둘러보기 그림들. 기호는 모두 Icon 의 인라인 SVG 로만 그린다.

export function QrBox({ size = 200 }) {
  return (
    <figure className="tv-qr">
      <svg viewBox={`-2 -2 ${QR.size + 4} ${QR.size + 4}`} width={size} height={size} role="img" aria-label={`${SHORT_TEXT} 로 가는 QR 코드`} shapeRendering="crispEdges">
        <rect x="-2" y="-2" width={QR.size + 4} height={QR.size + 4} fill="#fff" />
        <path d={QR.d} fill="#111" />
      </svg>
      <figcaption>
        <b className="tv-qr__url">{SHORT_TEXT}</b>
        <span>휴대폰 카메라로 비추거나 주소창에 그대로 적으면 열려요</span>
      </figcaption>
    </figure>
  );
}

const AXIS = [
  { icon: 'compass', tone: 'green', label: '성장 설계', sub: '스스로 세운 목표' },
  { icon: 'book', tone: 'blue', label: '배움', sub: '연수 · 모듈 · 자료' },
  { icon: 'heart', tone: 'pink', label: '나눔', sub: '공개수업 · 공동체' },
  { icon: 'users', tone: 'purple', label: '동행', sub: '쫑알쫑알 · 멘토링' },
  { icon: 'shield', tone: 'ink', label: '전문가 인증', sub: '강사 인력풀 · 멘토' },
];

export function Axis({ compact }) {
  return (
    <div className={`tv-axis ${compact ? 'tv-axis--compact' : ''}`}>
      <ol>
        {AXIS.map((a, i) => (
          <li key={a.label} style={{ '--i': i }}>
            <span className={`tv-axis__ic tone-${a.tone}`}><Icon name={a.icon} size={compact ? 18 : 22} /></span>
            <b>{a.label}</b>
            {!compact && <small>{a.sub}</small>}
            {i < AXIS.length - 1 && <Icon name="right" size={18} className="tv-axis__arr" />}
          </li>
        ))}
      </ol>
      <p className="tv-axis__base"><Icon name="route" size={15} />모든 활동은 <b>성장 여정</b>에 쌓여요</p>
    </div>
  );
}

const ROWS = [
  ['첫 화면', '설문부터 해야 보이는 화면', '들어오자마자 보이는 콘텐츠'],
  ['성장의 출발', '몇 점짜리 교사인가', '어떤 교사가 되고 싶은가'],
  ['역량 영역', '십각형을 다 채워야', '하나만 잘해도 괜찮아요'],
  ['비교 기준', '다른 선생님 평균', '지난날의 나'],
  ['분위기', '아무도 없는 듯한 게시판', '실시간으로 오가는 이야기'],
  ['배움', '업무처럼 듣는 연수', '스스로 골라 담는 배움'],
];

export function Compare() {
  return (
    <div className="tv-compare" role="table" aria-label="기존 플랫폼과 달라진 점">
      <div className="tv-compare__head" role="row">
        <span role="columnheader" />
        <span role="columnheader" className="tv-compare__old">기존 하이코칭</span>
        <span role="columnheader" className="tv-compare__new">교원성장플랫폼</span>
      </div>
      {ROWS.map(([k, a, b], i) => (
        <div key={k} className="tv-compare__row" role="row" style={{ '--i': i }}>
          <span role="rowheader" className="mono">{k}</span>
          <span role="cell" className="tv-compare__old">{a}</span>
          <span role="cell" className="tv-compare__new"><Icon name="right" size={15} className="tv-compare__arr" />{b}</span>
        </div>
      ))}
    </div>
  );
}

// 정십각형 좌표(반지름 r, 값 v[0..1])
const poly = (vals, r, cx, cy) => vals.map((v, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / vals.length;
  return `${(cx + Math.cos(a) * r * v).toFixed(1)},${(cy + Math.sin(a) * r * v).toFixed(1)}`;
}).join(' ');

export function Decagon() {
  const full = Array(10).fill(1);
  const before = [0.55, 0.5, 0.45, 0.6, 0.5, 0.4, 0.55, 0.5, 0.45, 0.5];
  const after = [0.35, 0.95, 0.3, 0.4, 0.85, 0.3, 0.35, 0.45, 0.3, 0.6];
  return (
    <div className="tv-deca">
      <figure>
        <svg viewBox="0 0 120 120" width="132" height="132" aria-hidden>
          <polygon points={poly(full, 50, 60, 60)} fill="none" stroke="#11111133" />
          <polygon points={poly(full, 50, 60, 60)} fill="#ed5a1412" stroke="#ed5a14" strokeDasharray="3 3" />
          <polygon points={poly(before, 50, 60, 60)} fill="#77716a33" stroke="#77716a" />
        </svg>
        <figcaption><b>예전</b>모두 채워야 하는 십각형</figcaption>
      </figure>
      <Icon name="right" size={22} className="tv-deca__arr" />
      <figure>
        <svg viewBox="0 0 120 120" width="132" height="132" aria-hidden>
          <polygon points={poly(full, 50, 60, 60)} fill="none" stroke="#11111133" />
          <polygon points={poly(after, 50, 60, 60)} fill="#235c3426" stroke="#235c34" strokeWidth="1.6" />
        </svg>
        <figcaption><b>지금</b>관심 있는 곳이 뾰족해도 좋아요</figcaption>
      </figure>
    </div>
  );
}

export function Rings({ items, end }) {
  const n = items.length;
  return (
    <div className="tv-rings">
      <svg className="tv-rings__pic" viewBox="0 0 220 220" width="210" height="210" aria-hidden>
        {items.map((it, i) => {
          const r = 104 - (i * 92) / n;
          return <circle key={it.label} cx="110" cy="110" r={r} className={`tv-ring tv-ring--${it.tone}`} style={{ '--i': n - i }} />;
        })}
      </svg>
      <ul>
        {[...items].reverse().map((it, i) => (
          <li key={it.label}><span className={`tv-rings__n tone-${it.tone}`}>{i + 1}</span><span><b>{it.label}</b><small>{it.sub}</small></span></li>
        ))}
        {end && <li className="tv-rings__end"><span className="tv-rings__n tone-ink"><Icon name="shield" size={14} /></span><span><b>{end.label}</b><small>{end.sub}</small></span></li>}
      </ul>
    </div>
  );
}

const STAGE_RINGS = [
  { label: '동행', sub: '학교 밖 동료에게 멘토 · 강사로', tone: 'green' },
  { label: '나눔', sub: '학교 안에서 수업 공개 · 자료 나눔', tone: 'orange' },
  { label: '배움', sub: '나 스스로 연수 · 모듈로 공부', tone: 'blue' },
];
const SCOPE_RINGS = [
  { label: '도 단위', sub: '소수 교과도 도 전체에서 찾기', tone: 'purple' },
  { label: '지원청', sub: '가까운 우리 지역 공개수업', tone: 'blue' },
  { label: '우리 학교', sub: '같은 학교 동료의 수업', tone: 'orange' },
];

const SOURCES = ['경기도교육청', '교육지원청 25곳', '경기도교육연수원', '연구회 · 자율 연수', '공문 속 공개수업', '단톡방에 흩어진 자료'];
const PLACES = [['book', '연수 · 교육자료'], ['calendar', '공개수업 달력'], ['users', '공동체'], ['award', '성과나눔']];

export function Gather() {
  return (
    <div className="tv-gather">
      <ul className="tv-gather__src">{SOURCES.map((s, i) => <li key={s} style={{ '--i': i }}>{s}</li>)}</ul>
      <svg className="tv-gather__lines" viewBox="0 0 60 120" preserveAspectRatio="none" aria-hidden>
        {SOURCES.map((_, i) => <path key={i} d={`M0 ${10 + i * 20} C 34 ${10 + i * 20}, 26 60, 60 60`} />)}
      </svg>
      <div className="tv-gather__hub"><span className="mono">한곳에</span><b>교원성장플랫폼</b>
        <ul>{PLACES.map(([ic, l]) => <li key={l}><Icon name={ic} size={14} />{l}</li>)}</ul>
      </div>
    </div>
  );
}

export function Visual({ kind }) {
  if (kind === 'compare') return <Compare />;
  if (kind === 'axis') return <Axis />;
  if (kind === 'decagon') return <Decagon />;
  if (kind === 'rings') return <Rings items={STAGE_RINGS} end={{ label: '그 영역 전문가 인증', sub: '강사 인력풀 · 멘토 추천으로' }} />;
  if (kind === 'scope') return <Rings items={SCOPE_RINGS} />;
  if (kind === 'gather') return <Gather />;
  return null;
}
