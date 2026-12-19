// 헤어져야 할까? 테스트 — 콘텐츠·채점
// 근거: 『연애 퀀텀점프』(돌봄 소진·애착·성향 vs 행동 구분), Gottman 네 가지 독(비난·경멸·방어·담쌓기),
// Rusbult 투자 모델(만족·대안·투자), Joel 외(2018) 머무는/떠나는 이유 연구, 교제폭력 체크리스트.

export type Domain =
  | 'safety' // 안전: 폭력·통제·협박
  | 'respect' // 존중: 경멸·비난
  | 'conflict' // 갈등 회복: 방어·담쌓기·화해
  | 'trust' // 신뢰
  | 'warmth' // 정서적 거리 (높을수록 멀어짐)
  | 'balance' // 공정성·돌봄 소진
  | 'future' // 가치관·미래
  | 'bond' // 머무는 이유 — 긍정(좋아서)
  | 'inertia' // 머무는 이유 — 정·투자·두려움
  | 'me'; // 나의 불안

export type Question = { id: string; d: Domain; q: string; reverse?: boolean };

// 0 전혀 아니다 · 1 가끔 · 2 자주 · 3 거의 항상
export const SCALE = ['전혀 아니다', '가끔 그렇다', '자주 그렇다', '거의 항상'];

export const QUESTIONS: Question[] = [
  // 존중
  { id: 'r1', d: 'respect', q: '대화할 때 상대가 한숨, 비웃음, 눈 굴리기로 나를 깎아내린다' },
  { id: 'r2', d: 'respect', q: '"넌 원래 그래", "너 같은 사람이 뭘 알아" 같은 말을 듣는다' },
  { id: 'r3', d: 'respect', q: '솔직히 나도 상대가 한심하게 느껴질 때가 있다' },
  { id: 'r4', d: 'respect', q: '다른 사람 앞에서 상대가 나를 무시하거나 놀린다' },
  // 갈등 회복
  { id: 'c1', d: 'conflict', q: '같은 문제로 몇 달째 같은 싸움을 반복한다' },
  { id: 'c2', d: 'conflict', q: '싸우면 한쪽이 입을 닫거나 연락을 끊고 버틴다' },
  { id: 'c3', d: 'conflict', q: '싸운 뒤 제대로 사과하거나 화해하지 않고 대충 넘어간다' },
  { id: 'c4', d: 'conflict', q: '내가 서운함을 말하면 "너는?" 하고 되받아친다' },
  // 신뢰
  { id: 't1', d: 'trust', q: '상대의 말이 사실인지 확인하고 싶어질 때가 있다' },
  { id: 't2', d: 'trust', q: '바람, 거짓말, 큰 약속 어김이 있었고 아직 해결되지 않았다' },
  { id: 't3', d: 'trust', q: '상대가 무언가를 숨긴다는 느낌이 든다' },
  // 정서적 거리
  { id: 'w1', d: 'warmth', q: '내가 오늘 있었던 일을 꺼내도 상대가 건성으로 듣는다' },
  { id: 'w2', d: 'warmth', q: '같이 있어도 각자 휴대폰만 보는 시간이 대부분이다' },
  { id: 'w3', d: 'warmth', q: '스킨십이나 애정 표현이 눈에 띄게 줄었고, 그게 아무렇지도 않다' },
  { id: 'w4', d: 'warmth', q: '좋은 일이 생겼을 때 상대가 제일 먼저 생각나지 않는다' },
  // 공정성·돌봄 소진
  { id: 'b1', d: 'balance', q: '연락, 약속, 기념일 챙기기를 거의 나 혼자 한다' },
  { id: 'b2', d: 'balance', q: '상대 기분을 맞추느라 내 감정은 늘 뒤로 미룬다' },
  { id: 'b3', d: 'balance', q: '만나고 돌아오면 충전되기보다 기운이 빠진다' },
  // 미래·가치관
  { id: 'f1', d: 'future', q: '돈, 결혼, 아이, 일 같은 큰 주제에서 생각이 정반대다' },
  { id: 'f2', d: 'future', q: '이 사람과 3년 뒤를 떠올리면 기대보다 한숨이 먼저 나온다' },
  { id: 'f3', d: 'future', q: '고쳐달라고 몇 번을 말해도 바뀌지 않는 문제가 있다' },
  // 안전 (하나라도 해당하면 결과보다 안전이 우선)
  { id: 's1', d: 'safety', q: '휴대폰 검사, 위치 공유 강요 등으로 나를 감시한다' },
  { id: 's2', d: 'safety', q: '친구나 가족을 못 만나게 하거나 만나면 화를 낸다' },
  { id: 's3', d: 'safety', q: '헤어지자고 하면 자해하거나 나를 해치겠다는 식으로 말한다' },
  { id: 's4', d: 'safety', q: '물건을 던지거나 밀치기, 때리기 같은 행동이 있었다' },
  // 머무는 이유
  { id: 'p1', d: 'bond', q: '이 사람과 있을 때 나는 가장 나다워진다' },
  { id: 'p2', d: 'bond', q: '힘든 일이 생기면 여전히 이 사람에게 기대고 싶다' },
  { id: 'p3', d: 'bond', q: '문제만 풀리면 이 사람과 계속 함께하고 싶다' },
  { id: 'i1', d: 'inertia', q: '헤어지지 못하는 건 함께한 시간이 아까워서다' },
  { id: 'i2', d: 'inertia', q: '혼자가 되는 것, 다시 누군가를 만나는 게 막막하다' },
  { id: 'i3', d: 'inertia', q: '주변 시선이나 같이 얽힌 것들(집, 돈, 친구) 때문에 못 헤어진다' },
  // 나
  { id: 'm1', d: 'me', q: '답장이 조금만 늦어도 혹시 마음이 식었나 불안해진다' },
  { id: 'm2', d: 'me', q: '연애할 때마다 비슷한 지점에서 비슷한 문제로 무너진다' },
];

