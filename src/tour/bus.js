import { useEffect, useRef } from 'react';

// 튜토리얼이 화면 안쪽 상태(성장 설계 단계, 성장 여정 탭)를 바꿀 때 쓰는 신호.
// 페이지는 useTourCmd 로 받아서 자기 상태만 바꾼다. 튜토리얼이 꺼져 있으면 아무 신호도 오지 않는다.
const EVT = 'g-tour-cmd';
let last = {};

export function tourCmd(detail) {
  last = { ...last, ...detail };
  window.dispatchEvent(new CustomEvent(EVT, { detail }));
}
export const clearTourCmd = () => { last = {}; };

export function useTourCmd(handler) {
  const fn = useRef(handler);
  fn.current = handler;
  useEffect(() => {
    // 화면이 막 그려지는 순간에 온 신호도 놓치지 않게, 처음 그릴 때 마지막 신호를 한 번 받는다
    if (Object.keys(last).length) fn.current(last);
    const on = (e) => fn.current(e.detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
}
