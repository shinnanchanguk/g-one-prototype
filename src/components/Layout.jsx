import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ME, NOTIFS } from '../data/seed.js';
import { profileLabel } from '../fit.js';
import { useStore } from '../store.jsx';
import Icon from './Icon.jsx';
import { ProfileChip, ProfileModal } from './Profile.jsx';
import { Avatar, num } from './ui.jsx';
import Tour from '../tour/Tour.jsx';

export const MENU = [
  { key: 'growth', label: '성장', icon: 'sprout', tone: 'green', sub: '나의 성장을 위한 공간', items: [
    { to: '/growth/design', code: '1.1', label: '성장 설계', desc: '성장 출발점 찾고 목표 세우기' },
    { to: '/growth/journey', code: '1.2', label: '성장 여정', desc: '포트폴리오 · 뱃지 앨범' },
  ] },
  { key: 'learn', label: '배움', icon: 'book', tone: 'blue', sub: '함께 배우는 수업 이야기', items: [
    { to: '/learn/trainings', code: '2.1', label: '연수', desc: '직무·자율 연수 찾기 · 신청' },
    { to: '/learn/modules', code: '2.2', label: '배움 모듈', desc: '추천 모듈 · 나의 모듈 만들기' },
    { to: '/learn/materials', code: '2.3', label: '교육자료', desc: '추천 · 업로드' },
    { to: '/learn/rooms', code: '2.4', label: '학습방', desc: '신청한 연수·모듈 학습' },
  ] },
  { key: 'share', label: '나눔', icon: 'heart', tone: 'pink', sub: '지식과 경험을 나누는 공간', items: [
    { to: '/share/classes', code: '3.1', label: '공개수업', desc: '공개 · 참관 · 신청 현황' },
    { to: '/share/communities', code: '3.2', label: '공동체', desc: '찾기 · 만들기 · 나의 공동체' },
    { to: '/share/outcomes', code: '3.3', label: '성과나눔', desc: '연구학교 · 실천학교 · 연구년' },
  ] },
  { key: 'together', label: '동행', icon: 'users', tone: 'purple', sub: '함께하는 교육공동체', items: [
    { to: '/together/worries', code: '4.1', label: '쫑알쫑알', desc: '동료와 편하게 이야기 나누기' },
    { to: '/together/mentors', code: '4.1', label: '멘토 찾기', desc: '분야 · 권역별 멘토 신청' },
    { to: '/together/instructors', code: '4.1', label: '강사 인력풀', desc: '검증된 강사를 학교 연수에 초빙' },
    { to: '/together/mentoring', code: '4.2', label: '멘토링 현황', desc: '나의 멘토링 과정' },
  ] },
  { key: 'info', label: '안내', icon: 'signpost', tone: 'orange', sub: '바로 찾는 교육 정보', items: [
    { to: '/info/about', code: '5.1', label: '소개', desc: '플랫폼과 서비스' },
    { to: '/info/notices', code: '5.2', label: '공지사항', desc: '주요 공지와 소식' },
    { to: '/info/faq', code: '5.3', label: 'FAQ', desc: '자주 묻는 질문' },
  ] },
];

