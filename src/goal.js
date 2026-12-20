import { useMemo } from 'react';
import { AREAS } from './data/seed.js';
import { useStore } from './store.jsx';

// 성장 설계에서 세운 목표가 배움 메뉴의 길잡이가 되게 한다(2026-12-20 회의: "내가 설정한 성장 여정에 해당하는 것들 있으면 하이라이트").
// 아직 다 마치지 않은 목표의 영역을 연수·모듈·자료의 분야로 바꿔, 그 분야 카드에 '내 성장 목표' 표시를 붙인다.
const CAT_OF = Object.fromEntries(AREAS.map((a) => [a.key, a.cat]));

export function useGoalCats() {
  const st = useStore();
  const done = st.s.taskDone ?? {};
  // 내가 성장 설계에서 직접 세운 목표(최근 것부터)를 먼저, 그다음 예시 목표 순서
  const goals = useMemo(() => [...st.s.goals].reverse().concat(st.goalsAll.filter((g) => !st.s.goals.includes(g))), [st.s.goals, st.goalsAll]);
  return useMemo(() => {
    // 마치지 않은 목표 가운데 앞의 두 개만 길잡이로 쓴다(표시가 너무 많으면 표시의 뜻이 흐려진다)
    const open = goals.filter((g) => g.tasks.some((t, i) => !(done[`${g.id}-${i}`] ?? t.done))).slice(0, 2);
    const byCat = new Map();
    open.forEach((g) => { const c = CAT_OF[g.area]; if (c && !byCat.has(c)) byCat.set(c, g); });
    return { goals: open, cats: byCat, goalOf: (cat) => byCat.get(cat) ?? null };
  }, [goals, done]);
}
