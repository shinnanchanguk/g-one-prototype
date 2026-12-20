// 발표용 둘러보기 대본. 2026-12-20 제작진 회의에서 메뉴마다 나눈 의도를 키워드로 줄였다.
// 한 장 = 결론 한 줄(title) + 키워드(keys). 같은 말이 되풀이되지 않게 공통 원칙은 한 번만 크게 보여 준다
// ('흩어진 것을 한곳에'는 연수 장에서, '점수 아닌 성찰'은 성장 출발점 장에서).
// target: 밝힐 곳의 선택자 목록(여러 개면 모두 감싸는 상자). 없으면 가운데 큰 카드로 그림(visual)을 보여 준다.
// cmd: 화면 안쪽 상태를 맞추는 신호(성장 설계 단계, 성장 여정 탭).

export const SHORT_TEXT = '숏.한국/교원성장';
export const SHORT_URL = 'https://숏.한국/교원성장/';

export const CHAPTERS = [
  { key: 'open', label: '시작', min: 2 },
  { key: 'home', label: '첫 화면', min: 2 },
  { key: 'growth', label: '성장', min: 5 },
  { key: 'learn', label: '배움', min: 3 },
  { key: 'share', label: '나눔', min: 4 },
  { key: 'together', label: '동행', min: 3 },
  { key: 'close', label: '마무리', min: 1 },
];