// 머리말 펼침 상자(알림·내 메뉴). 머리말의 흐림 효과(backdrop-filter) 안에서는 fixed 도 머리말에 갇히므로 body 로 옮겨 띄운다.
// 단추 오른쪽 끝에 맞추되 화면 양옆 12px 안으로 당기고, 세로가 모자라면 상자 안에서 넘긴다.
// body 끝으로 옮긴 만큼 키보드 순서를 직접 잇는다: 키보드로 열면 첫 항목으로, 끝에서 Tab 은 다음 단추로, 첫 항목에서 Shift+Tab 은 여는 단추로.
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function HeaderDrop({ anchor, open, onClose, kbd, className = '', label, children }) {
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  const [pos, setPos] = useState(null);
  const loc = useLocation();
  const opener = () => anchor.current?.querySelector('button');
  const shut = useCallback((focusBack) => { close.current(); if (focusBack) opener()?.focus(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const place = useCallback(() => {
    const a = anchor.current?.getBoundingClientRect();
    const m = box.current;
    if (!a || !m) return;
    const W = document.documentElement.clientWidth, H = window.innerHeight, edge = 12, gap = 8;
    const left = Math.max(edge, Math.min(a.right - m.offsetWidth, W - m.offsetWidth - edge));
    const top = a.bottom + gap;
    setPos({ left, top, maxHeight: Math.max(120, H - top - edge) });
  }, [anchor]);
  // 다른 화면으로 가면 닫는다(서랍 메뉴·뒤로 가기 포함)
  useEffect(() => { close.current(); }, [loc.pathname]);
  useLayoutEffect(() => {
    if (!open) { setPos(null); return undefined; }
    place();
    const raf = requestAnimationFrame(() => { place(); if (kbd) box.current?.querySelector(FOCUSABLE)?.focus(); });
    const inside = (el) => !!el && (anchor.current?.contains(el) || box.current?.contains(el));
    const onDown = (e) => { if (!inside(e.target)) close.current(); };
    const onKey = (e) => { if (e.key === 'Escape') shut(box.current?.contains(document.activeElement)); };
    // 키보드로 단추·상자 밖 다른 곳에 가면 닫는다(빈 곳을 눌러 포커스가 사라지는 경우는 그대로 둔다)
    const onFocusOut = (e) => { if (e.relatedTarget && !inside(e.relatedTarget)) close.current(); };
    const a = anchor.current;
    const m = box.current;
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('keydown', onKey);
    a?.addEventListener('focusout', onFocusOut);
    m?.addEventListener('focusout', onFocusOut);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      window.removeEventListener('keydown', onKey);
      a?.removeEventListener('focusout', onFocusOut);
      m?.removeEventListener('focusout', onFocusOut);
    };
  }, [open, place, anchor, kbd, shut]);
  // 사파리는 기본 설정에서 Tab 이 단추·링크를 건너뛰므로 상자 안 이동도 직접 한다
  const onTab = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...box.current.querySelectorAll(FOCUSABLE)];
    if (!items.length) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement);
    if (e.shiftKey) { if (i <= 0) shut(true); else items[i - 1].focus(); return; }
    if (i >= 0 && i < items.length - 1) { items[i + 1].focus(); return; }
    const btn = opener();
    const order = [...document.querySelectorAll(FOCUSABLE)].filter((el) => !box.current.contains(el) && el.getClientRects().length);
    const next = order[order.indexOf(btn) + 1];
    close.current();
    (next ?? btn)?.focus();
  };
  if (!open) return null;
  return createPortal(
    <div ref={box} role="dialog" aria-label={label} onKeyDown={onTab} className={`drop drop--float ${className}`} style={pos ? { left: pos.left, top: pos.top, maxHeight: pos.maxHeight } : { left: 0, top: 0, visibility: 'hidden' }}>
      {children}
    </div>,
    document.body,
  );
}

function Bell() {
  const { s, patch } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();
  const shut = useCallback(() => setOpen(false), []);
  const [kbd, setKbd] = useState(false);
  return (
    <div className="hdr__pop" ref={ref}>
      <button className="iconbtn hdr__bell" aria-label="알림" aria-expanded={open} onClick={(e) => { setKbd(e.detail === 0); setOpen(!open); patch(() => ({ notifRead: true })); }}>
        <Icon name="bell" size={21} />
        {!s.notifRead && <span className="hdr__badge">{NOTIFS.length}</span>}
      </button>
      <HeaderDrop anchor={ref} open={open} onClose={shut} kbd={kbd} label="알림">
        <p className="mono drop__title">알림</p>
        {NOTIFS.map((n) => (
          <button key={n.id} className="drop__item" onClick={() => { setOpen(false); nav(n.to); }}>
            <span>{n.text}</span><small className="mono">{n.date}</small>
          </button>
        ))}
      </HeaderDrop>
    </div>
  );
}