export const DOMAIN_LABEL: Record<Domain, string> = {
  safety: '안전',
  respect: '존중',
  conflict: '갈등 회복력',
  trust: '신뢰',
  warmth: '정서적 온도',
  balance: '주고받기 균형',
  future: '함께 그리는 미래',
  bond: '좋아서 머무는 마음',
  inertia: '정·미련으로 버티는 힘',
  me: '나의 불안',
};

// 진단표에 보여줄 6개 영역 (점수가 높을수록 건강하게 뒤집어서 표시)
export const HEALTH_DOMAINS: Domain[] = ['respect', 'conflict', 'trust', 'warmth', 'balance', 'future'];

export const ADVICE: Record<Exclude<Domain, 'safety' | 'bond' | 'inertia' | 'me'>, { title: string; why: string; todo: string[] }> = {
  respect: {
    title: '존중이 무너지고 있어요',
    why: '부부 연구에서 가장 강하게 이별을 예고한 신호는 싸움의 횟수가 아니라 "경멸"이었어요. 비웃음과 무시는 문제가 아니라 사람을 공격해요.',
    todo: [
      '"너는 왜 맨날"을 "나는 ~할 때 서운했어, ~해줬으면 해"로 바꿔 말하기',
      '하루 한 번, 상대가 잘한 일 하나를 구체적으로 말해주기',
      '남들 앞에서 놀림을 당했다면 그날 바로 "그건 싫었어"라고 선 긋기',
    ],
  },
  conflict: {
    title: '싸움이 끝나지 않고 쌓이고 있어요',
    why: '건강한 커플도 싸워요. 차이는 싸운 뒤 회복하느냐예요. 같은 싸움의 반복과 담쌓기는 문제가 해결되지 않고 쌓이고 있다는 뜻이에요.',
    todo: [
      '감정이 너무 끓어오르면 "20분만 쉬고 다시 얘기하자"고 시간 정해서 멈추기',
      '반복되는 싸움 하나를 골라 "각자 원하는 것"만 종이에 적어 맞춰보기',
      '싸운 날 안에 "아까 그 말은 미안해" 한마디로 마무리하는 규칙 만들기',
    ],
  },
  trust: {
    title: '신뢰에 금이 가 있어요',
    why: '헤어짐을 고민하는 사람들이 가장 많이 꼽는 이유 중 하나가 신뢰가 깨진 경험이에요. 덮어둔 의심은 시간이 지나도 저절로 사라지지 않아요.',
    todo: [
      '의심을 혼자 키우지 말고 "이 부분이 계속 마음에 걸려"라고 한 번은 꺼내기',
      '상대에게 바라는 행동을 구체적으로 정하기 (예: 늦으면 미리 연락)',
      '정해둔 기간 동안 약속이 지켜지는지 감정이 아니라 행동으로 보기',
    ],
  },
  warmth: {
    title: '마음의 온도가 식고 있어요',
    why: '상대가 건네는 작은 말 걸기에 반응하는 비율이 오래가는 커플과 헤어지는 커플을 가른다는 연구가 있어요. 무관심이 쌓이면 다툼보다 더 빨리 멀어져요.',
    todo: [
      '하루 10분, 폰 내려놓고 "오늘 제일 좋았던 순간"만 서로 묻기',
      '상대의 사소한 말에도 고개 돌려 대답해주기 (말 걸기에 응답하기)',
      '처음 만났을 때 자주 가던 곳, 자주 하던 걸 한 번 다시 해보기',
    ],
  },
  balance: {
    title: '한쪽만 닳고 있어요',
    why: '주기만 하는 사랑은 충전기 없는 배터리와 같아요. 줄수록 닳고, 바닥나는 순간 갑자기 말이 없어지거나 떠나요. 권태가 아니라 소진일 수 있어요.',
    todo: [
      '내가 하는 일 목록을 적고, 그중 하나를 상대에게 맡겨보기',
      '"괜찮아" 대신 "나 요즘 좀 지쳤어"라고 솔직하게 말하기',
      '일주일에 하루는 연인보다 나를 먼저 챙기는 날로 정하기',
    ],
  },
  future: {
    title: '그리는 미래가 달라요',
    why: '타고난 성향은 잘 안 바뀌지만, 소비 습관 같은 행동은 노력으로 바뀌어요. 다만 결혼·아이·돈에 대한 근본 가치가 정반대라면 그건 충분히 이별 사유가 될 수 있어요.',
    todo: [
      '"바뀔 수 있는 문제"와 "바뀌지 않는 가치"를 둘로 나눠 적어보기',
      '절대 양보 못 하는 것 3가지를 각자 적어 서로 보여주기',
      '바뀔 수 있는 문제에는 기한(예: 3개월)을 정하고 변화가 있는지 보기',
    ],
  },
};

