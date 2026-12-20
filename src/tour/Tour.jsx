import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { clearTourCmd, tourCmd } from './bus.js';
import { CHAPTERS, STEPS } from './script.js';
import { Axis, QrBox, Visual } from './visuals.jsx';

// 발표용 둘러보기: 화면을 옮겨 다니며 한 곳을 밝히고, 옆 말풍선에 결론 한 줄과 키워드를 띄운다.
// 넘기기: 다음 · 이전 단추, 키보드 → ← (발표 리모컨의 PageDown · PageUp 도), Esc 로 닫기.
// 밝힌 곳은 눌리지 않게 덮어 두어 발표 중 실수로 화면이 바뀌지 않게 한다.

const PAD = 10;
const GAP = 16;
const EDGE = 12;
const HEAD_OFFSET = 96; // 머리말 아래로 대상의 윗선을 맞춘다

function unionRect(sels) {
  const rs = sels.map((s) => document.querySelector(s)).filter(Boolean).map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  if (!rs.length) return null;
  const top = Math.min(...rs.map((r) => r.top)), left = Math.min(...rs.map((r) => r.left));
  const bottom = Math.max(...rs.map((r) => r.bottom)), right = Math.max(...rs.map((r) => r.right));
  return { top, left, bottom, right, width: right - left, height: bottom - top };
}

const narrowNow = () => window.innerWidth < 760;

