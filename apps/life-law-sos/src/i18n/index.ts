import type { Guide } from '../data';
import { CAT_T, GROUP_T, HELP_T, LANG_IN, LANGS, type Lang } from './extra';
import gEn from './guides.en.json';
import gZh from './guides.zh.json';
import gJa from './guides.ja.json';
import quizT from './quiz.json';

export { LANGS, type Lang };

const LS_LANG = 'lawsos.lang';
const GUIDE_T: Record<string, Record<string, Partial<Guide>>> = { en: gEn, zh: gZh, ja: gJa };

function detect(): Lang {
  try {
    const m = /[?&]l=(ko|en|zh|ja)/.exec(location.href);
    if (m) return m[1] as Lang;
    const s = localStorage.getItem(LS_LANG);
    if (s === 'ko' || s === 'en' || s === 'zh' || s === 'ja') return s;
  } catch {
    /* 무시 */
  }
  return 'ko';
}

let cur: Lang = detect();
export const getLang = () => cur;
export function setLang(l: Lang) {
  cur = l;
  try {
    localStorage.setItem(LS_LANG, l);
  } catch {
    /* 무시 */
  }
  document.documentElement.lang = l === 'zh' ? 'zh-CN' : l;
}
document.documentElement.lang = cur === 'zh' ? 'zh-CN' : cur;