export type ResultKey = 'safety' | 'leave' | 'crossroad' | 'tired' | 'healthy';

export type Result = {
  key: ResultKey;
  emoji: string;
  label: string;
  title: string;
  color: string;
  summary: string;
  consult: string[];
  plan: { title: string; steps: string[] };
};

export const RESULTS: Record<ResultKey, Result> = {
  safety: {
    key: 'safety',
    emoji: '🚨',
    label: '안전 우선',
    title: '고민보다 내 안전이 먼저예요',
    color: '#FF4D4D',
    summary:
      '체크한 항목 중에 감시, 고립, 협박, 폭력 같은 위험 신호가 있어요. 이건 노력이나 대화로 고칠 문제가 아니라 사랑이라는 이름의 통제예요. 지금은 관계를 개선할지보다 나를 지키는 게 먼저예요.',
    consult: [
      '"내가 잘하면 달라지겠지"라는 생각이 가장 위험해요. 이런 행동은 대부분 시간이 지나며 더 심해져요.',
      '오래 만났을수록, 함께 얽힌 게 많을수록 떠나기 어려워져요. 그건 당신이 약해서가 아니라 누구나 그래요.',
      '혼자 결정하지 말고 믿을 수 있는 사람 한 명에게 지금 상황을 알려두세요.',
    ],
    plan: {
      title: '지금 할 수 있는 일',
      steps: [
        '위급하면 112 (말하기 어려우면 112 문자 신고)',
        '상담과 보호가 필요하면 1366 (24시간, 교제폭력·스토킹 상담)',
        '날짜가 보이는 사진, 메시지, 녹음 등 기록을 따로 안전한 곳에 보관하기',
        '헤어짐을 말할 때는 둘만 있는 장소를 피하고, 주변에 미리 알리기',
      ],
    },
  },
  leave: {
    key: 'leave',
    emoji: '🥀',
    label: '이별을 진지하게 고려할 단계',
    title: '사랑보다 정으로 버티고 있어요',
    color: '#E0485A',
    summary:
      '존중, 신뢰, 마음의 온도가 함께 낮아져 있고, 이 사람이라서 머물고 싶은 마음은 약해요. 지금 관계를 붙잡고 있는 건 사랑보다 함께한 시간과 혼자가 되는 두려움일 가능성이 커요.',
    consult: [
      '오래 사귈수록 "아까워서" 못 헤어지는 건 자연스러운 심리예요. 하지만 이미 쓴 시간은 돌아오지 않고, 앞으로의 시간은 아직 내 거예요.',
      '헤어짐을 고민하는 사람의 절반 정도는 머물 이유와 떠날 이유를 동시에 갖고 있어요. 흔들리는 게 정상이에요. 다만 오래 흔들릴수록 내가 닳아요.',
      '마지막으로 노력해보고 싶다면, 기간과 기준을 정해서 해보세요. 그래도 변하지 않으면 그게 답이에요.',
    ],
    plan: {
      title: '후회 없는 결정을 위한 3단계',
      steps: [
        '이 관계에서 절대 양보 못 하는 것 3가지를 적어보기',
        '상대에게 한 번은 분명하게 말하기: "이게 안 바뀌면 나는 더 못 가"',
        '4주 동안 말이 아니라 행동이 바뀌는지만 보기. 그대로라면 정리를 준비하기',
        '헤어진 뒤 버틸 수 있게 친구, 일정, 루틴을 미리 채워두기',
      ],
    },
  },
  crossroad: {
    key: 'crossroad',
    emoji: '🚦',
    label: '갈림길',
    title: '지금 바꾸지 않으면 끝나는 지점이에요',
    color: '#FF8A3D',
    summary:
      '문제가 꽤 쌓였지만 아직 이 사람을 좋아하는 마음과 지킬 만한 것들이 남아 있어요. 이대로 가면 서로 상처만 커지고, 제대로 손보면 다시 단단해질 수 있는 갈림길이에요.',
    consult: [
      '이 단계에서 가장 흔한 실수는 "좋아지겠지" 하고 그냥 두는 거예요. 저절로 좋아지는 관계는 거의 없어요.',
      '한 사람만 노력하면 오래 못 가요. 둘 다 바꾸겠다고 말하는 게 출발점이에요.',
      '둘이서 대화가 자꾸 싸움으로 끝난다면 커플 상담을 받아보는 것도 방법이에요.',
    ],
    plan: {
      title: '8주 관계 리셋 플랜',
      steps: [
        '1~2주: 가장 아픈 문제 하나만 골라서 서로 원하는 것 말하기',
        '3~4주: 매일 10분 대화, 싸우면 20분 쉬고 다시 얘기하는 규칙 지키기',
        '5~6주: 상대가 잘한 점 매일 하나씩 말해주기',
        '7~8주: 이 테스트를 다시 해보고 점수가 나아졌는지 같이 보기',
      ],
    },
  },
  tired: {
    key: 'tired',
    emoji: '🔋',
    label: '지친 관계',
    title: '식은 게 아니라 방전된 거예요',
    color: '#F5C542',
    summary:
      '존중과 신뢰는 아직 괜찮은데, 마음의 온도가 떨어졌거나 한쪽이 많이 지쳐 있어요. 권태기처럼 보이지만 사랑이 끝났다기보다 충전이 필요한 상태에 가까워요.',
    consult: [
      '돌봄에 지친 사람은 싸우지 않고 조용히 멀어져요. 그래서 "갑자기 변했다"처럼 보이지만 사실은 오래전부터 닳고 있었던 거예요.',
      '"내가 뭘 잘못했어?", "예전처럼 해줘" 같은 말은 남은 에너지마저 빼앗아요. 다그치기보다 쉬게 해주세요.',
      '지금 필요한 건 헤어짐이 아니라 리듬을 바꾸는 거예요.',
    ],
    plan: {
      title: '재충전 플랜',
      steps: [
        '한쪽이 몰아서 하던 일(연락, 약속 잡기)을 나눠서 맡기',
        '매일 10분, 폰 없이 "오늘 좋았던 일" 하나씩 나누기',
        '처음 연애할 때 하던 데이트를 한 번 다시 해보기',
        '서로 혼자만의 시간도 존중해주기',
      ],
    },
  },
  healthy: {
    key: 'healthy',
    emoji: '🌿',
    label: '건강한 관계',
    title: '흔들리는 건 관계가 아니라 마음일 수 있어요',
    color: '#3DBE8B',
    summary:
      '존중, 신뢰, 갈등 회복력이 대부분 건강해요. 지금의 고민은 관계가 무너져서라기보다 잠깐의 서운함이나 내 안의 불안이 커져서일 가능성이 높아요.',
    consult: [
      '건강한 커플도 싸우고 서운해해요. 중요한 건 싸운 뒤 다시 가까워질 수 있느냐인데, 그 힘이 충분해요.',
      '불안이 클 때는 작은 신호도 이별의 징조처럼 느껴져요. 상대의 행동보다 내 불안이 먼저 반응하는 건 아닌지 살펴보세요.',
      '지금처럼 서로 노력하는 관계는 지킬 가치가 있어요.',
    ],
    plan: {
      title: '더 단단해지는 습관',
      steps: [
        '불안할 때 바로 연락하기 전에 10분만 기다려보기',
        '"나 지금 좀 불안해"라고 솔직하게 말하기',
        '서로 고마운 점을 일주일에 한 번 말해주기',
        '둘만의 작은 의식 만들기 (만날 때 인사, 잠들기 전 메시지)',
      ],
    },
  },
};