function UserMenu({ onProfile }) {
  const st = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const shut = useCallback(() => setOpen(false), []);
  const [kbd, setKbd] = useState(false);
  return (
    <div className="hdr__pop" ref={ref}>
      <button className="hdr__me" onClick={(e) => { setKbd(e.detail === 0); setOpen(!open); }} aria-expanded={open}>
        <Avatar name={ME.name} size={32} />
        <span className="hdr__me-name">{ME.name} 선생님</span>
        <Icon name="down" size={14} />
      </button>
      <HeaderDrop anchor={ref} open={open} onClose={shut} kbd={kbd} className="drop--me" label="내 메뉴">
        <div className="drop__me">
          <strong>{ME.name} 선생님</strong>
          <span>{ME.school} · {ME.role}</span>
          <span className="mono">{num(st.totalPoints)}P</span>
        </div>
        <button className="drop__item" onClick={() => { setOpen(false); onProfile(); }}>내 정보 바꾸기 <small>{profileLabel(st.s.profile, st.s.profile.office)}</small></button>
        <Link className="drop__item" to="/growth/journey" onClick={() => setOpen(false)}>나의 성장 여정</Link>
        <Link className="drop__item" to="/together/mentoring" onClick={() => setOpen(false)}>나의 멘토링</Link>
        <button className="drop__item" onClick={() => { setOpen(false); st.reset(); }}>체험 기록 처음으로 되돌리기</button>
      </HeaderDrop>
    </div>
  );
}

