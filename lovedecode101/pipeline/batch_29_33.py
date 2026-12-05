# 29~33호 원고 → body_NN.html, caption_NN.txt 생성
import os
here = os.path.dirname(os.path.abspath(__file__))
_B9 = open(f'{here}/body_09.html').read()
BG = {k: _B9[_B9.index(f'<div class="bg {k}"'):_B9.index('<div class="grain"', _B9.index(f'<div class="bg {k}"'))] for k in ['sil', 'hands']}


def bg(k):
    return BG[k] if k in BG else f'<div class="bg {k}"></div>'


def li(items):
    out = []
    for it in items:
        n, t = it[0], it[1]
        small = f'<small>{it[2]}</small>' if len(it) > 2 else ''
        body = f'<b>{t}</b>{small}' if small else t
        out.append(f'      <li data-n="{n}">{body}</li>')
    return '    <ul>\n' + '\n'.join(out) + '\n    </ul>'


def slide(i, k, chip, inner):
    return f'''
<!-- {i} -->
<section class="slide" id="s{i}">
  {bg(k)}<div class="grain"></div><div class="vig"></div>
  <span class="chip">{chip}</span><span class="num">{i} / 10</span>
  <div class="body">
{inner}
  </div>
  <span class="brand">@lovedecode101</span><div class="bar" style="width:calc(820px * {i*10} / 100)"></div>
</section>
'''


def P(t, cls=''):
    c = f' class="{cls}"' if cls else ''
    return f'    <p{c}>{t}</p>'


def H1(t):
    return f'    <h1>{t}</h1>'


def H2(t):
    return f'    <h2>{t}</h2>'


def EN(t):
    assert len(t) <= 220, (len(t), t)
    return f'    <p class="en">{t}</p>'


def STEPS(rows):
    s = '\n'.join(f'      <div class="step"><b>{a}</b><span>{b}</span></div>' for a, b in rows)
    return f'    <div class="steps">\n{s}\n    </div>'


def CTA(save, nxt):
    return f'    <div class="cta"><span>{save}</span><span>다음 편: {nxt}</span></div>'


EPS = {}