export type Scores = Record<Domain, number>; // 영역 평균 0~3

export function computeScores(answers: Record<string, number>): Scores {
  const sum: Partial<Record<Domain, number>> = {};
  const cnt: Partial<Record<Domain, number>> = {};
  for (const q of QUESTIONS) {
    const v = answers[q.id] ?? 0;
    sum[q.d] = (sum[q.d] ?? 0) + v;
    cnt[q.d] = (cnt[q.d] ?? 0) + 1;
  }
  const out = {} as Scores;
  (Object.keys(DOMAIN_LABEL) as Domain[]).forEach((d) => {
    out[d] = cnt[d] ? (sum[d] ?? 0) / (cnt[d] as number) : 0;
  });
  return out;
}

export function judge(answers: Record<string, number>, s: Scores): ResultKey {
  // 안전: 폭력은 한 번이라도, 나머지는 '자주' 이상이면 안전 우선
  if ((answers.s4 ?? 0) >= 1 || (answers.s3 ?? 0) >= 1) return 'safety';
  if ((answers.s1 ?? 0) >= 2 || (answers.s2 ?? 0) >= 2) return 'safety';

  // 문제 지수: 경멸에 가중치
  const risk =
    (s.respect * 1.5 + s.conflict + s.trust * 1.2 + s.warmth + s.balance + s.future) / 6.7;

  if (risk >= 1.8) {
    // 문제가 크지만 좋아하는 마음이 강하고 경멸이 심하지 않으면 갈림길
    if (s.bond >= 2 && s.respect < 1.5) return 'crossroad';
    return 'leave';
  }
  if (risk >= 1.25) {
    if (s.bond < 1 && s.inertia >= 2) return 'leave';
    return 'crossroad';
  }
  if (risk >= 0.7) {
    // 존중·신뢰가 비교적 괜찮고 거리·소진이 주된 문제면 지친 관계
    if (s.respect < 1.2 && s.trust < 1.4) return 'tired';
    return 'crossroad';
  }
  return 'healthy';
}