export default function Layout() {
  const st = useStore();
  const [mobile, setMobile] = useState(false);
  const [prof, setProf] = useState(!st.s.profile.set);
  const [q, setQ] = useState('');
  const [tour, setTour] = useState(false);
  const startTour = () => { setMobile(false); setProf(false); setTour(true); };
  const loc = useLocation();
  // 메뉴에서 페이지를 고르면 펼친 하위 메뉴를 닫는다. 포인터가 메뉴를 벗어날 때까지 다시 열리지 않게 한다.
  const [shut, setShut] = useState(null);
  // 터치로 위 메뉴를 누르면 하위 메뉴가 열려 있어야 하므로 닫지 않는다(클릭 이벤트에 입력 종류가 없는 브라우저도 있어 누를 때 기록)
  const pointer = useRef('mouse');
  const pick = (key) => { setShut(key); if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); };
  const nav = useNavigate();
  useEffect(() => { setMobile(false); window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);
  const submit = (e) => { e.preventDefault(); if (q.trim()) nav(`/search?q=${encodeURIComponent(q.trim())}`); };

  return (
    <div className="app">
      <div className="proto-bar">
        <Icon name="info" size={14} />
        <span>보고서 「현장친화적 교원 성장 플랫폼 구축 방안」(2026. 10. 21.)을 바탕으로 만든 <b>프로토타입</b>입니다. 사람·학교·수치는 모두 샘플이며, 누른 기록은 이 브라우저에만 남아요.</span>
      </div>
      <header className="hdr">
        <div className="hdr__in">
          <Link to="/" className="logo" aria-label="교원성장플랫폼 첫 화면">교원성장<span>플랫폼</span></Link>
          <nav className="gnb" aria-label="주 메뉴">
            {MENU.map((m) => (
              <div key={m.key} className={`gnb__item ${shut === m.key ? 'is-shut' : ''}`} onMouseEnter={() => setShut((k) => (k === m.key ? null : k))} onMouseLeave={() => setShut((k) => (k === m.key ? null : k))} onFocus={() => setShut((k) => (k === m.key ? null : k))} onKeyDown={(e) => { if (e.key === 'Escape') pick(m.key); }}>
                <NavLink to={m.items[0].to} onPointerDown={(e) => { pointer.current = e.pointerType; }} onClick={() => { const t = pointer.current; pointer.current = 'mouse'; if (t !== 'touch') pick(m.key); }} className={({ isActive }) => `gnb__link ${loc.pathname.startsWith(`/${m.key}`) || isActive ? 'is-on' : ''}`}>
                  <span className={`gnb__ico tone-${m.tone}`}><Icon name={m.icon} size={18} /></span>
                  <span className="gnb__txt"><b>{m.label}</b><small>{m.sub}</small></span>
                </NavLink>
                <div className="gnb__mega">
                  {m.items.map((it) => (
                    <NavLink key={it.to} to={it.to} className="gnb__sub" onClick={() => pick(m.key)}>
                      <span className="mono">{it.code}</span>
                      <span><b>{it.label}</b><small>{it.desc}</small></span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="hdr__tools">
            <button className="btn btn--sm btn--dark hdr__tour" onClick={startTour} aria-label="둘러보기"><Icon name="compass" size={16} /><span>둘러보기</span></button>
            <ProfileChip onOpen={() => setProf(true)} />
            <button className="iconbtn hdr__search-btn" aria-label="검색" onClick={() => nav('/search')}><Icon name="search" size={21} /></button>
            <Bell />
            <UserMenu onProfile={() => setProf(true)} />
            <button className="iconbtn hdr__burger" aria-label="메뉴 열기" onClick={() => setMobile(true)}><Icon name="menu" size={22} /></button>
          </div>
        </div>
      </header>

      <main className="main"><Outlet /></main>

      <footer className="foot">
        <div className="foot__in">
          <div>
            <span className="logo">교원성장<span>플랫폼</span></span>
            <p>비전 · 교사 주도의 자발적 성찰과 동행으로 함께 성장하는 경기교육 공동체</p>
          </div>
          <div className="foot__links">
            {MENU.map((m) => (
              <div key={m.key}>
                <b>{m.label}</b>
                {m.items.map((it) => <Link key={it.to} to={it.to}>{it.label}</Link>)}
              </div>
            ))}
          </div>
        </div>
        <p className="foot__note mono">PROTOTYPE · SAMPLE DATA · 2026</p>
      </footer>

      <ProfileModal open={prof} onClose={() => setProf(false)} />
      <Tour open={tour} onClose={() => setTour(false)} />

      {mobile && (
        <div className="drawer" onMouseDown={(e) => e.target === e.currentTarget && setMobile(false)}>
          <div className="drawer__panel" role="dialog" aria-label="전체 메뉴">
            <div className="drawer__head">
              <span className="logo">교원성장<span>플랫폼</span></span>
              <button className="iconbtn" onClick={() => setMobile(false)} aria-label="메뉴 닫기"><Icon name="x" /></button>
            </div>
            <button className="drawer__tour" onClick={startTour}><Icon name="compass" size={18} /><span><b>둘러보기</b> 이 플랫폼을 만든 이야기를 따라가 봐요</span><Icon name="right" size={14} /></button>
            <button className="drawer__profile" onClick={() => { setMobile(false); setProf(true); }}><Icon name="user" size={16} /><span><b>내 정보</b> {profileLabel(st.s.profile, st.s.profile.office.replace('교육지원청', ''))}</span><Icon name="right" size={14} /></button>
            <form className="searchbox" onSubmit={(e) => { submit(e); setMobile(false); }}>
              <Icon name="search" size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="통합 검색" aria-label="통합 검색" />
            </form>
            {MENU.map((m) => (
              <div key={m.key} className="drawer__group">
                <p><span className={`gnb__ico tone-${m.tone}`}><Icon name={m.icon} size={16} /></span>{m.label}</p>
                {m.items.map((it) => <NavLink key={it.to} to={it.to} className="drawer__link" onClick={() => setMobile(false)}><span className="mono">{it.code}</span>{it.label}</NavLink>)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