type Row = { ko: string; en: string; zh: string; ja: string };
const UI = {
  copied: { ko: '주소를 복사했어요. 인터넷 창에 붙여넣어 주세요.', en: 'Link copied. Paste it into your browser.', zh: '已复制网址，请粘贴到浏览器。', ja: 'アドレスをコピーしました。ブラウザに貼り付けてください。' },
  unsaved: { ko: '저장함에서 뺐어요', en: 'Removed from Saved', zh: '已从收藏中移除', ja: '保存から外しました' },
  saved: { ko: '저장함에 담았어요. 급할 때 바로 찾을 수 있어요', en: 'Saved. You can find it fast when you need it', zh: '已收藏，急需时可以马上找到', ja: '保存しました。急ぐときすぐ見つかります' },
  cleared: { ko: '체크를 모두 지웠어요', en: 'All checks cleared', zh: '已清除所有勾选', ja: 'チェックをすべて消しました' },
  back: { ko: '뒤로', en: 'Back', zh: '返回', ja: '戻る' },
  home: { ko: '홈', en: 'Home', zh: '首页', ja: 'ホーム' },
  quiz: { ko: '퀴즈', en: 'Quiz', zh: '测验', ja: 'クイズ' },
  savedTab: { ko: '저장함', en: 'Saved', zh: '收藏', ja: '保存' },
  sosTab: { ko: '긴급전화', en: 'Emergency', zh: '紧急电话', ja: '緊急電話' },
  heroSub: { ko: '급할 때 꺼내 보는', en: 'Open it when it matters', zh: '急用时打开看', ja: '困ったときに開く' },
  appName: { ko: '생활법 SOS', en: 'Life Law SOS', zh: '生活法律 SOS', ja: '生活法 SOS' },
  heroDesc: { ko: '당황스러운 순간, <b>지금 해야 할 일</b>부터 순서대로 알려드려요.', en: 'In a stressful moment, we show you <b>what to do right now</b>, step by step.', zh: '慌乱的时刻，从<b>现在该做的事</b>开始按顺序告诉你。', ja: '慌てたときこそ、<b>今やるべきこと</b>から順番にお伝えします。' },
  searchPh: { ko: '무슨 일이 있었나요? (예: 월급 못 받음, 딱지)', en: 'What happened? (e.g. unpaid wages, deposit)', zh: '发生了什么？（例：欠薪、押金）', ja: '何がありましたか？（例：給料未払い、保証金）' },
  results: { ko: '검색 결과 {n}개', en: '{n} results', zh: '搜索结果 {n} 个', ja: '検索結果 {n}件' },
  noResult: { ko: '맞는 상황을 못 찾았어요. 다른 말로 찾아보거나 아래 무료 상담(132)을 이용해 보세요.', en: 'No match found. Try other words, or use free legal advice (132) below.', zh: '没有找到相符的情况。换个说法试试，或使用下方的免费法律咨询（132）。', ja: '該当する状況が見つかりません。別の言葉で探すか、下の無料相談（132）をご利用ください。' },
  quizTitle: { ko: '생활법 상식 퀴즈', en: 'Everyday Law Quiz', zh: '生活法律常识测验', ja: '生活法 常識クイズ' },
  quizCard: { ko: '모르면 당하는 10문제, 나는 몇 개 알까?', en: '10 things you should know. How many do you?', zh: '不知道就会吃亏的10道题，你能答对几道？', ja: '知らないと損する10問、いくつわかる？' },
  dare: { ko: '도전', en: 'Go', zh: '挑战', ja: '挑戦' },
  whatHappened: { ko: '어떤 일이 생겼나요?', en: 'What happened?', zh: '发生了什么事？', ja: '何が起きましたか？' },
  recent: { ko: '최근 본 상황', en: 'Recently viewed', zh: '最近查看', ja: '最近見た状況' },
  popular: { ko: '많이 찾는 상황', en: 'Most searched', zh: '常见情况', ja: 'よく見られる状況' },
  freeT: { ko: '혼자 판단하기 어렵다면', en: 'Not sure what to do?', zh: '自己难以判断的话', ja: '一人で判断が難しければ' },
  freeS: { ko: '대한법률구조공단 무료 법률상담 132', en: 'Korea Legal Aid free legal advice 132 (Korean)', zh: '大韩法律救助公团免费法律咨询 132（韩语）', ja: '大韓法律救助公団 無料法律相談 132（韓国語）' },
  call: { ko: '전화', en: 'Call', zh: '拨打', ja: '電話' },
  catCount: { ko: '{n}가지 상황을 정리했어요', en: '{n} situations', zh: '整理了 {n} 种情况', ja: '{n}つの状況をまとめました' },
  isSaved: { ko: '★ 저장됨', en: '★ Saved', zh: '★ 已收藏', ja: '★ 保存済み' },
  save: { ko: '☆ 저장해두기', en: '☆ Save', zh: '☆ 收藏', ja: '☆ 保存する' },
  linkCopied: { ko: '링크를 복사했어요. 친구에게 붙여넣어 보내세요', en: 'Link copied. Paste it to your friend', zh: '已复制链接，粘贴发给朋友吧', ja: 'リンクをコピーしました。友だちに貼り付けて送ってください' },
  share: { ko: '↗ 친구에게 보내기', en: '↗ Send to a friend', zh: '↗ 发给朋友', ja: '↗ 友だちに送る' },
  shareForeign: { ko: '🌏 외국인 친구에게 보내기', en: '🌏 Send in another language', zh: '🌏 用其他语言发送', ja: '🌏 他の言語で送る' },
  pickLang: { ko: '어떤 언어로 보낼까요?', en: 'Which language should we send?', zh: '用哪种语言发送？', ja: 'どの言語で送りますか？' },
  pickLangSub: { ko: '친구가 링크를 열면 그 언어로 바로 보여요', en: 'Your friend will see it in that language', zh: '朋友打开链接就会显示该语言', ja: '友だちがリンクを開くとその言語で表示されます' },
  cancel: { ko: '닫기', en: 'Close', zh: '关闭', ja: '閉じる' },
  full: { ko: '전체 보기', en: 'Full', zh: '全部', ja: '全部見る' },
  brief: { ko: '⚡ 30초 핵심만', en: '⚡ 30-sec key points', zh: '⚡ 30秒要点', ja: '⚡ 30秒で要点' },
  now: { ko: '🚨 지금 할 일', en: '🚨 Do this now', zh: '🚨 现在要做的事', ja: '🚨 今すぐやること' },
  allDone: { ko: '👏 다 했어요! 아래 기한과 도움받을 곳도 확인해요', en: '👏 All done! Also check the deadlines and help below', zh: '👏 全部完成！也看看下面的期限和求助渠道', ja: '👏 全部できました！下の期限と相談先も確認しましょう' },
  hint: { ko: '👇 끝낸 일은 <b>눌러서 체크</b>해 두세요', en: '👇 <b>Tap to check off</b> what you\'ve done', zh: '👇 做完的事<b>点一下打勾</b>', ja: '👇 終わったことは<b>タップしてチェック</b>' },
  reset: { ko: '↺ 체크 처음부터 다시', en: '↺ Clear checks', zh: '↺ 清除勾选', ja: '↺ チェックをやり直す' },
  dont: { ko: '⛔ 이건 하지 마세요', en: '⛔ Don\'t do this', zh: '⛔ 千万不要这样做', ja: '⛔ これはしないで' },
  deadlines: { ko: '⏰ 놓치면 안 되는 기한', en: '⏰ Deadlines not to miss', zh: '⏰ 不能错过的期限', ja: '⏰ 逃してはいけない期限' },
  docs: { ko: '📂 챙겨둘 서류·증거', en: '📂 Documents & evidence to keep', zh: '📂 要准备的材料·证据', ja: '📂 用意する書類・証拠' },
  next: { ko: '➡️ 그다음 순서', en: '➡️ What comes next', zh: '➡️ 接下来的步骤', ja: '➡️ その次の手順' },
  tips: { ko: '💡 알아두면 좋아요', en: '💡 Good to know', zh: '💡 了解一下', ja: '💡 知っておくと良いこと' },
  help: { ko: '☎️ 도움받을 곳', en: '☎️ Where to get help', zh: '☎️ 求助渠道', ja: '☎️ 相談先' },
  moreFull: { ko: '서류·그다음 순서·팁까지 전체 보기 ›', en: 'See everything: documents, next steps, tips ›', zh: '查看全部：材料、后续步骤、提示 ›', ja: '書類・次の手順・ヒントまで全部見る ›' },
  sources: { ko: '정리한 근거', en: 'Sources (in Korean)', zh: '依据（韩语）', ja: '根拠（韓国語）' },
  copyUrl: { ko: '주소 복사', en: 'Copy link', zh: '复制网址', ja: 'URLコピー' },
  srcNote: { ko: '{u} 기준으로 정리했어요. 법과 제도는 바뀔 수 있으니 중요한 결정 전에는 꼭 해당 기관에 확인하세요.', en: 'Based on Korean law as of {u}. Laws change, so check with the agency before important decisions.', zh: '依据截至{u}的韩国法律整理。法律制度可能变化，重要决定前请向相关机构确认。', ja: '{u}時点の韓国の法律にもとづいています。制度は変わることがあるので、大事な判断の前に必ず機関に確認してください。' },
  updated: { ko: '2026년 12월', en: 'December 2026', zh: '2026年12月', ja: '2026年12月' },
  otherIn: { ko: '{c}의 다른 상황', en: 'More in {c}', zh: '{c}的其他情况', ja: '{c}のほかの状況' },
  otherCats: { ko: '다른 카테고리 보기', en: 'See other categories', zh: '查看其他分类', ja: 'ほかのカテゴリを見る' },
  savedSub: { ko: '급할 때 바로 꺼내 볼 상황을 모아둬요', en: 'Keep situations to open fast in an emergency', zh: '把急用时要看的情况收藏起来', ja: '急ぐときすぐ開ける状況をまとめておきます' },
  savedEmpty: { ko: '아직 저장한 상황이 없어요', en: 'Nothing saved yet', zh: '还没有收藏', ja: 'まだ保存した状況はありません' },
  savedEmptyP: { ko: '상황 화면에서 "저장해두기"를 누르면 여기에 모여요. 사고 났을 때 저장한 글을 못 찾는 일이 없도록요.', en: 'Tap "Save" on a situation and it appears here, so you can find it fast when something happens.', zh: '在情况页面点“收藏”就会出现在这里，出事时不会找不到。', ja: '状況の画面で「保存する」を押すとここに集まります。いざというとき見つからない、がなくなります。' },
  browse: { ko: '상황 둘러보기', en: 'Browse situations', zh: '浏览情况', ja: '状況を見る' },
  sosSub: { ko: '누르면 바로 전화를 걸 수 있어요', en: 'Tap to call right away', zh: '点击即可直接拨打', ja: 'タップするとすぐ電話できます' },
  police: { ko: '경찰', en: 'Police', zh: '警察', ja: '警察' },
  fire: { ko: '화재·구급', en: 'Fire · ambulance', zh: '火灾·急救', ja: '火災・救急' },
  foreignNote: { ko: '', en: 'Most hotlines answer in Korean. For help in English, call 1345 (weekdays) or 1330 (24h).', zh: '大多数热线以韩语接听。需要中文帮助可拨打1345（工作日）或1330（24小时）。', ja: 'ほとんどの窓口は韓国語対応です。日本語の案内は1330（24時間）へ。1345も多言語対応（平日）です。' },
  aboutT: { ko: '꼭 읽어주세요', en: 'Please read', zh: '请务必阅读', ja: '必ずお読みください' },
  about1: { ko: '생활법 SOS는 공공기관과 법령에 나온 일반적인 대응 방법을 쉽게 정리한 정보 서비스예요.', en: 'Life Law SOS is an information service that simply summarizes general guidance from Korean public agencies and laws.', zh: '生活法律 SOS 是把韩国公共机构和法律中的一般应对方法简单整理的信息服务。', ja: '生活法 SOS は、韓国の公的機関や法令にある一般的な対応方法をわかりやすくまとめた情報サービスです。' },
  about2: { ko: '변호사의 법률 상담이나 법률 자문이 아니에요. 사람마다 상황이 달라 결과도 달라질 수 있어요.', en: 'It is not legal advice from a lawyer. Results can differ depending on your situation.', zh: '这不是律师的法律咨询或法律意见。每个人情况不同，结果也可能不同。', ja: '弁護士による法律相談や法的助言ではありません。状況によって結果は変わり得ます。' },
  about3: { ko: '중요한 결정(합의, 소송, 서명 등) 전에는 대한법률구조공단(132)이나 전문가에게 꼭 확인하세요.', en: 'Before important decisions (settlements, lawsuits, signing), check with Korea Legal Aid (132) or an expert.', zh: '做重要决定（和解、诉讼、签字等）之前，请务必向大韩法律救助公团（132）或专业人士确认。', ja: '大事な判断（示談・訴訟・署名など）の前には、大韓法律救助公団（132）や専門家に必ず確認してください。' },
  about4: { ko: '{u} 기준 내용이에요. 법과 제도는 바뀔 수 있어요.', en: 'Content as of {u}. Laws and systems can change.', zh: '内容截至{u}。法律和制度可能变化。', ja: '{u}時点の内容です。法律や制度は変わることがあります。' },
  about5: { ko: '저장함과 체크 기록은 이 기기에만 저장되고, 따로 수집하지 않아요.', en: 'Saved items and checks stay on this device only and are not collected.', zh: '收藏和勾选记录只保存在本设备上，不会被收集。', ja: '保存とチェックの記録はこの端末にだけ保存され、収集されません。' },
  about6: { ko: '', en: 'Translations are provided for convenience. Korean is the original.', zh: '翻译仅供参考，以韩语原文为准。', ja: '翻訳は参考用です。韓国語が原文です。' },
  contact: { ko: '문의', en: 'Contact', zh: '联系', ja: 'お問い合わせ' },
  notice: { ko: '이 앱은 일반적인 정보 안내이며 법률 자문이 아니에요. 자세히 보기 ›', en: 'General information only, not legal advice. Learn more ›', zh: '本应用仅为一般信息，不是法律意见。查看详情 ›', ja: '一般的な情報案内で、法的助言ではありません。詳しく ›' },
  ad: { ko: '광고', en: 'Ad', zh: '广告', ja: '広告' },
  quizSub: { ko: '모르면 당하는 것들, 10문제로 확인해요', en: 'Check what you know in 10 questions', zh: '不知道就吃亏的事，用10道题检验', ja: '知らないと損することを10問で確認' },
  dareIn: { ko: '📩 친구의 도전장이 왔어요!', en: '📩 A friend challenged you!', zh: '📩 朋友向你发起了挑战！', ja: '📩 友だちから挑戦状が届きました！' },
  dareScore: { ko: '친구는 10문제 중 <em>{n}개</em> 맞혔어요. 이길 수 있을까요?', en: 'Your friend got <em>{n}</em> out of 10. Can you beat them?', zh: '朋友10道题答对了<em>{n}道</em>，你能赢吗？', ja: '友だちは10問中<em>{n}問</em>正解。勝てるかな？' },
  qi1: { ko: '교통사고·월급·전세·사기 등에서 나온 10문제', en: '10 questions on accidents, pay, housing, scams and more', zh: '来自交通事故、工资、租房、诈骗等的10道题', ja: '交通事故・給料・住まい・詐欺などから10問' },
  qi2: { ko: '문제마다 바로 해설을 보여드려요', en: 'See the explanation after each question', zh: '每道题马上显示解析', ja: '1問ごとにすぐ解説が出ます' },
  qi3: { ko: '다 풀면 친구에게 도전장을 보낼 수 있어요', en: 'Then challenge a friend', zh: '答完可以向朋友发起挑战', ja: '解き終わったら友だちに挑戦状を送れます' },
  best: { ko: '내 최고 기록: {n}/10', en: 'My best: {n}/10', zh: '我的最高纪录：{n}/10', ja: '自己ベスト：{n}/10' },
  acceptDare: { ko: '도전 받아들이기', en: 'Accept the challenge', zh: '接受挑战', ja: '挑戦を受ける' },
  startQuiz: { ko: '퀴즈 시작하기', en: 'Start quiz', zh: '开始测验', ja: 'クイズを始める' },
  won: { ko: '🎉 친구({n}개)를 이겼어요!', en: '🎉 You beat your friend ({n})!', zh: '🎉 你赢了朋友（{n}道）！', ja: '🎉 友だち（{n}問）に勝ちました！' },
  tie: { ko: '🤝 친구와 동점이에요 ({n}개)', en: '🤝 It\'s a tie ({n})', zh: '🤝 和朋友打平（{n}道）', ja: '🤝 友だちと同点です（{n}問）' },
  lost: { ko: '😅 친구({n}개)에게 졌어요. 다시 도전!', en: '😅 Your friend won ({n}). Try again!', zh: '😅 输给了朋友（{n}道），再来一次！', ja: '😅 友だち（{n}問）に負けました。再挑戦！' },
  dareCopied: { ko: '도전장 링크를 복사했어요. 친구에게 붙여넣어 보내세요', en: 'Challenge link copied. Paste it to your friend', zh: '已复制挑战链接，粘贴发给朋友吧', ja: '挑戦状のリンクをコピーしました。友だちに送ってください' },
  checkFriend: { ko: '👥 친구도 아는지 확인하기', en: '👥 See if your friends know', zh: '👥 看看朋友知不知道', ja: '👥 友だちも知ってるか試す' },
  retry: { ko: '다시 풀기 (새 문제)', en: 'Try again (new questions)', zh: '再做一次（新题目）', ja: 'もう一度（新しい問題）' },
  wrongTitle: { ko: '틀린 문제 다시 보기', en: 'Review wrong answers', zh: '回顾错题', ja: '間違えた問題を見直す' },
  answer: { ko: '정답', en: 'Answer', zh: '正确答案', ja: '正解' },
  related: { ko: '관련 상황 자세히', en: 'Related', zh: '相关情况', ja: '関連する状況' },
  right: { ko: '⭕ 정답이에요!', en: '⭕ Correct!', zh: '⭕ 答对了！', ja: '⭕ 正解！' },
  wrong: { ko: '❌ 아쉬워요', en: '❌ Not quite', zh: '❌ 可惜', ja: '❌ 残念' },
  seeResult: { ko: '결과 보기', en: 'See result', zh: '查看结果', ja: '結果を見る' },
  nextQ: { ko: '다음 문제', en: 'Next', zh: '下一题', ja: '次の問題' },
  soundOn: { ko: '클릭 소리 켜기', en: 'Turn on click sound', zh: '开启点击音', ja: 'クリック音をオン' },
  soundOff: { ko: '클릭 소리 끄기', en: 'Turn off click sound', zh: '关闭点击音', ja: 'クリック音をオフ' },
  language: { ko: '언어', en: 'Language', zh: '语言', ja: '言語' },
} satisfies Record<string, Row>;