/** 영역별 '건강도' 0~100 (높을수록 좋음) */
export function health(v: number) {
  return Math.round((1 - v / 3) * 100);
}

/** 가장 약한 영역 2개 */
export function weakest(s: Scores): (keyof typeof ADVICE)[] {
  return (HEALTH_DOMAINS as (keyof typeof ADVICE)[])
    .filter((d) => s[d] >= 0.67)
    .sort((a, b) => s[b] - s[a])
    .slice(0, 2);
}

export const POSTS = [
  { ep: 'ep01', title: '회피형이 나에게 미치게 하는 법' },
  { ep: 'ep02', title: 'MBTI별 회피형 공략 코드' },
  { ep: 'ep03', title: '쎄한가? 나르시시즘 분별법' },
  { ep: 'ep04', title: '가스라이팅 초기에 잡는 법' },
  { ep: 'ep05', title: '불안형이 사랑하는 세 가지 방식' },
  { ep: 'ep06', title: "'혼자가 좋아'의 함정" },
  { ep: 'ep07', title: '안정형이 지루해 보이는 이유' },
  { ep: 'ep08', title: '돌봄에 지친 연인, 돌아오게 하는 법' },
  { ep: 'ep09', title: '우아한 안정형 되는 법' },
  { ep: 'ep10', title: '진지한 연애, 구식일까' },
  { ep: 'ep11', title: '방어기제 세련되게 바꾸는 법' },
  { ep: 'ep12', title: '사랑받고 자란 사람 구분법' },
  { ep: 'ep13', title: '부모와 거리두기가 필요한 신호' },
  { ep: 'ep14', title: '외향형 vs 불안형 구분법' },
  { ep: 'ep15', title: '회피형이 안정형으로 가는 길' },
  { ep: 'ep16', title: '불안형이 안정형으로 가는 길' },
  { ep: 'ep17', title: '혼란형이 안정형으로 가는 길' },
  { ep: 'ep18', title: '연인을 안정형으로 만드는 대화법' },
  { ep: 'ep19', title: '퀀텀점프 원리: 관계가 한 번에 바뀌는 순간' },
  { ep: 'ep20', title: '5분 저널링으로 감정 정리하는 법' },
  { ep: 'ep21', title: '뇌를 재구성하는 21일 프로젝트' },
  { ep: 'ep22', title: 'ISFP는 회피형일까? MBTI와 애착' },
  { ep: 'ep23', title: '설렘의 정체, 로맨스의 실체' },
  { ep: 'ep24', title: '혼란형 애착, 다가오다 밀어내는 이유' },
  { ep: 'ep25', title: '안정형 연애가 잘 깨지지 않는 이유' },
  { ep: 'ep26', title: '실패하지 않는 연애 공식' },
  { ep: 'ep27', title: 'ISTJ의 연애, 말보다 약속' },
  { ep: 'ep28', title: 'ISFJ의 연애, 기억으로 하는 사랑' },
  { ep: 'ep29', title: 'INFJ의 연애, 마음의 깊이부터' },
  { ep: 'ep30', title: 'INTJ의 연애, 계획 속에 숨긴 낭만' },
  { ep: 'ep31', title: 'ISTP의 연애, 위기에 드러나는 진심' },
  { ep: 'ep32', title: 'ISFP의 연애, 감각으로 건네는 마음' },
  { ep: 'ep33', title: 'INFP의 연애, 이상과 현실 사이' },
  { ep: 'ep34', title: 'INTP의 연애, 질문으로 다가오는 사람' },
  { ep: 'ep35', title: 'ESTP의 연애, 지금 이 순간에 거는 사람' },
  { ep: 'ep36', title: 'ESFP의 연애, 오늘을 축제로 만드는 사람' },
  { ep: 'ep37', title: 'ENFP의 연애, 설렘 뒤에 숨은 진심' },
  { ep: 'ep38', title: 'ENTP의 연애, 장난 속에 숨긴 진지함' },
  { ep: 'ep39', title: 'ESTJ의 연애, 책임으로 말하는 사랑' },
  { ep: 'ep40', title: 'ESFJ의 연애, 모두의 온도를 맞추는 사람' },
  { ep: 'ep41', title: 'ENFJ의 연애, 상대의 가능성을 먼저 보는 사람' },
  { ep: 'ep42', title: 'ENTJ의 연애, 함께 갈 방향을 그리는 사람' },
  { ep: 'ep43', title: 'ISTJ가 안정형일 때 보이는 신호' },
];
export const FREE_COUNT = 3;
export const SLIDES_PER_POST = 10;
