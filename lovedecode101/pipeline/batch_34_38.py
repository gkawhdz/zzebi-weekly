# 34~38호 원고 → body_NN.html, caption_NN.txt 생성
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

# ---------------- 34호 ----------------
EPS['34'] = dict(title='INTP의 연애, 질문으로 다가오는 사람', next='ESTP의 연애, 지금 이 순간에 거는 사람', slides=[
    slide(1, 'sil', 'INTP', '\n'.join([
        H1('INTP는<br><em>질문</em>으로<br>다가온다'),
        P('좋아하는 사람이 생기면<br>궁금한 게 끝없이 늘어나는 사람', 'sub'),
        EN('INTPs approach through questions. When they like someone, their curiosity about that person never seems to run out.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('관심 없는 줄 알았는데<br><em>질문</em>만 계속 와요'),
        P('표정 변화는 없는데<br>"왜 그 영화 좋아해?"<br>"그땐 왜 그랬어?"<br>계속 물어봐요.', 'quote'),
        P('이들에게 궁금함은 꽤 진한 호감의 표현입니다.', 'sub'),
        EN('"Their face barely changes, but they keep asking: why do you like that movie, why did you do that?" For them, curiosity is a fairly strong sign of interest.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('호기심이<br><em>애정의 언어</em>'),
        P('좋아한다는 말보다 상대를 이해하고 싶은 마음이 먼저 움직입니다. 생각의 구조, 취향의 이유, 말버릇의 출처까지 알고 싶어집니다.'),
        P('들은 대답을 기억했다가 몇 주 뒤에 다시 꺼내기도 합니다.', 'sub'),
        EN('Curiosity is their love language. Before saying "I like you," they want to understand you: how you think, why you like what you like. They may bring up your answer again weeks later.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '혼자 생각할 시간이 꼭 필요함'), ('·', '흥미로운 대화엔 시간 가는 줄 모름'), ('·', '감정 표현은 느리고 서툰 편'), ('·', '규칙보다 납득을 원함')]),
        EN('What it looks like: they truly need time alone to think, lose track of time in an interesting conversation, are slow and a bit clumsy with feelings, and want reasons rather than rules.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('느려 보여도<br><em>답을 고르는</em> 중'),
        P('반응이 느린 건 무관심 때문이 아닙니다. 들은 말을 머릿속에서 여러 번 돌려보며 가장 정확한 답을 찾는 중입니다.'),
        P('그래서 한참 뒤에 "그때 그 말 말이야"가 돌아옵니다.', 'sub'),
        EN('Slow to react, choosing the answer. A slow reaction isn\'t indifference; they replay what you said to find the most accurate answer. That\'s why "About what you said back then..." comes later.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('차가운 게 아니라<br><em>정확하고 싶은</em> 것'),
        STEPS([('겉', '"내 감정엔 관심 없다"'), ('속', '"틀린 위로는 하기 싫다"')]),
        P('어설픈 위로보다 정확한 이해를 먼저 하려다 보니 반응이 늦습니다. 마음이 없는 게 아니라 단어를 고르는 중입니다.'),
        EN('Not cold, wanting to be accurate. Outside: "They don\'t care how I feel." Inside: "I don\'t want to comfort you the wrong way." They\'re not empty, just choosing words.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('토론은 즐겨도<br><em>감정 싸움</em>엔 얼어요'),
        P('생각을 주고받는 토론엔 신이 나지만, 감정이 섞인 다툼 앞에선 말을 잃습니다. 그 침묵은 도망이 아니라 과부하입니다.'),
        P('가장 통하는 한마디: "생각 정리되면 오늘 밤에 얘기하자."', 'sub'),
        EN('The twist: they enjoy debate but freeze in emotional fights. That silence is overload, not escape. What works: "Once your thoughts settle, let\'s talk tonight." A pause with a time attached.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"넌 어떻게 생각해?" 묻기'), ('○', '엉뚱한 아이디어에 진지하게 반응'), ('○', '정리할 시간을 넉넉히 주기'), ('○', '감정은 상황 설명과 함께 전하기')]),
        EN('What works: ask "What do you think?", respond seriously to their odd ideas, give them plenty of time to sort things out, and share feelings along with what happened.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('분석이<br><em>거리</em>가 될 때'),
        li([('✕', '상대 감정을 논리로 반박하기', '감정은 맞고 틀림의 문제가 아닙니다'), ('✕', '"생각 중"으로 답을 끝없이 미루기', '기한 없는 보류는 상대를 지치게 합니다'), ('✕', '내 관심사 얘기만 길게 하기', '듣는 사람의 표정도 중요한 정보입니다')]),
        EN('When analysis becomes distance: arguing with feelings using logic (feelings aren\'t right or wrong), endlessly delaying with "still thinking," and talking only about your own interests.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '질문 → 캐묻기 vs 궁금함'), ('2', '침묵 → 무관심 vs 정리 중'), ('3', '다툼 → 감정 vs 생각 시간')]),
        '    <div class="rule"></div>',
        P('질문이 많다면<br>마음도 많은 것.', 'big'),
        P('내 곁의 INTP가 했던 가장 엉뚱한 질문은? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 반응이 느릴 때 다시 보기', 'ESTP의 연애, 지금 이 순간에 거는 사람'),
        EN('Check: are the questions prying or curious? Is silence indifference or processing? In a fight, emotion or time to think? Many questions often mean a lot of heart.')])),
], caption='''INTP의 연애, 애착유형으로는 회피형처럼 오해받기 쉽지만 먼저 보이는 건 "질문"입니다. 좋아하는 사람이 생기면 궁금한 게 끝없이 늘어나니까요.

이들은 좋아한다는 말보다 상대를 이해하고 싶은 마음이 먼저 움직입니다.
반응이 느린 건 무관심이 아니라 가장 정확한 답을 고르는 중이기 때문입니다.
토론은 즐겨도 감정 싸움 앞에선 얼어붙습니다. 이때는 "생각 정리되면 오늘 밤에 얘기하자"처럼 시간을 붙인 멈춤이 통합니다.
단, MBTI는 성향일 뿐입니다. "생각 중"이 끝없는 보류가 되면 상대는 지칩니다.
다음 편은 "ESTP의 연애, 지금 이 순간에 거는 사람"입니다.
내 곁의 INTP가 했던 가장 엉뚱한 질문을 댓글이나 DM으로 들려주세요.

INTPs show interest through questions. Slow reactions mean they are choosing accurate words, not that they don't care. In emotional fights, a pause with a set time works better than pressure.

관계를 이해하고 나를 지키기 위한 글입니다.

#INTP #MBTI연애 #애착유형 #회피형 #연애심리''')

# ---------------- 35호 ----------------
EPS['35'] = dict(title='ESTP의 연애, 지금 이 순간에 거는 사람', next='ESFP의 연애, 오늘을 축제로 만드는 사람', slides=[
    slide(1, 'sil', 'ESTP', '\n'.join([
        H1('ESTP는<br><em>지금</em>에<br>건다'),
        P('재고 따지기 전에<br>먼저 움직이는 사람의 사랑', 'sub'),
        EN('ESTPs bet on the present moment. Their love moves first and calculates later.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('저녁 먹다가 갑자기<br><em>바다</em>에 갔어요'),
        P('밥 먹다 말고<br>"지금 바다 갈래?"<br>진짜로 갔어요.<br>이 사람 뭐죠?', 'quote'),
        P('이들에게 함께 겪은 순간은 어떤 고백보다 빠른 약속입니다.', 'sub'),
        EN('"In the middle of dinner: \'Want to go to the sea right now?\' And we actually went. Who is this person?" For them, a moment lived together is a faster promise than any confession.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('사랑을<br><em>경험</em>으로 쌓아요'),
        P('말로 마음을 확인하기보다 같이 웃고 같이 놀란 기억을 늘려갑니다. 함께한 장면이 쌓일수록 관계가 단단해진다고 믿습니다.'),
        P('그래서 이들과의 연애는 대화보다 사건이 많습니다.', 'sub'),
        EN('They build love out of experiences. Rather than confirming feelings in words, they collect memories of laughing and being surprised together. Dating them has more events than talks.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '분위기를 빠르게 읽고 맞춤'), ('·', '고민보다 실행이 먼저'), ('·', '지루함을 가장 못 견딤'), ('·', '문제가 생기면 바로 풀려고 함')]),
        EN('What it looks like: they read the room fast and adapt, act before overthinking, can hardly stand boredom, and try to solve problems the moment they appear.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('가벼워 보여도<br><em>눈</em>은 정확해요'),
        P('즐기는 것 같아도 상대의 표정과 상황을 빠르게 읽습니다. 지금 이 사람에게 뭐가 필요한지 순간적으로 알아챕니다.'),
        P('이들의 직감은 대충이 아니라 관찰의 결과입니다.', 'sub'),
        EN('They look carefree, but their eyes are sharp. They quickly read your face and the situation and sense what you need right now. Their instinct comes from observation, not guessing.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('가벼운 게 아니라<br><em>오늘</em>에 진심'),
        STEPS([('겉', '"미래 얘기를 피한다"'), ('속', '"오늘을 제대로 하고 싶다"')]),
        P('먼 계획보다 오늘 할 수 있는 걸 먼저 챙깁니다. 미래가 싫은 게 아니라, 오늘이 쌓여 미래가 된다고 믿는 겁니다.'),
        EN('Not shallow, sincere about today. Outside: "They avoid talking about the future." Inside: "I want to do today right." They believe the future is built out of todays.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('자극이 좋은 게<br>아니라 <em>정체</em>가 무서워요'),
        P('관계가 제자리라고 느끼면 불안해집니다. 이때 새 자극을 밖에서 찾을지, 둘 사이에서 만들지가 관계를 가릅니다.'),
        P('가장 실용적인 팁: 익숙한 데이트에 딱 하나만 새로 넣기.', 'sub'),
        EN('The twist: it\'s not thrills they crave, it\'s standing still they fear. Whether they seek novelty outside or create it together decides the relationship. Tip: add just one new thing to a familiar date.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"오늘 새로운 거 해볼까?"'), ('○', '돌려 말하지 말고 바로 말하기'), ('○', '즉흥 제안에 한 번은 올라타기'), ('○', '해낸 일을 구체적으로 인정하기')]),
        EN('What works: "Want to try something new today?" Say things directly. Jump on a spontaneous idea at least once. Recognize what they pulled off, specifically.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('즉흥이<br><em>무책임</em>이 될 때'),
        li([('✕', '약속을 기분 따라 바꾸기', '자유와 무책임은 다른 말입니다'), ('✕', '"내 성격이 원래 그래"', '성격 탓이 사과를 대신하진 못합니다'), ('✕', '진지한 대화를 농담으로 넘기기', '웃음으로 덮은 문제는 다시 옵니다')]),
        EN('When spontaneity turns careless: changing plans on a whim (freedom isn\'t irresponsibility), "It\'s just my personality" (personality doesn\'t replace an apology), and joking past serious talks.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '연애 → 대화 vs 경험'), ('2', '즉흥 → 무책임 vs 진심'), ('3', '새로움 → 밖에서 vs 둘이서')]),
        '    <div class="rule"></div>',
        P('오늘을 함께하는 것이<br>이들의 약속.', 'big'),
        P('내 곁의 ESTP와 했던 가장 즉흥적인 일은? 댓글로 들려주세요.', 'sub'),
        CTA('저장 → 가벼워 보일 때 다시 보기', 'ESFP의 연애, 오늘을 축제로 만드는 사람'),
        EN('Check: is love built in talk or experience? Is spontaneity careless or sincere? Is novelty found outside or made together? Sharing today is their promise.')])),
], caption='''ESTP의 연애, 애착유형을 따지기 전에 먼저 보이는 건 "지금"입니다. 재고 따지기 전에 먼저 움직이는 사람이니까요.

이들은 말로 마음을 확인하기보다 같이 웃고 놀란 기억을 쌓아갑니다.
가벼워 보여도 상대의 표정과 상황을 누구보다 빠르게 읽습니다.
자극이 좋다기보다 관계가 제자리인 게 무섭습니다. 익숙한 데이트에 딱 하나만 새로 넣어도 공기가 달라집니다.
단, MBTI는 성향일 뿐입니다. "내 성격이 원래 그래"가 약속을 바꾸는 이유가 되면 그건 자유가 아니라 무책임입니다.
다음 편은 "ESFP의 연애, 오늘을 축제로 만드는 사람"입니다.
내 곁의 ESTP와 했던 가장 즉흥적인 일을 댓글이나 DM으로 들려주세요.

ESTPs build love through shared experiences and read people faster than they seem to. They fear standing still more than they crave thrills. But "it's just my personality" is never a substitute for keeping promises.

관계를 이해하고 나를 지키기 위한 글입니다.

#ESTP #MBTI연애 #애착유형 #연애성향 #연애심리''')

# ---------------- 36호 ----------------
EPS['36'] = dict(title='ESFP의 연애, 오늘을 축제로 만드는 사람', next='ENFP의 연애, 설렘 뒤에 숨은 진심', slides=[
    slide(1, 'sil', 'ESFP', '\n'.join([
        H1('ESFP는<br>오늘을<br><em>축제</em>로<br>만든다'),
        P('평범한 하루에서도<br>웃을 이유를 찾아내는 사람', 'sub'),
        EN('ESFPs turn an ordinary day into a celebration. They find a reason to laugh in almost any day.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('같이 있으면 즐거운데<br><em>진심</em>인지 헷갈려요'),
        P('누구랑 있어도<br>밝은 사람이라서<br>나한테만 특별한 건지<br>모르겠어요.', 'quote'),
        P('밝음은 모두에게 가도, 시간과 기억은 한 사람에게 갑니다.', 'sub'),
        EN('"They\'re bright with everyone, so I can\'t tell if I\'m special." Their brightness goes to everyone, but their time and memories go to one person.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('사랑은<br><em>같이 누리는 것</em>'),
        P('맛있는 음식, 좋은 노래, 맑은 날씨를 함께 즐기는 게 이들의 애정 표현입니다. 즐거운 순간마다 당신이 옆에 있기를 바랍니다.'),
        P('"이거 너도 꼭 봐야 돼"는 꽤 진한 고백입니다.', 'sub'),
        EN('Love is something to enjoy together. Sharing good food, a great song, or a clear day is how they show affection. "You have to see this too" is a fairly serious confession.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '반응이 크고 표현이 솔직함'), ('·', '상대 기분 변화를 빨리 알아챔'), ('·', '기념일과 깜짝 이벤트에 강함'), ('·', '무거운 분위기를 오래 못 버팀')]),
        EN('What it looks like: big reactions and honest expression, quick to notice your mood shifts, great at anniversaries and surprises, and can\'t bear a heavy atmosphere for long.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('밝음 뒤의<br><em>섬세한</em> 마음'),
        P('웃고 있어도 상처는 깊게 남습니다. 분위기를 깨기 싫어서 서운함을 웃음으로 넘길 때가 많습니다.'),
        P('이들의 "괜찮아!"는 한 번 더 물어볼 가치가 있습니다.', 'sub'),
        EN('A sensitive heart behind the brightness. Even while smiling, hurt sinks deep. Not wanting to spoil the mood, they often laugh it off. Their "I\'m fine!" is worth asking about once more.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('얕은 게 아니라<br><em>순간</em>을 아끼는 것'),
        STEPS([('겉', '"깊은 얘기를 안 한다"'), ('속', '"좋은 시간을 지키고 싶다"')]),
        P('무거운 대화가 싫은 게 아니라 함께 있는 시간이 어두워지는 게 아까운 겁니다. 때가 맞으면 누구보다 진지합니다.'),
        EN('Not shallow, protective of the moment. Outside: "They never talk deeply." Inside: "I want to keep our good time good." When the timing is right, they\'re as serious as anyone.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('모두에게 밝아도<br><em>힘든 날</em>엔 한 사람'),
        P('누구와도 잘 어울리지만 힘든 날 찾아가는 곳은 한 곳입니다. 진심은 웃음보다 곁에 머무는 시간에 있습니다.'),
        P('헷갈린다면 웃음 말고 시간이 어디로 가는지 보세요.', 'sub'),
        EN('The twist: bright with everyone, but on hard days they go to one person. Their sincerity lives in where they spend time, not in their smiles. If unsure, watch where their time goes.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '즐거움에 같이 크게 반응하기'), ('○', '"오늘 진짜 좋았어" 바로 말하기'), ('○', '친구 모임을 막지 않기'), ('○', '서운함은 짧고 가볍게 묻기')]),
        EN('What works: react to their joy just as big, say "Today was really great" right away, don\'t restrict their social life, and ask about hurt feelings briefly and lightly.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('즐거움이<br><em>도피</em>가 될 때'),
        li([('✕', '문제를 다음 약속으로 덮기', '즐거운 날이 갈등을 지우진 않습니다'), ('✕', '서운함을 웃음으로만 넘기기', '쌓인 마음은 어느 날 한꺼번에 옵니다'), ('✕', '"분위기 깨지 마"', '상대의 진지함도 관계의 일부입니다')]),
        EN('When fun becomes escape: covering problems with the next outing (good days don\'t erase conflict), laughing off every hurt, and "Don\'t ruin the mood" (their seriousness matters too).')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '밝음 → 모두에게 vs 나에게'), ('2', '"괜찮아" → 진짜 vs 넘김'), ('3', '갈등 → 덮기 vs 나누기')]),
        '    <div class="rule"></div>',
        P('웃음보다<br>머무는 시간을 볼 것.', 'big'),
        P('내 곁의 ESFP가 만들어준 최고의 하루는? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 진심이 헷갈릴 때 다시 보기', 'ENFP의 연애, 설렘 뒤에 숨은 진심'),
        EN('Check: is the brightness for everyone or for you? Is "I\'m fine" real or a pass? Is conflict covered or shared? Watch where they stay, not just how they smile.')])),
], caption='''ESFP의 연애, 애착유형보다 먼저 보이는 건 "오늘"을 즐기는 힘입니다. 평범한 하루에서도 웃을 이유를 찾아내는 사람이니까요.

이들에게 사랑은 좋은 음식, 좋은 노래, 맑은 날씨를 함께 누리는 것입니다.
웃고 있어도 상처는 깊게 남고, 분위기를 깨기 싫어 서운함을 넘길 때가 많습니다.
모두에게 밝아서 진심이 헷갈린다면, 웃음이 아니라 시간이 어디로 가는지를 보세요.
단, MBTI는 성향일 뿐입니다. 즐거운 약속으로 문제를 계속 덮으면 그건 쉼이 아니라 도피가 됩니다.
다음 편은 "ENFP의 연애, 설렘 뒤에 숨은 진심"입니다.
내 곁의 ESFP가 만들어준 최고의 하루를 댓글이나 DM으로 들려주세요.

ESFPs love by enjoying life together. They hide hurt behind laughter so the mood stays bright. If their sincerity feels unclear, watch where their time goes, not how widely they smile.

관계를 이해하고 나를 지키기 위한 글입니다.

#ESFP #MBTI연애 #애착유형 #연애성향 #연애심리''')

# ---------------- 37호 ----------------
EPS['37'] = dict(title='ENFP의 연애, 설렘 뒤에 숨은 진심', next='ENTP의 연애, 장난 속에 숨긴 진지함', slides=[
    slide(1, 'sil', 'ENFP', '\n'.join([
        H1('ENFP의<br>설렘엔<br><em>진심</em>이<br>있다'),
        P('금방 빠지는 것 같아도<br>오래 남는 마음이 있는 사람', 'sub'),
        EN('There is sincerity inside an ENFP\'s excitement. They may seem to fall fast, but what they feel stays.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('처음엔 불꽃 같았는데<br>요즘은 <em>조용해요</em>'),
        P('매일 연락하던 사람이<br>요즘은 조금 뜸해요.<br>마음이 식은 걸까요?', 'quote'),
        P('식은 게 아니라 설렘이 편안함으로 옮겨가는 중일 수 있습니다.', 'sub'),
        EN('"They used to text every day; now it\'s less often. Did their feelings cool?" Maybe not. The excitement may be turning into comfort.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('상대의<br><em>숨은 빛</em>을 찾아요'),
        P('눈앞의 사람에게서 아직 아무도 못 본 모습을 찾아냅니다. 상대가 자기도 몰랐던 장점을 발견하게 해주는 사람입니다.'),
        P('그래서 이들 곁에선 내가 더 괜찮은 사람처럼 느껴집니다.', 'sub'),
        EN('They find your hidden light. They see sides of you no one has noticed yet and help you discover strengths you didn\'t know you had. Next to them, you feel like a better version of yourself.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '마음에 들면 표현이 빠르고 큼'), ('·', '데이트 아이디어가 끝없이 나옴'), ('·', '진심 없는 대화엔 금방 지침'), ('·', '여럿 사이에서도 상대를 챙김')]),
        EN('What it looks like: fast, big expression when they like you, endless date ideas, quickly drained by insincere conversation, and still looking after you in a crowd.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('자유로워 보여도<br><em>확인</em>이 필요해요'),
        P('밝고 독립적으로 보이지만 마음 한쪽에선 "나 괜찮은 사람이지?"를 묻고 있습니다. 진심 어린 인정 한마디가 오래 갑니다.'),
        P('빈말 칭찬은 금방 알아챕니다. 구체적으로 말해주세요.', 'sub'),
        EN('Free-spirited, yet in need of reassurance. Part of them quietly asks, "I\'m still okay, right?" One sincere word of recognition lasts. Empty praise is spotted instantly; be specific.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('변덕이 아니라<br><em>에너지</em>의 파도'),
        STEPS([('겉', '"마음이 자주 바뀐다"'), ('속', '"관심이 잠시 퍼졌다"')]),
        P('관심이 넓게 퍼지는 시기와 한곳에 모이는 시기가 번갈아 옵니다. 연락의 파도와 마음의 크기는 같지 않습니다.'),
        EN('Not fickle, just waves of energy. Outside: "Their feelings keep changing." Inside: "My attention spread out for a while." Phases of spreading and focusing alternate. Text frequency isn\'t heart size.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('크게 지치면<br><em>지난 일</em>을 꺼내요'),
        P('평소엔 앞만 보던 사람이 바닥까지 지치면 지난 서운함을 하나씩 다시 꺼냅니다. 변한 게 아니라 방전됐다는 신호입니다.'),
        P('이때는 해결보다 쉬게 해주는 게 먼저입니다.', 'sub'),
        EN('The twist: someone who usually looks forward starts digging up old hurts when fully drained. They haven\'t changed; their battery is empty. Rest comes before problem-solving.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"넌 이런 점이 멋져" 구체적으로'), ('○', '엉뚱한 계획에 같이 웃어주기'), ('○', '혼자 충전할 시간 인정하기'), ('○', '꿈 얘기 뒤 현실 점검은 천천히')]),
        EN('What works: "This is what\'s great about you," said specifically. Laugh along with their wild plans. Accept their time alone to recharge. After a dream talk, go slow on the reality check.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('설렘이<br><em>기준</em>이 될 때'),
        li([('✕', '설렘이 줄면 끝났다고 단정', '편안함도 사랑의 다른 얼굴입니다'), ('✕', '모든 사람의 고민을 떠안기', '다 짊어지면 내가 먼저 꺼집니다'), ('✕', '"넌 너무 들떠 있어"', '열정을 깎아내리면 빛도 줄어듭니다')]),
        EN('When excitement becomes the yardstick: deciding it\'s over when the thrill fades (comfort is love too), carrying everyone\'s worries, and "You\'re too worked up" (dimming passion dims them).')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '연락 → 파도 vs 마음 크기'), ('2', '설렘 감소 → 끝 vs 다음 단계'), ('3', '방전 → 해결 vs 쉼')]),
        '    <div class="rule"></div>',
        P('설렘이 잦아들 때<br>진심이 보인다.', 'big'),
        P('내 곁의 ENFP가 발견해준 나의 장점은? 댓글로 남겨주세요.', 'sub'),
        CTA('저장 → 연락이 뜸해질 때 다시 보기', 'ENTP의 연애, 장난 속에 숨긴 진지함'),
        EN('Check: is less texting a wave or a smaller heart? Is fading excitement an end or a next stage? When drained, solve or rest? Sincerity shows once the thrill settles.')])),
], caption='''ENFP의 연애, 애착유형으로 보면 불안형처럼 보일 때도 있지만 설렘 뒤에는 오래 남는 진심이 있습니다.

이들은 상대에게서 아직 아무도 못 본 장점을 찾아내는 사람입니다.
자유로워 보여도 마음 한쪽에선 "나 괜찮은 사람이지?"를 묻고 있어서, 구체적인 인정 한마디가 오래 갑니다.
연락이 뜸해졌다고 마음이 식은 건 아닐 수 있습니다. 관심이 퍼지는 시기와 모이는 시기가 번갈아 올 뿐입니다.
단, MBTI는 성향일 뿐입니다. 설렘이 줄면 끝이라고 단정하면 편안함이라는 사랑의 다음 단계를 놓칩니다.
다음 편은 "ENTP의 연애, 장난 속에 숨긴 진지함"입니다.
내 곁의 ENFP가 발견해준 나의 장점을 댓글이나 DM으로 남겨주세요.

ENFPs find the hidden light in people and need specific, sincere recognition. Less texting may be a wave, not a cooling heart. When fully drained, they need rest before solutions.

관계를 이해하고 나를 지키기 위한 글입니다.

#ENFP #MBTI연애 #애착유형 #불안형 #연애심리''')

# ---------------- 38호 ----------------
EPS['38'] = dict(title='ENTP의 연애, 장난 속에 숨긴 진지함', next='ESTJ의 연애, 책임으로 말하는 사랑', slides=[
    slide(1, 'sil', 'ENTP', '\n'.join([
        H1('ENTP의<br>진심은<br><em>장난</em><br>속에'),
        P('티격태격하는 대화가<br>가장 진한 애정 표현인 사람', 'sub'),
        EN('An ENTP\'s sincerity hides inside their teasing. Playful back-and-forth is their deepest way of showing affection.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('만날 때마다 놀리는데<br>이게 <em>호감</em>인가요?'),
        P('제 말마다 반박하고<br>장난을 쳐요.<br>근데 연락은<br>항상 먼저 와요.', 'quote'),
        P('이들에게 말이 잘 받아쳐지는 상대는 특별한 사람입니다.', 'sub'),
        EN('"They argue with everything I say and tease me. But they always text first." For them, someone who can keep up with the banter is someone special.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('대화가<br><em>놀이터</em>예요'),
        P('생각을 주고받는 대화에서 짜릿함을 느낍니다. 말이 잘 받아쳐지는 사람 앞에서 이들은 가장 솔직해집니다.'),
        P('반박은 대개 공격보다 "더 얘기하자"는 초대에 가깝습니다.', 'sub'),
        EN('Conversation is their playground. Trading ideas thrills them, and they are most honest with someone who can volley back. Their pushback isn\'t an attack; it\'s an invitation to keep talking.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '색다른 아이디어로 데이트를 짬'), ('·', '말이 통하는 상대에게 빠르게 끌림'), ('·', '정해진 틀을 답답해함'), ('·', '진지한 순간을 농담으로 넘기기도 함')]),
        EN('What it looks like: dates built from unusual ideas, fast attraction to someone they click with in conversation, restlessness with fixed formats, and sometimes joking through serious moments.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('농담 뒤에<br><em>오래 고민한</em> 결론'),
        P('웃으면서 던진 말 안에 오래 고민한 결론이 들어 있을 때가 많습니다. 가볍게 말해야 거절당해도 덜 아프니까요.'),
        P('농담처럼 한 말을 한 번 진지하게 되물어 보세요.', 'sub'),
        EN('A long-considered conclusion behind the joke. A line tossed off with a laugh often holds a conclusion they\'ve thought about for a long time. Saying it lightly hurts less if rejected. Ask about it seriously once.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('반박이 아니라<br><em>관심</em>일 수 있어요'),
        STEPS([('겉', '"내 말을 무시한다"'), ('속', '"네 생각을 더 알고 싶다"')]),
        P('다른 관점을 던지는 건 상대 생각을 깎으려는 게 아니라 더 깊이 들어가 보고 싶어서입니다.'),
        EN('Pushback may be interest. Outside: "They brush off what I say." Inside: "I want to know more of what you think." Offering another angle is often a way of going deeper, not tearing you down.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('관계를 정하자는 말에<br><em>숨이 막힐</em> 때'),
        P('"우리 무슨 사이야?"가 이들에겐 선택지가 줄어드는 말처럼 들릴 때가 있습니다. 마음이 없어서가 아니라 답답함이 먼저 오는 겁니다.'),
        P('가장 실용적인 팁: 실험처럼 제안하되, 다시 정할 날짜는 함께 정하기.', 'sub'),
        EN('The twist: "What are we?" can sound like options shrinking to them. Not a lack of feeling; the sense of being boxed in comes first. Tip: frame it as an experiment, but agree together on a date to decide again.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '말장난을 재치 있게 받아치기'), ('○', '"그 아이디어 재밌다" 먼저 말하기'), ('○', '새로운 걸 함께 시도하기'), ('○', '진지한 얘기는 미리 예고하기')]),
        EN('What works: volley their wordplay back with wit, say "That idea is fun" first, try new things together, and give a heads-up before a serious conversation.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('장난이<br><em>상처</em>가 될 때'),
        li([('✕', '상대 아픈 곳을 농담 소재로', '같은 곳을 계속 찌르면 상처입니다'), ('✕', '이기려고 논쟁을 끝까지 끌기', '말로 이겨도 관계는 질 수 있습니다'), ('✕', '애매한 말로 확답 미루기', '자유는 상대에게도 있어야 합니다')]),
        EN('When teasing becomes hurt: joking about someone\'s sore spot, dragging an argument out just to win (you can win the point and lose the relationship), and dodging commitment with vague words.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '반박 → 무시 vs 관심'), ('2', '농담 → 가벼움 vs 숨긴 진심'), ('3', '관계 정의 → 압박 vs 실험')]),
        '    <div class="rule"></div>',
        P('웃으며 던진 말에<br>진심이 있다.', 'big'),
        P('내 곁의 ENTP가 던진 잊지 못할 농담은? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 장난이 헷갈릴 때 다시 보기', 'ESTJ의 연애, 책임으로 말하는 사랑'),
        EN('Check: is pushback dismissal or interest? Is a joke light or hiding something real? Is defining the relationship pressure or an experiment? There\'s sincerity in what they say laughing.')])),
], caption='''ENTP의 연애, 애착유형으로는 회피형처럼 보일 때도 있지만 장난 속에는 진지함이 숨어 있습니다.

이들에게 대화는 놀이터입니다. 말이 잘 받아쳐지는 사람 앞에서 가장 솔직해집니다.
반박은 무시가 아니라 "더 얘기하자"는 초대이고, 농담처럼 던진 말에 오래 고민한 결론이 담겨 있기도 합니다.
"우리 무슨 사이야?"가 답답하게 들린다면, "우리 이렇게 해볼까?"처럼 실험으로 제안하는 게 통합니다.
단, MBTI는 성향일 뿐입니다. 애매한 말로 확답을 계속 미룬다면 그건 자유가 아니라 상대를 붙잡아두는 일입니다.
다음 편은 "ESTJ의 연애, 책임으로 말하는 사랑"입니다.
내 곁의 ENTP가 던진 잊지 못할 농담을 댓글이나 DM으로 들려주세요.

ENTPs show affection through banter. Their pushback is an invitation, and their jokes often hide serious thoughts. Frame commitment as an experiment, but vague answers forever aren't freedom.

관계를 이해하고 나를 지키기 위한 글입니다.

#ENTP #MBTI연애 #애착유형 #회피형 #연애심리''')

for n, ep in EPS.items():
    open(f'{here}/body_{n}.html', 'w').write(''.join(ep['slides']))
    open(f'{here}/caption_{n}.txt', 'w').write(ep['caption'].strip() + '\n')
    print(n, ep['title'])
import json
json.dump({n: {'title': e['title'], 'next': e['next']} for n, e in EPS.items()}, open(f'{here}/batch_34_38.json', 'w'), ensure_ascii=False)