export const STEPS = [
  // ── 시작
  {
    chap: 'open', route: '/', visual: 'cover',
    kicker: '교원성장플랫폼 프로토타입',
    title: '선생님이 머물고 싶은 플랫폼',
    keys: ['내가 세운 성장 목표에서 출발', '배움 · 나눔 · 동행으로 이어짐', '전문가 인증까지 한 줄로'],
  },
  {
    chap: 'open', route: '/', visual: 'compare',
    title: '업무처럼 느껴지던 플랫폼에서, 머물고 싶은 플랫폼으로',
    keys: ['기존 하이코칭의 한계에서 출발', 'TF 협의 내용을 그대로 담은 제안'],
  },
  {
    chap: 'open', route: '/', visual: 'axis',
    title: '모든 메뉴는 하나의 축으로 이어집니다',
    keys: ['스스로 세운 목표', '배움 · 나눔 · 동행', '세 단계를 모으면 전문가 인증', '강사 인력풀 · 멘토로'],
  },

  // ── 첫 화면
  {
    chap: 'home', route: '/', target: ['.home__contents'],
    title: '들어오자마자 필요한 콘텐츠가 보입니다',
    keys: ['설문·단계 없이 바로', '학교급 · 교과 · 지역에 맞춘 인기 콘텐츠', '고민별 입구 다섯 개', '정보는 깔끔하게, 많이 넣지 않기'],
  },
  {
    chap: 'home', route: '/', target: ['.home__soft'],
    title: '성장 설계는 숙제가 아니라, 필요해질 때',
    keys: ['안 해도 둘러보기는 그대로', '더 진지하게 찾고 싶을 때 선택', '접근 부담 낮추기'],
  },
  {
    chap: 'home', route: '/', target: ['.home__side'],
    title: '살아 있는 플랫폼: 쫑알쫑알이 첫 화면에',
    keys: ['실시간으로 쌓이는 선생님들의 글', '그 자리에서 바로 댓글', '황량한 게시판 대신 교류하는 공간'],
  },

  // ── 성장
  {
    chap: 'growth', route: '/growth/design', cmd: { growth: 0 }, target: ['.stepper', '.tour-gd'],
    title: '“어떤 교사가 되고 싶은가”에서 시작합니다',
    keys: ['평가가 아닌 내 고민 한 줄', '자신 없는 것도, 더 잘하고 싶은 것도', '내 경험 · 내 이야기로 설계'],
    flow: '여기서 세운 목표가 이후 모든 메뉴의 길잡이가 돼요',
  },
  {
    chap: 'growth', route: '/growth/design', cmd: { growth: 1 }, target: ['.tour-gd'],
    title: '점수 매기기 대신, 스스로 돌아보기',
    keys: ['기존 역량 진단 10개 영역은 살림', '십각형을 다 채울 필요 없음', '하나만 잘해도 잘하는 교사', '“다른 선생님께 알려 줄 수 있어요” = 나의 전문성'],
    visual: 'decagon',
  },
  {
    chap: 'growth', route: '/growth/design', cmd: { growth: 2 }, target: ['.tour-gd-radar'], wait: 1000,
    title: '남과 비교하지 않고, 지난 나와 비교합니다',
    keys: ['평균 대비 그래프는 없앰', '3월의 나와 오늘의 나', '관심이 옮겨 간 길이 보임', 'AI가 고민 글에서 성장 키워드'],
  },
  {
    chap: 'growth', route: '/growth/design', cmd: { growth: 3 }, target: ['.tour-gd'],
    title: '딱 필요한 도움을 바로 이어 줍니다',
    keys: ['함께 키울 영역마다 연수 · 모듈 · 학습방 · 멘토', '눌러도 설계가 끊기지 않게 창으로', '간단한 해결책처럼 요약'],
  },
  {
    chap: 'growth', route: '/growth/design', cmd: { growth: 4 }, target: ['.tour-gd'],
    title: '목표를 세우면 배움 · 나눔 · 동행 과제가 따라옵니다',
    keys: ['올해 · 이번 달의 내 목표', '과제가 세 단계로 나뉨', '저장하면 성장 여정에 바로 연결'],
    flow: '이 목표에 맞는 연수 · 모듈 · 멘토가 배움과 동행에서 먼저 보여요',
  },
  {
    chap: 'growth', route: '/growth/journey', cmd: { journey: 'roadmap' }, target: ['.goals'],
    title: '설계 한 번이 목표 카드 한 장, 나만의 포트폴리오',
    keys: ['목표마다 달성 정도를 눈으로', '연수 이수 · 멘토링 · 연구 활동이 쌓임', '뱃지와 포인트로 기록'],
  },
  {
    chap: 'growth', route: '/growth/journey', cmd: { journey: 'album' }, target: ['.sguide'], visual: 'rings',
    title: '나에서 학교 안으로, 학교 밖으로 넓어지는 성장',
    keys: ['배움: 스스로 공부', '나눔: 학교 안에서 수업 · 자료 나누기', '동행: 학교 밖 동료를 돕기', '세 단계를 모으면 전문가 인증 자동', '뱃지는 평가가 아니라 성취의 재미'],
  },

  // ── 배움
  {
    chap: 'learn', route: '/learn/trainings', target: ['.filters', '.chips--scroll'], visual: 'gather',
    title: '흩어져 있던 것을 한곳에 모읍니다',
    keys: ['새 연수를 만드는 게 아니라 모아 주기', '직무(NEIS 인정) · 자율 한눈에', '대면 · 원격 · 주관 기관 · 인정 시간'],
    note: '교육자료 · 공개수업 · 공동체 · 성과나눔도 같은 원칙이에요',
  },
  {
    chap: 'learn', route: '/learn/trainings', target: ['.goalbar', '.tcards .tcard.is-goal'],
    title: '내 성장 목표에 맞는 연수에는 표시가',
    keys: ['성장 설계 목표와 같은 분야를 표시', '내 목표에 맞는 것만 모아 보기', '시켜서 듣는 연수에서 스스로 고르는 배움으로'],
  },
  {
    chap: 'learn', route: '/learn/modules', target: ['.modgrid'],
    title: '배움 모듈: 한 주제로 묶은 배움 꾸러미',
    keys: ['연수 · 영상 · 자료 · 실천 과제를 한 묶음', '새 학기 학교 연수(연구학교 · 중점학교 이해)', '우리 학교 공유로 같은 비전', '남이 만든 모듈 담아 바쁜 시간 아끼기'],
  },
  {
    chap: 'learn', route: '/learn/materials', target: ['.tour-matcats', '.mgrid'],
    title: '선생님이 만든 자료가 모이는 곳',
    keys: ['장학 · 수업 · 학급 운영 · 업무 자료', '연수 · 모듈과 같은 분야로 찾기', '올린 자료는 뱃지 · 전문가 인증에 반영'],
  },
  {
    chap: 'learn', route: '/learn/rooms', target: ['.studylist'],
    title: '학습방: 내 강의실',
    keys: ['신청한 연수 · 담은 모듈의 진도', '마치면 성장 여정 포트폴리오로'],
  },

  // ── 나눔
  {
    chap: 'share', route: '/share/classes', target: ['.calwrap'], visual: 'scope',
    title: '공개수업을 한 달 달력 하나로',
    keys: ['공문을 하나씩 열어 볼 필요 없이', '과목 · 날짜 · 주제가 한눈에', '우리 학교 · 지원청 · 도 단위가 한곳에', '소수 교과도 먼 곳의 수업까지'],
    flow: '수업을 열고 보는 일이 성장 여정의 2단계 나눔으로 쌓여요',
  },
  {
    chap: 'share', route: '/share/classes', target: ['.tabs--page'],
    title: '공개수업은 가장 빠른 성장의 길',
    keys: ['평소 20분 준비가 2주의 고민으로', '보여 주는 수업이 나를 키움', '서로 보며 배우기', '가장 힘을 실은 파트', '“나도 나눠 보고 싶다”'],
  },
  {
    chap: 'share', route: '/share/communities', target: ['.cgrid'],
    title: '흩어진 교사 모임도 한곳에',
    keys: ['연구회 · 전문적학습공동체 · 동호회 · 소모임', '전문성 키우기 (예: 독서 인문 연구회)', '소진될 땐 회복 (예: 러닝 크루)', '공동체마다 게시판 · 자료'],
    flow: '공동체에서 발표하고 나눈 것도 내 목표의 나눔 과제로 이어져요',
  },
  {
    chap: 'share', route: '/share/outcomes', target: ['.ogrid'],
    title: '성과 보고서가 다음 학교의 길잡이로',
    keys: ['연구학교 · 실천학교 · 교사 연구년', '막연함과 두려움을 실제 사례로', '인수인계 공백 메우기', '보내고 끝나지 않고 남겨서 나누기'],
    flow: '내가 남긴 보고서는 다음 선생님의 배움이 돼요',
  },

  // ── 동행
  {
    chap: 'together', route: '/together/worries', target: ['.wlist'],
    title: '이 플랫폼에서 가장 살아 있는 메뉴',
    keys: ['수업 · 업무 · 학생 관계 고민을 바로', '고민을 올리는 사람이 곧 해결사', '사설 단톡방 대신 교육청의 공식 공간'],
  },
  {
    chap: 'together', route: '/together/mentors', target: ['.mtgrid'],
    title: '누구나 멘토이자 멘티',
    keys: ['성장 목표에 맞는 멘토 찾기', '검증된 전문가는 우수멘토로', '가능한 시간 보고 바로 신청'],
  },
  {
    chap: 'together', route: '/together/instructors', target: ['.pagehead', '.filters'],
    title: '인맥이 아니라 검증으로 강사를 초빙',
    keys: ['개인 인맥에 기대던 학교 연수 강사', '세 단계 뱃지 전문가가 강사 인력풀로', '초빙 요청부터 후기까지 한 흐름'],
  },
  {
    chap: 'together', route: '/together/mentoring', target: ['.mentorings'],
    title: '신청부터 해결까지 한눈에',
    keys: ['수락 · 일정 확정은 알림으로', '고민이 풀린 정도를 기록', '멘토로 도운 일, 멘티로 받은 도움 함께'],
  },

  // ── 마무리
  {
    chap: 'close', route: '/', visual: 'closing',
    title: '머물고, 나누고 싶은 플랫폼',
    keys: ['그대로 구현되면 매일 들르고 싶은 곳', '도움을 받고, 또 도움을 드리는 곳', '직접 둘러보세요'],
  },
];