export type UIKey = keyof typeof UI;
export function t(k: UIKey, vars?: Record<string, string | number>): string {
  let s = (UI[k] as Row)[cur] || (UI[k] as Row).ko;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.split(`{${a}}`).join(String(b));
  return s;
}
export function tIn(l: Lang, k: UIKey) {
  return (UI[k] as Row)[l];
}

export function lg(g: Guide): Guide {
  if (cur === 'ko') return g;
  const tr = GUIDE_T[cur]?.[g.id];
  if (!tr) return g;
  return { ...g, ...tr, help: g.help.map((h) => ({ ...h, name: helpName(h.name) })) };
}
export function guideTitleIn(l: Lang, g: Guide) {
  return l === 'ko' ? g.title : (GUIDE_T[l]?.[g.id]?.title as string) ?? g.title;
}
export function helpName(n: string) {
  if (cur === 'ko') return n;
  return HELP_T[n]?.[cur] ?? n;
}
export function catName(id: string, ko: string) {
  return cur === 'ko' ? ko : CAT_T[id]?.name[cur] ?? ko;
}
export function catDesc(id: string, ko: string) {
  return cur === 'ko' ? ko : CAT_T[id]?.desc[cur] ?? ko;
}
export function grpName(id: string, ko: string) {
  return cur === 'ko' ? ko : GROUP_T[id]?.name[cur] ?? ko;
}
export function grpDesc(id: string, ko: string) {
  return cur === 'ko' ? ko : GROUP_T[id]?.desc[cur] ?? ko;
}