export default function Tour({ open, onClose }) {
  const nav = useNavigate();
  const loc = useLocation();
  const [idx, setIdx] = useState(0);
  const [hole, setHole] = useState(null);
  const [toc, setToc] = useState(false);
  const [narrow, setNarrow] = useState(narrowNow);
  const [bubble, setBubble] = useState(null);
  const bubbleRef = useRef(null);
  const step = STEPS[idx];
  const chapIdx = CHAPTERS.findIndex((c) => c.key === step.chap);
  const center = !step.target;

  const go = useCallback((i) => { setToc(false); setIdx(Math.max(0, Math.min(STEPS.length - 1, i))); }, []);
  const close = useCallback(() => { clearTourCmd(); setHole(null); onClose(); }, [onClose]);

  useEffect(() => { if (open) { setIdx(0); setToc(false); } }, [open]);

  // 단계가 바뀌면 화면을 옮기고, 화면 안쪽 상태를 맞춘다
  useEffect(() => {
    if (!open) return;
    if (loc.pathname !== step.route) nav(step.route);
    if (step.cmd) tourCmd(step.cmd);
  }, [open, idx]); // eslint-disable-line react-hooks/exhaustive-deps

  // 대상이 그려질 때까지 기다렸다가 머리말 아래로 스크롤해 둔다
  useEffect(() => {
    if (!open) return undefined;
    setHole(null);
    if (center) { window.scrollTo({ top: 0, behavior: 'smooth' }); return undefined; }
    let done = false;
    const t0 = performance.now();
    const settle = (step.wait ?? 0) + 250;
    const tick = () => {
      if (done) return;
      const r = unionRect(step.target);
      if (r && performance.now() - t0 > settle) {
        const want = narrowNow() ? 64 : HEAD_OFFSET;
        const top = Math.max(0, window.scrollY + r.top - want);
        window.scrollTo({ top, behavior: narrowNow() ? 'auto' : 'smooth' });
        done = true;
        return;
      }
      if (performance.now() - t0 > 4000) { done = true; return; }
      setTimeout(tick, 80);
    };
    tick();
    return () => { done = true; };
  }, [open, idx]); // eslint-disable-line react-hooks/exhaustive-deps

  // 밝힐 곳과 말풍선 자리를 매 프레임 다시 잰다(스크롤 · 화면 크기 · 늦게 그려지는 내용)
  useLayoutEffect(() => {
    if (!open) return undefined;
    let raf;
    const loop = () => {
      const n = narrowNow();
      setNarrow((v) => (v === n ? v : n));
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      let h = null;
      let pos = null;
      const b = bubbleRef.current;
      const bw = b?.offsetWidth ?? 0, bh = b?.offsetHeight ?? 0;
      if (!center) {
        const r = unionRect(step.target);
        if (r) {
          const top = Math.max(EDGE, r.top - PAD), left = Math.max(EDGE, r.left - PAD);
          let bottom = Math.min(vh - EDGE, r.bottom + PAD);
          const right = Math.min(vw - EDGE, r.right + PAD);
          const spaceR = vw - right - GAP - EDGE, spaceL = left - GAP - EDGE;
          if (n) {
            // 휴대폰: 말풍선은 아래에 붙어 있으니 밝힌 곳은 그 위까지만
            bottom = Math.min(bottom, vh - bh - 8 - GAP);
          } else if (spaceR >= bw) pos = { left: right + GAP, top };
          else if (spaceL >= bw) pos = { left: left - GAP - bw, top };
          else {
            // 옆자리가 없으면 밝힌 곳을 위쪽으로 줄이고 말풍선을 바로 아래에 둔다
            bottom = Math.min(bottom, vh - EDGE - bh - GAP);
            pos = { left: Math.min(right - bw, left + (right - left) / 2 - bw / 2), top: bottom + GAP };
          }
          if (bottom - top > 24 && right - left > 24) h = { top, left, width: right - left, height: bottom - top };
        }
      }
      setHole((p) => (same(p, h) ? p : h));
      if (b && !center && !n) {
        if (!pos) pos = { left: vw - bw - EDGE * 2, top: vh - bh - EDGE * 2 };
        pos.left = Math.max(EDGE, Math.min(pos.left, vw - bw - EDGE));
        pos.top = Math.max(EDGE, Math.min(pos.top, vh - bh - EDGE));
        setBubble((p) => (p && Math.abs(p.left - pos.left) < 0.5 && Math.abs(p.top - pos.top) < 0.5 ? p : pos));
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [open, idx, center, step.target]);

  // 키보드
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      if ((e.key === ' ' || e.key === 'Enter') && e.target instanceof HTMLElement && e.target.closest('button, a')) return;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(idx + 1); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(idx - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(STEPS.length - 1); }
      else if (e.key === 'Escape') { e.preventDefault(); if (toc) setToc(false); else close(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, idx, toc, go, close]);

  useEffect(() => { if (open) bubbleRef.current?.focus({ preventScroll: true }); }, [open, idx]);

  if (!open) return null;
  const last = idx === STEPS.length - 1;
  const chapSteps = STEPS.filter((s) => s.chap === step.chap);
  const inChap = chapSteps.indexOf(step) + 1;

  const controls = (
    <div className="tour__nav">
      <button className="btn btn--line btn--sm" onClick={() => go(idx - 1)} disabled={idx === 0}><Icon name="left" size={15} />이전</button>
      <span className="mono tour__count">{idx + 1} / {STEPS.length}</span>
      {last
        ? <button className="btn btn--dark btn--sm" onClick={close}>마치고 둘러보기<Icon name="check" size={15} /></button>
        : <button className="btn btn--dark btn--sm" onClick={() => go(idx + 1)}>다음<Icon name="right" size={15} /></button>}
    </div>
  );

  const head = (
    <div className="tour__head">
      <button className={`tour__chap ${toc ? 'is-on' : ''}`} onClick={() => setToc(!toc)} aria-expanded={toc} aria-label="목차 열기">
        <Icon name="list" size={15} /><span>{CHAPTERS[chapIdx].label}</span><small className="mono">{inChap}/{chapSteps.length}</small><Icon name="down" size={13} />
      </button>
      <div className="tour__bar" aria-hidden><span style={{ width: `${((idx + 1) / STEPS.length) * 100}%` }} /></div>
      <button className="iconbtn iconbtn--sm" onClick={close} aria-label="둘러보기 닫기"><Icon name="x" size={16} /></button>
    </div>
  );

  const tocList = toc && (
    <ol className="tour__toc">
      {CHAPTERS.map((c, i) => {
        const first = STEPS.findIndex((s) => s.chap === c.key);
        const n = STEPS.filter((s) => s.chap === c.key).length;
        return (
          <li key={c.key}>
            <button className={i === chapIdx ? 'is-on' : ''} onClick={() => go(first)}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span><b>{c.label}</b><small className="mono">{n}장 · 약 {c.min}분</small>
            </button>
          </li>
        );
      })}
    </ol>
  );

  const body = (
    <>
      {step.kicker && <p className="mono tour__kicker">{step.kicker}</p>}
      <h2 className="tour__title">{step.title}</h2>
      <ul className="tour__keys">{step.keys.map((k) => <li key={k}>{k}</li>)}</ul>
      {step.flow && <p className="tour__flow"><Icon name="route" size={15} />{step.flow}</p>}
      {step.note && <p className="tour__note"><Icon name="layers" size={15} />{step.note}</p>}
    </>
  );

  return createPortal(
    <div className={`tour ${center ? 'tour--center' : ''} ${narrow ? 'tour--narrow' : ''}`} role="dialog" aria-modal="true" aria-label="교원성장플랫폼 둘러보기">
      <div className="tour__shield" onMouseDown={(e) => e.preventDefault()} />
      {!center && <div className={`tour__hole ${hole ? '' : 'is-off'}`} style={hole ?? undefined} aria-hidden />}
      {center ? (
        <div className={`tour__stage tour__stage--${step.visual}`} ref={bubbleRef} tabIndex={-1}>
          {head}
          {tocList}
          {step.visual === 'cover' || step.visual === 'closing' ? (
            <div className="tour__cover">
              <div className="tour__cover-main">
                {body}
                {step.visual === 'closing' && <Axis compact />}
              </div>
              <QrBox size={narrow ? 168 : 216} />
            </div>
          ) : (
            <>
              {body}
              <div className="tour__visual"><Visual kind={step.visual} /></div>
            </>
          )}
          {controls}
        </div>
      ) : (
        <div className={`tour__bubble ${step.visual ? 'tour__bubble--wide' : ''}`} ref={bubbleRef} tabIndex={-1} style={narrow ? undefined : (bubble ? { left: bubble.left, top: bubble.top } : { visibility: 'hidden' })}>
          {head}
          {tocList}
          {body}
          {step.visual && <div className="tour__visual tour__visual--sm"><Visual kind={step.visual} /></div>}
          {controls}
        </div>
      )}
    </div>,
    document.body,
  );
}

const same = (a, b) => (!a && !b) || (a && b && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5);