# ---------------- 29호 ----------------
EPS['29'] = dict(title='INFJ의 연애, 마음의 깊이부터', next='INTJ의 연애, 계획 속에 숨긴 낭만', slides=[
    slide(1, 'sil', 'INFJ', '\n'.join([
        H1('INFJ는<br><em>깊이</em>부터<br>본다'),
        P('말이 잘 통하는 사람보다<br>마음이 닿는 사람을 찾는 연애', 'sub'),
        EN('INFJs look for depth first. Not just someone easy to talk to, but someone whose heart actually reaches theirs.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('두 번 만났는데<br><em>속마음</em>을 들켰어요'),
        P('말도 안 한 걱정을<br>먼저 물어보더라고요.<br>신기하면서도<br>조금 무서웠어요.', 'quote'),
        P('이들은 말보다 그 아래 깔린 결을 먼저 읽습니다.', 'sub'),
        EN('"On our second date, they asked about a worry I never mentioned. Amazing, and a little scary." They read the layer beneath the words first.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('대화의 목적은<br><em>연결</em>입니다'),
        P('날씨 얘기로는 마음이 차지 않습니다. 무엇이 당신을 움직이고 무엇이 두려운지 알게 될 때, 비로소 가까워졌다고 느낍니다.'),
        P('수다의 양보다 한 번의 진짜 대화가 오래 남습니다.', 'sub'),
        EN('For them, conversation is for connection. Small talk doesn\'t fill them up. They feel close only once they know what moves you and what scares you. One real talk outlasts hours of chatter.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '말보다 말투의 온도를 읽음'), ('·', '소수에게만 깊고 오래 마음을 씀'), ('·', '관계의 의미와 방향을 자주 생각함'), ('·', '갈등이 생기면 먼저 혼자 정리함')]),
        EN('What it looks like: they read the temperature of your tone, give deep and lasting care to only a few, often think about where the relationship is heading, and sort out conflict alone first.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('조용히 그려보는<br><em>둘의 내일</em>'),
        P('관계가 어디로 갈지 마음속에 먼저 그려봅니다. 그림이 맞다 싶으면 누구보다 단단히 곁에 섭니다.'),
        P('큰 선택 앞에선 쉽게 흔들리지 않습니다.', 'sub'),
        EN('They quietly picture where the two of you are going. Once that picture feels right, they stand by you more firmly than anyone. Hard to shake when a big choice comes.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('갑자기 멀어지는<br><em>진짜</em> 이유'),
        STEPS([('겉', '"말없이 갑자기 끊었다"'), ('속', '"오래 참다 결론을 냈다"')]),
        P('서운함을 하나씩 꺼내지 않고 안에서 셈합니다. 밖에선 갑작스럽지만, 안에선 이미 마지막 장을 넘겼습니다.'),
        EN('Why the sudden distance. Outside: "They cut me off out of nowhere." Inside: "I held it in for a long time, then decided." The hurt was tallied silently; the last page was turned long ago.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('남의 마음은 읽고<br>내 마음은 <em>못 꺼내요</em>'),
        P('상대의 감정은 잘 알아채면서 정작 자기 마음은 말하지 못합니다. 알아주길 기다리다 혼자 지칩니다.'),
        P('이들에겐 "너는 어때?"라고 먼저 물어주는 사람이 필요합니다.', 'sub'),
        EN('The twist: they read everyone else\'s heart but struggle to voice their own. Waiting to be understood, they wear out alone. They need someone who asks first: "And how are you?"')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"요즘 네 마음은 어때?"'), ('○', '작은 약속도 의미 있게 지키기'), ('○', '깊은 대화를 위한 조용한 시간'), ('○', '혼자 있는 시간을 거절로 읽지 않기')]),
        EN('What works: "How\'s your heart lately?" Keep even small promises, and keep them with care. Make quiet time for deep talks. Don\'t read their alone time as rejection.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('깊이가<br><em>짐</em>이 될 때'),
        li([('✕', '상대를 다 안다고 단정하기', '읽어낸 마음도 확인 전엔 추측입니다'), ('✕', '그려둔 모습에 상대 맞추기', '그림 속 사람보다 눈앞의 사람을'), ('✕', '말없이 조용히 짐 싸기', '떠나기 전에 한 번은 이유를 말로')]),
        EN('When depth becomes a burden: assuming you know them fully (a read is a guess until checked), fitting them to your imagined picture, and quietly packing up without ever saying why.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '대화 → 정보 vs 마음'), ('2', '서운함 → 말로 vs 속으로 셈'), ('3', '내일 → 함께 vs 혼자 그림')]),
        '    <div class="rule"></div>',
        P('깊은 사람에게는<br>먼저 물어줄 것.', 'big'),
        P('내 곁의 INFJ는 어떤 순간에 마음을 열었나요? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 마음이 안 보일 때 다시 보기', 'INTJ의 연애, 계획 속에 숨긴 낭만'),
        EN('Check: is talk about information or the heart? Is hurt spoken or tallied silently? Is the future drawn together or alone? With deep people, ask first.')])),
], caption='''INFJ의 연애, 애착유형보다 먼저 보이는 건 "깊이"입니다. 말이 잘 통하는 사람보다 마음이 닿는 사람을 찾으니까요.

이들은 말보다 그 아래 깔린 결을 읽고, 관계가 어디로 갈지 조용히 그려봅니다.
서운함을 하나씩 말하지 않고 속으로 셈하다가, 어느 날 조용히 멀어지기도 합니다.
남의 마음은 잘 읽으면서 자기 마음은 꺼내지 못해서, "너는 어때?"라고 먼저 물어주는 사람이 필요합니다.
단, MBTI는 성향일 뿐입니다. 같은 INFJ라도 안정형일 때와 지쳤을 때의 모습은 다릅니다.
다음 편은 "INTJ의 연애, 계획 속에 숨긴 낭만"입니다.
내 곁의 INFJ가 마음을 연 순간을 댓글이나 DM으로 들려주세요.

INFJs look for depth and quietly picture the future of a relationship. They tally hurt silently and may pull away suddenly. They read others well but struggle to voice themselves, so ask them first.

관계를 이해하고 나를 지키기 위한 글입니다.

#INFJ #MBTI연애 #애착유형 #안정형 #연애심리''')

# ---------------- 30호 ----------------
EPS['30'] = dict(title='INTJ의 연애, 계획 속에 숨긴 낭만', next='ISTP의 연애, 위기에 드러나는 진심', slides=[
    slide(1, 'sil', 'INTJ', '\n'.join([
        H1('INTJ의<br>낭만은<br><em>계획</em><br>안에'),
        P('차가워 보이는 사람이<br>가장 오래 준비한 고백', 'sub'),
        EN('INTJ romance hides inside the plan. The one who seems coldest may be preparing the longest-planned confession.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('데이트 코스가<br><em>표</em>로 정리돼 왔어요'),
        P('세 번째 데이트 전날<br>시간별 동선을<br>정리해서 보냈어요.<br>이게 설렘인가요?', 'quote'),
        P('네. 이들에게 준비는 가장 진지한 설렘입니다.', 'sub'),
        EN('"The night before our third date, they sent a timed itinerary. Is this what excitement looks like?" Yes. For them, preparing is the most serious form of excitement.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('사랑도<br><em>설계</em>합니다'),
        P('마음에 드는 사람이 생기면 이 관계가 어디까지 갈 수 있을지 먼저 따져봅니다. 대충 시작하지 않는다는 건, 그만큼 진지하다는 뜻입니다.'),
        P('즉흥처럼 보이는 날조차 사실은 고민한 결과입니다.', 'sub'),
        EN('They design love, too. When someone catches their eye, they first think through how far it could go. Not starting casually means they\'re serious. Even "spontaneous" days were thought through.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '관심 있는 사람에겐 질문이 많아짐'), ('·', '빈말과 과장을 거의 안 함'), ('·', '혼자 생각할 시간이 꼭 필요함'), ('·', '상대의 성장을 진심으로 응원함')]),
        EN('What it looks like: lots of questions for someone they like, almost no empty words or exaggeration, a real need for time alone to think, and genuine support for their partner\'s growth.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('무심함 뒤에<br><em>숨은 그림</em>'),
        P('한번 마음을 정하면 몇 년 뒤까지 내다보고 움직입니다. 오늘의 작은 배려도 그 그림의 일부입니다.'),
        P('말로 꺼내지 않을 뿐, 머릿속엔 둘의 내일이 이미 있습니다.', 'sub'),
        EN('The picture behind the indifference. Once decided, they move with years ahead in mind. Today\'s small kindness is one piece of that picture. They don\'t say it, but your future together is already in their head.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('차가움이 아니라<br><em>정리 중</em>'),
        STEPS([('겉', '"감정이 없어 보인다"'), ('속', '"감정을 이해하는 중이다"')]),
        P('느낌을 바로 꺼내기보다 먼저 이해하려 합니다. 대답이 늦을 뿐, 마음이 늦은 건 아닙니다.'),
        EN('Not cold, just processing. Outside: "They seem to have no feelings." Inside: "I\'m trying to understand what I feel." The answer is slow; the heart isn\'t.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('논리의 사람이<br><em>서툴러지는</em> 순간'),
        P('예상 못 한 감정 앞에선 오히려 서툽니다. 상대가 울면 해결책부터 내밀다가 더 멀어지기도 합니다.'),
        P('이때 가장 통하는 말은 "지금은 해결 말고 들어줘"입니다.', 'sub'),
        EN('The twist: logical people get clumsy with unexpected emotion. When a partner cries, they offer solutions and drift further away. What works best: "Right now, don\'t fix it. Just listen."')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '원하는 걸 돌려 말하지 않기'), ('○', '"네 생각이 궁금해"라고 묻기'), ('○', '혼자 생각할 시간 존중하기'), ('○', '감정은 이유와 함께 설명하기')]),
        EN('What works: say what you want directly, ask "I\'m curious what you think," respect their time alone to think, and explain feelings along with their reasons.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('계획이<br><em>통제</em>가 될 때'),
        li([('✕', '둘의 일정을 혼자 확정하기', '관계는 혼자 짜는 일정표가 아닙니다'), ('✕', '"그래서 결론이 뭔데?"', '감정에 논리 점수를 매기지 않기'), ('✕', '약속 변경은 나만 해도 된다', '같은 잣대일 때 신뢰가 생깁니다')]),
        EN('When planning turns into control: locking in shared plans alone, "So what\'s the bottom line?" (don\'t grade feelings on logic), and assuming only you may change plans. Trust needs one standard.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '준비 → 부담 vs 진심'), ('2', '감정 앞에서 → 해결 vs 경청'), ('3', '계획 → 혼자 vs 함께')]),
        '    <div class="rule"></div>',
        P('계획표 안에<br>네 자리가 있다.', 'big'),
        P('내 곁의 INTJ가 보여준 의외의 낭만, 댓글로 들려주세요.', 'sub'),
        CTA('저장 → 무심해 보일 때 다시 보기', 'ISTP의 연애, 위기에 드러나는 진심'),
        EN('Check: is their preparation pressure or sincerity? Facing emotion, fixing or listening? Plans made alone or together? There\'s a place for you in their plan.')])),
], caption='''INTJ의 연애, 애착유형과 상관없이 먼저 보이는 건 "계획"입니다. 차가워 보여도 그 안에 낭만이 숨어 있습니다.

마음에 드는 사람이 생기면 이 관계가 어디까지 갈 수 있을지 먼저 따져봅니다. 대충 시작하지 않는 건 그만큼 진지하다는 뜻입니다.
감정을 바로 꺼내기보다 이해하려 하기 때문에, 대답이 늦을 뿐 마음이 늦은 건 아닙니다.
예상 못 한 감정 앞에선 해결책부터 내밀다 멀어지기도 합니다. 이때는 "해결 말고 들어줘"가 통합니다.
단, MBTI는 성향일 뿐입니다. 계획이 상대의 속도까지 정하기 시작하면 그건 배려가 아니라 통제입니다.
다음 편은 "ISTP의 연애, 위기에 드러나는 진심"입니다.
내 곁의 INTJ가 보여준 의외의 낭만을 댓글이나 DM으로 들려주세요.

INTJs hide romance inside their plans. They process feelings before voicing them, so slow answers aren't cold hearts. When emotions surprise them, "just listen" works better than solutions.

관계를 이해하고 나를 지키기 위한 글입니다.

#INTJ #MBTI연애 #애착유형 #안정형 #연애심리''')

# ---------------- 31호 ----------------
EPS['31'] = dict(title='ISTP의 연애, 위기에 드러나는 진심', next='ISFP의 연애, 감각으로 건네는 마음', slides=[
    slide(1, 'sil', 'ISTP', '\n'.join([
        H1('ISTP의<br>진심은<br><em>위기</em>에<br>보인다'),
        P('평소엔 무심해도<br>급할 땐 가장 먼저 오는 사람', 'sub'),
        EN('An ISTP\'s real feelings show up in a crisis. Distant on ordinary days, first to arrive when it matters.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('연락은 뜸한데<br>아플 땐 <em>바로</em> 왔어요'),
        P('평소엔 답장이<br>반나절씩 걸려요.<br>그런데 열이 나니까<br>약을 사 들고 왔어요.', 'quote'),
        P('이들에게 사랑은 말보다 필요한 순간의 움직임입니다.', 'sub'),
        EN('"Usually their replies take half a day. But when I had a fever, they showed up with medicine." For them, love is moving at the moment it\'s needed, not words.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('말보다<br><em>손이 먼저</em>'),
        P('좋아한다는 말은 어색해도 고장 난 건 고치고, 필요한 건 챙겨 옵니다. 애정을 해결로 보여줍니다.'),
        P('표현이 짧은 대신 행동이 정확합니다.', 'sub'),
        EN('Hands before words. Saying "I like you" feels awkward, but fixing what\'s broken or bringing what you need comes without hesitation. Their affection arrives shaped like a solution.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '감정보다 지금 상황을 먼저 봄'), ('·', '함께 뭔가 하는 시간을 좋아함'), ('·', '자기만의 공간이 꼭 필요함'), ('·', '간섭이 늘면 조용히 거리를 둠')]),
        EN('What it looks like: they look at the situation before the emotion, love time spent doing something together, truly need their own space, and quietly step back when things feel too controlling.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('무심함의<br><em>진짜</em> 뜻'),
        P('관심이 없어서가 아니라 지금은 할 일이 없어서 조용한 겁니다. 문제가 생기면 그 조용함은 곧바로 움직임으로 바뀝니다.'),
        P('평소의 침묵으로 마음의 온도를 재지 마세요.', 'sub'),
        EN('What the indifference really means. They\'re quiet not from lack of interest, but because nothing needs doing yet. When trouble comes, that quiet turns into action instantly. Don\'t measure warmth by silence.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('연락 횟수는<br><em>눈금</em>이 아니다'),
        STEPS([('겉', '"나한테 관심 없나 봐"'), ('속', '"지금은 괜찮으니까 둔다"')]),
        P('이들에게 진짜 눈금은 함께 있을 때의 집중입니다. 만났을 때 온전히 곁에 있는지를 보세요.'),
        EN('Message count isn\'t the gauge. Outside: "They don\'t care about me." Inside: "Things are fine, so I\'m letting it be." Their real gauge is focus when together. Watch whether they\'re fully present.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('감정을 물으면<br><em>멈추는</em> 사람'),
        P('"지금 기분이 어때?" 앞에서 말이 막힙니다. 마음이 없어서가 아니라 마음을 말로 바꾸는 데 시간이 걸리는 겁니다.'),
        P('"같이 걸을래?"처럼 행동으로 먼저 열면 말은 따라옵니다.', 'sub'),
        EN('The twist: asked "How do you feel?", they freeze. Not from lack of feeling; turning feelings into words just takes time. Open with an action like "Want to take a walk?" and the words come.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '같이 할 거리를 먼저 제안하기'), ('○', '감정 질문은 짧고 가볍게'), ('○', '혼자만의 시간 서운해하지 않기'), ('○', '도와준 일엔 구체적으로 고마워하기')]),
        EN('What works: suggest something to do together, keep feeling-questions short and light, don\'t resent their alone time, and thank them specifically for what they helped with.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('자유가<br><em>회피</em>가 될 때'),
        li([('✕', '"꼭 말로 해야 돼?"로 넘기기', '성향은 설명이지 면죄부가 아닙니다'), ('✕', '중요한 대화까지 미루기', '미룬 대화는 위기 때 한꺼번에 옵니다'), ('✕', '연락 빈도로만 마음 재기', '횟수보다 필요할 때 오는지를 보기')]),
        EN('When freedom turns into avoidance: "Do I have to say it out loud?" (a trait explains, it doesn\'t excuse), postponing important talks, and judging love only by how often they text.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '연락 → 횟수 vs 필요할 때'), ('2', '표현 → 말 vs 행동'), ('3', '감정 대화 → 질문 vs 함께 하기')]),
        '    <div class="rule"></div>',
        P('조용한 사람은<br>급할 때 달려온다.', 'big'),
        P('내 곁의 ISTP가 진심을 보여준 순간, 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 연락이 뜸할 때 다시 보기', 'ISFP의 연애, 감각으로 건네는 마음'),
        EN('Check: count messages or whether they show up? Words or actions? Ask about feelings or do things together? Quiet people come running when it counts.')])),
], caption='''ISTP의 연애, 애착유형으로 오해받기 쉬운 "무심함"에는 이유가 있습니다. 평소엔 조용해도 급할 땐 가장 먼저 오는 사람이니까요.

이들의 애정은 말보다 해결의 모양으로 옵니다. 고장 난 걸 고치고 필요한 걸 챙겨 오는 데 망설임이 없습니다.
연락이 뜸한 건 관심이 없어서가 아니라 지금은 괜찮다고 느껴서일 때가 많습니다.
감정을 물으면 말이 막히지만, "같이 걸을래?"처럼 행동으로 먼저 열면 말은 따라옵니다.
단, "꼭 말로 해야 돼?"가 중요한 대화를 계속 미루는 이유가 된다면 그건 성향이 아니라 회피입니다.
다음 편은 "ISFP의 연애, 감각으로 건네는 마음"입니다.
내 곁의 ISTP가 진심을 보여준 순간을 댓글이나 DM으로 들려주세요.

ISTPs show love through action, especially in a crisis. Infrequent texts don't mean low interest. Open with doing, not asking. But "Do I have to say it?" shouldn't become a reason to avoid important talks.

관계를 이해하고 나를 지키기 위한 글입니다.

#ISTP #MBTI연애 #애착유형 #회피형 #연애심리''')

# ---------------- 32호 ----------------
EPS['32'] = dict(title='ISFP의 연애, 감각으로 건네는 마음', next='INFP의 연애, 이상과 현실 사이', slides=[
    slide(1, 'sil', 'ISFP', '\n'.join([
        H1('ISFP는<br><em>감각</em>으로<br>사랑한다'),
        P('노래 한 곡, 사진 한 장에<br>마음을 실어 보내는 사람', 'sub'),
        EN('ISFPs love through the senses. A single song or photo carries how they feel.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('고백은 없는데<br><em>노래 링크</em>가 와요'),
        P('좋아한다는 말 대신<br>"이 노래 너 생각나"<br>하고 링크만 보내요.<br>무슨 뜻일까요?', 'quote'),
        P('이들에겐 그게 꽤 큰 고백입니다.', 'sub'),
        EN('"Instead of saying they like me, they just send a song: \'This reminds me of you.\' What does it mean?" For them, that\'s a pretty big confession.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('마음을<br><em>장면</em>으로 건넵니다'),
        P('정리된 고백보다 함께 본 노을, 골라준 옷, 찍어준 사진에 마음을 담습니다. 감각으로 남는 순간이 이들의 언어입니다.'),
        P('선물 자체보다 왜 골랐는지 물어봐 주세요.', 'sub'),
        EN('They hand over feelings as scenes: a sunset watched together, clothes picked out, a photo taken of you. Moments the senses remember are their language. Ask why they chose it.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '상대의 작은 취향을 잘 알아챔'), ('·', '재촉받으면 금방 움츠러듦'), ('·', '자기 가치관엔 의외로 단호함'), ('·', '싫은 걸 말 대신 거리로 표현')]),
        EN('What it looks like: they notice your small tastes, shrink back quickly when pushed, are surprisingly firm about their own values, and show dislike through distance rather than words.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('순해 보여도<br><em>선</em>은 분명합니다'),
        P('대부분은 맞춰주지만, 소중히 여기는 가치를 건드리면 마음이 단번에 식습니다. 웃으며 물러서도 속에선 결론이 났습니다.'),
        P('이들의 "괜찮아"에는 정해진 범위가 있습니다.', 'sub'),
        EN('Soft on the outside, clear lines inside. They go along with most things, but touch a value they hold dear and their heart cools at once. They may smile and step back, but the decision is made.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('우유부단이 아니라<br><em>존중</em>입니다'),
        STEPS([('겉', '"결정을 못 한다"'), ('속', '"네 마음을 누르기 싫다"')]),
        P('선택을 미루는 건 의견이 없어서가 아니라, 상대의 마음을 밀어내고 싶지 않아서일 때가 많습니다.'),
        EN('Not indecisive, respectful. Outside: "They can\'t decide." Inside: "I don\'t want to override what you want." Delaying a choice often means not wanting to push your feelings aside.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('말 안 한 서운함은<br><em>거리</em>로 옵니다'),
        P('다투기 싫어 그 자리에선 넘어갑니다. 대신 연락이 줄고 표정이 옅어집니다. 변덕이 아니라 조용한 신호입니다.'),
        P('알아챘다면 "혹시 마음 상한 거 있어?"라고 부드럽게.', 'sub'),
        EN('The twist: unspoken hurt arrives as distance. They let it pass to avoid a fight, then texts thin out and expressions fade. Not moodiness, a quiet signal. Gently ask: "Did something upset you?"')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"네가 골라서 더 좋아"'), ('○', '결정을 재촉하지 않기'), ('○', '취향을 놀리거나 평가하지 않기'), ('○', '함께 보고 듣는 경험 만들기')]),
        EN('What works: "I love it more because you picked it." Don\'t rush their decisions. Never mock or grade their taste. Create experiences you see and hear together.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('배려가<br><em>침묵</em>이 될 때'),
        li([('✕', '늘 상대에게만 맞추기', '맞춰주기만 하면 나는 흐려집니다'), ('✕', '서운함을 거리로만 표현', '말하지 않은 마음은 오해로 남습니다'), ('✕', '"넌 별로 상관없지?"', '조용하다고 의견이 없는 게 아닙니다')]),
        EN('When kindness turns into silence: always adjusting to the other (you start to fade), showing hurt only through distance (it stays a misunderstanding), and "You don\'t really mind, right?"')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '고백 → 말 vs 장면'), ('2', '서운함 → 말 vs 거리'), ('3', '결정 → 재촉 vs 기다림')]),
        '    <div class="rule"></div>',
        P('조용한 취향 안에<br>큰 마음이 있다.', 'big'),
        P('누군가 "너 생각나서" 건넨 것, 기억나나요? 댓글로 들려주세요.', 'sub'),
        CTA('저장 → 마음이 안 읽힐 때 다시 보기', 'INFP의 연애, 이상과 현실 사이'),
        EN('Check: confession by words or scenes? Hurt spoken or shown as distance? Decisions rushed or waited for? A big heart lives inside quiet taste.')])),
], caption='''ISFP의 연애, 애착유형을 따지기 전에 먼저 봐야 할 건 "감각"입니다. 노래 한 곡, 사진 한 장에 마음을 실어 보내는 사람이니까요.

이들은 정리된 고백보다 함께 본 장면에 마음을 담습니다. 선물 자체보다 왜 골랐는지를 물어봐 주는 게 좋습니다.
대부분은 맞춰주지만, 소중한 가치를 건드리면 웃으며 물러서도 속에선 이미 결론이 납니다.
다투기 싫어 넘어간 서운함은 줄어든 연락과 옅어진 표정으로 옵니다. 변덕이 아니라 조용한 신호입니다.
단, MBTI는 성향일 뿐입니다. 같은 ISFP라도 안정형일 때는 서운함을 말로 꺼낼 줄 압니다.
다음 편은 "INFP의 연애, 이상과 현실 사이"입니다.
누군가 "너 생각나서" 건넨 것이 있다면 댓글이나 DM으로 들려주세요.

ISFPs confess through scenes and senses. They're gentle but firm about values. Unspoken hurt shows up as distance, a quiet signal rather than moodiness. Ask softly before it hardens.

관계를 이해하고 나를 지키기 위한 글입니다.

#ISFP #MBTI연애 #애착유형 #안정형 #연애심리''')

# ---------------- 33호 ----------------
EPS['33'] = dict(title='INFP의 연애, 이상과 현실 사이', next='INTP의 연애, 질문으로 다가오는 사람', slides=[
    slide(1, 'sil', 'INFP', '\n'.join([
        H1('INFP의<br>사랑은<br><em>이상</em>을<br>품는다'),
        P('마음속에 그린 사랑과<br>눈앞의 사람 사이에서', 'sub'),
        EN('INFP love carries an ideal. Caught between the love they imagined and the person right in front of them.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('좋은 사람인데<br>왜 <em>허전</em>할까요'),
        P('잘해주는 사람인데<br>마음이 다 안 열려요.<br>제가 너무<br>바라는 게 많은 걸까요?', 'quote'),
        P('바라는 게 많은 게 아니라, 기준이 마음 안쪽에 있는 겁니다.', 'sub'),
        EN('"They treat me well, but my heart won\'t fully open. Am I asking for too much?" Not too much. The standard just lives deep inside.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('기준은<br><em>"진짜인가"</em>'),
        P('조건이 좋은지보다, 이 사람 앞에서 꾸미지 않아도 되는지를 봅니다. 진짜라고 느끼는 순간 마음은 한꺼번에 열립니다.'),
        P('그래서 이들의 사랑은 느리게 오고 깊게 머뭅니다.', 'sub'),
        EN('The standard is "Is this real?" Not whether the conditions are good, but whether they can be unguarded with you. When it feels real, the heart opens all at once. Slow to arrive, deep to stay.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '상대의 가능성을 먼저 봐줌'), ('·', '말 한마디에 오래 아파함'), ('·', '진심 없는 칭찬은 금방 알아챔'), ('·', '싸우기보다 혼자 정리하는 쪽')]),
        EN('What it looks like: they see your potential first, a single word can hurt for a long time, they spot hollow compliments instantly, and they would rather process alone than fight.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('마음속에<br><em>그려둔</em> 사랑'),
        P('오래전부터 품어온 사랑의 모습이 있습니다. 현실이 그 모습과 어긋날 때, 상대보다 자신에게 먼저 실망하기도 합니다.'),
        P('그 모습은 방향일 뿐, 채점표가 아닙니다.', 'sub'),
        EN('The love they\'ve pictured. They\'ve carried an image of love for years. When reality doesn\'t match, they may be disappointed in themselves before the partner. That image is a direction, not a scorecard.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('꿈꾸는 게 아니라<br><em>진지한</em> 겁니다'),
        STEPS([('겉', '"현실감이 없다"'), ('속', '"의미 없는 관계는 싫다"')]),
        P('관계에서 의미를 찾는 만큼 쉽게 타협하지 않습니다. 느슨해 보여도 마음의 기준은 단단합니다.'),
        EN('Not dreamy, serious. Outside: "They\'re out of touch." Inside: "I don\'t want a meaningless relationship." Because they seek meaning, they don\'t compromise easily. Loose on the surface, firm inside.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('실망이 클수록<br><em>조용히</em> 숨습니다'),
        P('상처받으면 따지기보다 마음속 방에 들어가 문을 닫습니다. 상대는 이유도 모른 채 식은 공기만 느낍니다.'),
        P('가장 실용적인 한 가지: "나는 이게 아쉬웠어" 한 문장 꺼내기.', 'sub'),
        EN('The twist: the bigger the disappointment, the quieter they hide. Instead of arguing, they retreat into an inner room. The most practical fix: say one sentence: "I was a little let down by this."')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"네가 소중히 여기는 건 뭐야?"'), ('○', '꿈 얘기를 끝까지 들어주기'), ('○', '작은 진심을 꾸준히 보여주기'), ('○', '혼자 정리할 시간을 허락하기')]),
        EN('What works: "What matters most to you?" Listen to their dreams to the end. Show small sincerity consistently. Give them time to sort things out alone.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('이상이<br><em>잣대</em>가 될 때'),
        li([('✕', '상대를 상상 속 모습에 맞추기', '눈앞의 사람은 내 상상이 아닙니다'), ('✕', '실망을 말없이 쌓기', '숨는 대신 작게 꺼내기'), ('✕', '"넌 너무 예민해"', '감정을 깎아내리면 문이 닫힙니다')]),
        EN('When the ideal becomes a measuring stick: fitting a partner to an imagined version, stacking disappointment in silence (share it small instead), and "You\'re too sensitive" (dismissing feelings shuts the door).')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '기준 → 조건 vs 진짜'), ('2', '실망 → 말 vs 숨기'), ('3', '사랑 → 상상 vs 눈앞의 사람')]),
        '    <div class="rule"></div>',
        P('완벽한 사랑보다<br>진짜인 사랑.', 'big'),
        P('내가 그리는 사랑을 한 단어로 표현하면? 댓글로 남겨주세요.', 'sub'),
        CTA('저장 → 연애가 허전할 때 다시 보기', 'INTP의 연애, 질문으로 다가오는 사람'),
        EN('Check: is the standard conditions or realness? Disappointment spoken or hidden? Loving an imagined version or the real person? Real love over perfect love.')])),
], caption='''INFP의 연애, 애착유형보다 먼저 보이는 건 마음속에 품은 "이상"입니다. 좋은 사람인데도 허전하다면 이유가 있습니다.

이들은 조건보다 이 사람 앞에서 꾸미지 않아도 되는지를 봅니다. 진짜라고 느끼면 마음이 한꺼번에 열립니다.
현실이 그려둔 사랑과 어긋날 때, 상대보다 자신에게 먼저 실망하기도 합니다.
상처받으면 따지기보다 숨습니다. 가장 실용적인 한 가지는 "나는 이게 아쉬웠어" 한 문장을 꺼내는 것입니다.
단, MBTI는 성향일 뿐입니다. 상상 속 모습에 상대를 맞추기 시작하면 이상은 잣대가 됩니다.
다음 편은 "INTP의 연애, 질문으로 다가오는 사람"입니다.
내가 그리는 사랑을 한 단어로 댓글이나 DM으로 남겨주세요.

INFPs look for realness, not conditions. When reality misses the ideal, they hide instead of arguing. One sentence like "I was a little let down by this" helps. An ideal is a direction, not a scorecard.

관계를 이해하고 나를 지키기 위한 글입니다.

#INFP #MBTI연애 #애착유형 #안정형 #연애심리''')

for n, ep in EPS.items():
    open(f'{here}/body_{n}.html', 'w').write(''.join(ep['slides']))
    open(f'{here}/caption_{n}.txt', 'w').write(ep['caption'].strip() + '\n')
    print(n, ep['title'])
import json
json.dump({n: {'title': e['title'], 'next': e['next']} for n, e in EPS.items()}, open(f'{here}/batch_29_33.json', 'w'), ensure_ascii=False)