type QT = { q: string; o: string[]; e: string };
export function quizText(i: number): QT | null {
  if (cur === 'ko') return null;
  return ((quizT as Record<string, QT[]>)[cur] ?? [])[i] ?? null;
}

const TIERS: Record<Lang, [string, string][]> = {
  ko: [['생활법 마스터', '주변에서 급할 때 제일 먼저 찾을 사람이에요.'], ['든든한 고수', '웬만한 일엔 당황하지 않겠어요.'], ['제법 아는 사람', '헷갈린 문제만 한 번 더 보면 완벽해요.'], ['조금만 더!', '틀린 문제 해설을 보면 금방 늘어요.'], ['지금이 배울 때', '모르면 당하기 쉬운 것들이에요. 해설을 꼭 봐요.']],
  en: [['Law master', 'You\'re the one friends call first in a crisis.'], ['Solid pro', 'Not much will throw you off.'], ['Pretty savvy', 'Review the tricky ones and you\'re set.'], ['Almost there!', 'The explanations will boost you fast.'], ['Time to learn', 'These are easy traps. Read the explanations.']],
  zh: [['生活法律大师', '朋友出事时第一个找的就是你。'], ['靠谱高手', '一般的事难不倒你。'], ['懂得不少', '把弄混的题再看一遍就完美了。'], ['再加把劲！', '看看错题解析很快就会进步。'], ['正是学习的时候', '这些不知道很容易吃亏，一定看看解析。']],
  ja: [['生活法マスター', '困ったとき真っ先に頼られる人です。'], ['頼れる上級者', 'たいていのことでは慌てません。'], ['けっこう詳しい', '迷った問題をもう一度見れば完璧です。'], ['あと少し！', '解説を読めばすぐ伸びます。'], ['今が学びどき', '知らないと損しやすいことです。解説を必ず見ましょう。']],
};
export function tierText(level: number) {
  const [name, msg] = TIERS[cur][level];
  return { name, msg };
}

/** 언어 이름: 화면 언어로 된 이름 + 그 언어 자체 표기 (예: 영어 · English) */
export function langLabel(target: Lang) {
  const own = LANGS.find((x) => x.id === target)!.label;
  const mine = LANG_IN[cur][target];
  return mine === own ? own : `${mine} · ${own}`;
}
