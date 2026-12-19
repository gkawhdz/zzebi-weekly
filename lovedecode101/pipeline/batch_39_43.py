# 39~43호 원고 → body_NN.html, caption_NN.txt 생성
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

# ---------------- 39호 ----------------
EPS['39'] = dict(title='ESTJ의 연애, 책임으로 말하는 사랑', next='ESFJ의 연애, 모두의 온도를 맞추는 사람', slides=[
    slide(1, 'sil', 'ESTJ', '\n'.join([
        H1('ESTJ는<br><em>책임</em>으로<br>사랑한다'),
        P('달콤한 말 대신<br>해결된 문제를 내미는 사람', 'sub'),
        EN('ESTJs love through responsibility. Instead of sweet words, they hand you a problem already solved.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('고백은 짧았는데<br><em>계획표</em>는 길었어요'),
        P('"사귀자" 한마디 뒤에<br>다음 달 일정이랑<br>내 이사 날짜까지<br>정리해서 왔어요.', 'quote'),
        P('이들에게 사랑은 감정을 말하는 일보다 삶을 같이 챙기는 일입니다.', 'sub'),
        EN('"One short \'let\'s date,\' then they showed up with next month\'s plans and my moving date sorted." For them, love means managing life together more than talking about feelings.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('약속을 지키는 게<br><em>고백</em>입니다'),
        P('좋아한다는 말은 아껴도 정한 시간엔 반드시 나타납니다. 말보다 지켜진 일정이 마음을 증명한다고 믿습니다.'),
        P('그래서 이들의 연애엔 빈말이 거의 없습니다.', 'sub'),
        EN('Keeping promises is their confession. They save the words "I like you," but always show up on time. Kept plans prove feelings, so their relationships have very few empty words.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '문제가 보이면 먼저 해결함'), ('·', '약속 시간과 순서를 중시'), ('·', '관계의 방향을 분명히 하고 싶음'), ('·', '애매한 태도를 가장 답답해함')]),
        EN('What it looks like: they fix problems before being asked, value punctuality and order, want a clear direction for the relationship, and find vague attitudes the most frustrating.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('단호해 보여도<br><em>지키는</em> 중이에요'),
        P('결정이 빠른 건 상대를 무시해서가 아닙니다. 둘이 헤매지 않도록 먼저 길을 정리해두려는 겁니다.'),
        P('이들의 "내가 할게"는 사실 "너 고생하지 마"입니다.', 'sub'),
        EN('Firm, but protecting. Quick decisions aren\'t dismissive; they clear the road so you two don\'t get lost. Their "I\'ll handle it" really means "Don\'t wear yourself out."')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('간섭이 아니라<br><em>걱정</em>의 다른 말'),
        STEPS([('겉', '"왜 이렇게 참견해?"'), ('속', '"너한테 일 생길까 봐"')]),
        P('챙기는 방식이 지시처럼 들릴 때가 있습니다. 하지만 그 말투 뒤엔 대부분 상대의 안전과 편안함이 있습니다.'),
        EN('Not meddling, worrying. Outside: "Why do you interfere so much?" Inside: "I\'m afraid something will happen to you." Their care can sound like orders, but it\'s usually about your safety.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('강해 보이는 사람의<br><em>약한 고리</em>'),
        P('늘 단단해 보이지만 "내 노력이 보이긴 할까"에 가장 쉽게 흔들립니다. 지친 날엔 서운함이 한꺼번에 터지기도 합니다.'),
        P('가장 실용적인 팁: 결과보다 들인 수고를 짚어 말하기.', 'sub'),
        EN('The twist: the strong one has a soft spot. They\'re shaken by "Does anyone see my effort?" and on tired days hurt spills out at once. Tip: name the effort they put in, not just the result.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"준비하느라 고생했지"'), ('○', '원하는 걸 돌려 말하지 않기'), ('○', '약속 변경은 미리 알리기'), ('○', '가끔은 계획을 내가 짜오기')]),
        EN('What works: "You must have worked hard to prepare this." Say what you want plainly. Tell them early when plans change. Sometimes bring a plan of your own.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('책임감이<br><em>통제</em>가 될 때'),
        li([('✕', '상대 일정까지 대신 정하기', '돕는 것과 정하는 건 다릅니다'), ('✕', '"내 말이 맞잖아"로 끝내기', '맞는 말도 마음을 닫게 합니다'), ('✕', '감정 얘기를 비효율로 넘기기', '해결보다 공감이 먼저일 때도 있습니다')]),
        EN('When responsibility turns into control: deciding your partner\'s schedule for them, ending talks with "I\'m right, aren\'t I?", and brushing off feelings as inefficient.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '계획 → 통제 vs 배려'), ('2', '잔소리 → 간섭 vs 걱정'), ('3', '해결 → 무심 vs 애정')]),
        '    <div class="rule"></div>',
        P('지켜진 약속이<br>이들의 고백.', 'big'),
        P('내 곁의 ESTJ가 챙겨준 가장 현실적인 선물은? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 말이 딱딱할 때 다시 보기', 'ESFJ의 연애, 모두의 온도를 맞추는 사람'),
        EN('Check: is the plan control or care? Is the nagging interference or worry? Is fixing things cold or loving? A kept promise is their confession.')])),
], caption='''ESTJ의 연애, 애착유형으로는 회피형처럼 오해받기도 하지만 먼저 보이는 건 "책임"입니다. 달콤한 말 대신 해결된 문제를 내미는 사람이니까요.

이들은 좋아한다는 말은 아껴도 정한 시간엔 반드시 나타납니다.
잔소리처럼 들리는 말 뒤에는 대부분 상대가 다치지 않았으면 하는 걱정이 있습니다.
단단해 보여도 "내 노력이 보이긴 할까"에 가장 약합니다. 결과보다 들인 수고를 짚어주는 한마디가 통합니다.
단, MBTI는 성향일 뿐입니다. 챙김이 상대의 선택까지 대신하는 순간 통제가 됩니다.
다음 편은 "ESFJ의 연애, 모두의 온도를 맞추는 사람"입니다.
내 곁의 ESTJ가 챙겨준 가장 현실적인 선물을 댓글이나 DM으로 들려주세요.

ESTJs show love through responsibility: kept plans, solved problems, steady presence. Their nagging is often worry. Notice the effort behind what they do, and watch that care doesn't become control.

관계를 이해하고 나를 지키기 위한 글입니다.

#ESTJ #MBTI연애 #애착유형 #회피형 #연애심리''')

# ---------------- 40호 ----------------
EPS['40'] = dict(title='ESFJ의 연애, 모두의 온도를 맞추는 사람', next='ENFJ의 연애, 상대의 가능성을 먼저 보는 사람', slides=[
    slide(1, 'sil', 'ESFJ', '\n'.join([
        H1('ESFJ는<br><em>온도</em>를<br>맞춘다'),
        P('방 안의 공기가 식으면<br>가장 먼저 알아채는 사람', 'sub'),
        EN('ESFJs adjust the temperature. When the air in a room cools down, they\'re the first to notice.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('모두에게 다정한데<br>나만 <em>특별</em>할까요?'),
        P('친구 생일도 챙기고<br>회사 막내도 챙겨요.<br>그 다정함 속에<br>나는 어디쯤일까요.', 'quote'),
        P('이들의 다정함은 넓지만, 사랑하는 사람에겐 깊이가 다릅니다.', 'sub'),
        EN('"They remember friends\' birthdays and look after the new hire. Where am I in all that kindness?" Their warmth is wide, but for the one they love it runs much deeper.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('분위기를 살피는 게<br><em>애정 표현</em>'),
        P('상대의 기분이 조금만 가라앉아도 바로 눈치챕니다. 밥은 먹었는지, 오늘 힘들진 않았는지 먼저 묻는 게 이들의 사랑입니다.'),
        P('둘 사이가 편안해야 자기 마음도 편해집니다.', 'sub'),
        EN('Reading the mood is how they show love. They notice the slightest dip in your mood and ask if you\'ve eaten or had a hard day. They only relax when things between you two are calm.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '기념일과 작은 날을 잘 챙김'), ('·', '갈등이 생기면 먼저 풀려고 함'), ('·', '주변 사람과의 관계도 중시'), ('·', '고마움을 말로 듣고 싶어함')]),
        EN('What it looks like: they remember anniversaries and small days, try to resolve conflict first, care about your relationships with people around you, and want to hear thanks out loud.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('웃고 있어도<br><em>계산서</em>는 쌓여요'),
        P('챙겨준 만큼 돌려받길 바라는 마음을 부끄러워해서 말하지 않습니다. 그래서 서운함이 조용히 쌓입니다.'),
        P('대답이 짧아지기 시작하면 한 번 더 물어봐야 할 때입니다.', 'sub'),
        EN('Smiling, but the bill keeps growing. They\'re embarrassed to want care back, so hurt piles up quietly. When their answers get shorter, it\'s time to ask once more.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('오지랖이 아니라<br><em>연결</em>되고 싶은 것'),
        STEPS([('겉', '"왜 다 신경 써?"'), ('속', '"다 같이 편했으면"')]),
        P('주변까지 챙기는 건 관계를 하나의 울타리로 느끼기 때문입니다. 그 울타리 안에 당신이 가장 가까이 있습니다.'),
        EN('Not nosy, wanting connection. Outside: "Why do you care about everyone?" Inside: "I want us all to be comfortable." They see relationships as one circle, and you\'re at its center.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('가장 다정한 사람이<br><em>가장 차가워질</em> 때'),
        P('오래 참다가 한계에 닿으면, 평소와 다른 날카로운 논리로 지난 일을 하나씩 따지기 시작합니다. 그건 갑자기 변한 게 아닙니다.'),
        P('가장 실용적인 팁: "너는 뭐가 좋아?"를 먼저 물어주기.', 'sub'),
        EN('The twist: the warmest person can turn coldest. After holding it in too long, they start listing past wrongs with sharp logic. Tip: be the one who asks, "What would you like?"')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"챙겨줘서 고마워" 바로 말하기'), ('○', '그들의 친구와도 잘 지내기'), ('○', '기분 변화를 숨기지 않기'), ('○', '받은 만큼 작게라도 돌려주기')]),
        EN('What works: say "Thanks for looking after me" right away, get along with their friends, don\'t hide mood changes, and return their care, even in small ways.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('배려가<br><em>자기 지움</em>이 될 때'),
        li([('✕', '내 일정을 늘 뒤로 미루기', '나를 비운 배려는 오래 못 갑니다'), ('✕', '싫은 걸 좋다고 말하기', '거짓 "좋아"는 결국 계산서가 됩니다'), ('✕', '상대 기분에 내 하루를 맡기기', '분위기는 함께 책임지는 것입니다')]),
        EN('When caring erases yourself: always postponing your own plans, saying yes to what you dislike, and letting your partner\'s mood decide your whole day. The mood is a shared responsibility.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '다정함 → 모두에게 vs 나에게'), ('2', '"괜찮아" → 진짜 vs 참는 중'), ('3', '서운함 → 갑자기 vs 쌓인 것')]),
        '    <div class="rule"></div>',
        P('챙겨주는 사람도<br>챙김이 필요하다.', 'big'),
        P('내 곁의 ESFJ가 챙겨준 가장 사소한 기억은? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → "괜찮아"가 들릴 때 다시 보기', 'ENFJ의 연애, 상대의 가능성을 먼저 보는 사람'),
        EN('Check: is their kindness for everyone or for you? Is "It\'s fine" real or held in? Is the hurt sudden or built up? People who care for others need care too.')])),
], caption='''ESFJ의 연애, 애착유형으로는 불안형처럼 보일 때도 있지만 그 바탕엔 "온도를 맞추려는 마음"이 있습니다. 둘 사이 공기가 식으면 가장 먼저 알아채는 사람이니까요.

이들은 밥은 먹었는지, 오늘 힘들진 않았는지 먼저 묻는 것으로 사랑을 표현합니다.
다만 챙긴 만큼 돌려받고 싶은 마음은 말하지 못해 서운함이 조용히 쌓입니다.
오래 참은 날엔 평소와 다른 날카로운 말이 나오기도 합니다. "너는 뭐가 좋아?"를 먼저 물어주는 사람이 되어주세요.
단, MBTI는 성향일 뿐입니다. 나를 지운 배려는 오래 버티지 못합니다.
다음 편은 "ENFJ의 연애, 상대의 가능성을 먼저 보는 사람"입니다.
내 곁의 ESFJ가 챙겨준 가장 사소한 기억을 댓글이나 DM으로 들려주세요.

ESFJs love by keeping the emotional temperature warm. They rarely ask for care back, so hurt piles up quietly. Ask what they want, thank them out loud, and remember that caregivers need care too.

관계를 이해하고 나를 지키기 위한 글입니다.

#ESFJ #MBTI연애 #애착유형 #불안형 #연애심리''')

# ---------------- 41호 ----------------
EPS['41'] = dict(title='ENFJ의 연애, 상대의 가능성을 먼저 보는 사람', next='ENTJ의 연애, 함께 갈 방향을 그리는 사람', slides=[
    slide(1, 'sil', 'ENFJ', '\n'.join([
        H1('ENFJ는<br><em>가능성</em>을<br>먼저<br>본다'),
        P('지금의 당신보다<br>되어갈 당신을 믿는 사람', 'sub'),
        EN('ENFJs see your potential first. They believe in who you\'re becoming more than who you are today.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('나도 몰랐던 내 장점을<br><em>그 사람</em>이 알아요'),
        P('"넌 사람 말을<br>끝까지 들어주잖아."<br>그 말 듣고 처음으로<br>내가 괜찮아 보였어요.', 'quote'),
        P('이들은 상대가 스스로를 좋아하게 될 때 사랑을 느낍니다.', 'sub'),
        EN('"\'You always listen to people until the end.\' After hearing that, I liked myself for the first time." They feel love when they help you see yourself kindly.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('응원이<br><em>사랑의 언어</em>'),
        P('상대가 무엇을 꿈꾸는지, 어디서 막혀 있는지에 깊이 관심을 둡니다. 같이 성장하는 관계일 때 가장 살아 있다고 느낍니다.'),
        P('그래서 이들과 만나면 이상하게 하고 싶은 게 늘어납니다.', 'sub'),
        EN('Encouragement is their love language. They care deeply about your dreams and where you\'re stuck, and feel most alive when growing together. Around them, you want to do more.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '상대 감정 변화를 빠르게 읽음'), ('·', '관계의 의미와 미래를 중시'), ('·', '갈등보다 대화로 풀고 싶어함'), ('·', '도움 주는 역할에 익숙함')]),
        EN('What it looks like: they read emotional shifts quickly, care about the meaning and future of the relationship, prefer talking things through, and are used to being the helper.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('다 들어주지만<br><em>자기 얘기</em>는 늦어요'),
        P('상대의 감정은 바로 알아채면서 정작 자기 피로는 한참 뒤에야 깨닫습니다. 힘들다는 말이 늘 마지막 순서입니다.'),
        P('"나는 괜찮아, 너는?"이 습관처럼 나옵니다.', 'sub'),
        EN('They listen to everything, but share their own story late. They notice your feelings instantly yet realize their own exhaustion much later. "I\'m fine, what about you?" is a habit.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('바꾸려는 게 아니라<br><em>믿고 있는</em> 것'),
        STEPS([('겉', '"나를 고치려 해"'), ('속', '"넌 더 잘될 사람"')]),
        P('조언이 많아지는 건 상대를 부족하게 봐서가 아닙니다. 보이는 가능성이 아까워서 입이 먼저 움직이는 겁니다.'),
        EN('Not trying to change you, believing in you. Outside: "They want to fix me." Inside: "You\'re going to do great." The advice comes because they can\'t ignore the potential they see.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('모두를 돌보는 사람이<br><em>가장 먼저</em> 꺼져요'),
        P('남의 감정을 오래 품다 보면 어느 날 갑자기 연락이 줄고 혼자 숨어버립니다. 마음이 떠난 게 아니라 잔고가 0이 된 겁니다.'),
        P('가장 실용적인 팁: "이번엔 네 얘기 차례야" 먼저 건네기.', 'sub'),
        EN('The twist: the one who looks after everyone burns out first. They may suddenly go quiet and hide. Love hasn\'t faded; their reserves hit zero. Tip: offer first, "Your turn to talk this time."')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '"너는 요즘 어때?" 되묻기'), ('○', '조언엔 고마움 먼저 전하기'), ('○', '내 꿈과 계획을 나눠주기'), ('○', '혼자 있고 싶은 날을 존중')]),
        EN('What works: ask back, "How are you lately?", thank them before responding to advice, share your own dreams and plans, and respect the days they want to be alone.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('응원이<br><em>짐</em>이 될 때'),
        li([('✕', '상대 속도를 내 기준으로 재촉', '성장의 시간표는 각자 다릅니다'), ('✕', '구해줘야 할 사람만 만나기', '연인은 구조 대상이 아닙니다'), ('✕', '내 힘듦은 끝까지 숨기기', '숨긴 피로는 갑작스러운 거리로 옵니다')]),
        EN('When support becomes a burden: pushing your partner to grow at your pace, only falling for people who need rescuing, and hiding your own struggles until they turn into sudden distance.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '조언 → 간섭 vs 믿음'), ('2', '잠수 → 변심 vs 바닥남'), ('3', '"괜찮아" → 진짜 vs 습관')]),
        '    <div class="rule"></div>',
        P('남을 비추는 사람도<br>빛이 필요하다.', 'big'),
        P('내 곁의 ENFJ가 해준 가장 힘이 된 말은? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 연락이 줄었을 때 다시 보기', 'ENTJ의 연애, 함께 갈 방향을 그리는 사람'),
        EN('Check: is the advice meddling or belief? Is going quiet a change of heart or running on empty? Is "I\'m fine" true or a habit? Those who light others up need light too.')])),
], caption='''ENFJ의 연애, 애착유형을 떠나 가장 먼저 보이는 건 "가능성을 믿는 눈"입니다. 지금의 당신보다 되어갈 당신을 먼저 보는 사람이니까요.

이들은 상대가 스스로를 좋아하게 될 때 사랑을 느낍니다.
조언이 많아지는 건 부족해 보여서가 아니라 보이는 가능성이 아까워서입니다.
다만 남의 감정을 오래 품다가 갑자기 연락이 줄어들기도 합니다. 그건 변심이 아니라 마음의 잔고가 바닥난 때가 많습니다. "이번엔 네 얘기 차례야"가 가장 큰 선물입니다.
단, MBTI는 성향일 뿐입니다. 상대를 구해야 할 사람으로만 보면 관계가 무거워집니다.
다음 편은 "ENTJ의 연애, 함께 갈 방향을 그리는 사람"입니다.
내 곁의 ENFJ가 해준 가장 힘이 된 말을 댓글이나 DM으로 들려주세요.

ENFJs love by believing in who you can become. Their advice comes from faith, not judgment. They often burn out quietly, so be the one who listens to them for a change.

관계를 이해하고 나를 지키기 위한 글입니다.

#ENFJ #MBTI연애 #애착유형 #안정형 #연애심리''')

# ---------------- 42호 ----------------
EPS['42'] = dict(title='ENTJ의 연애, 함께 갈 방향을 그리는 사람', next='ISTJ가 안정형일 때 보이는 신호', slides=[
    slide(1, 'sil', 'ENTJ', '\n'.join([
        H1('ENTJ는<br><em>방향</em>을<br>그린다'),
        P('오늘의 설렘보다<br>내년의 우리를 먼저 묻는 사람', 'sub'),
        EN('ENTJs draw a direction. Before today\'s butterflies, they ask where the two of you will be next year.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('세 번째 데이트에<br><em>5년 뒤</em>를 물었어요'),
        P('"넌 5년 뒤에<br>어디서 뭐 하고 싶어?"<br>면접인 줄 알았는데<br>눈빛은 진지했어요.', 'quote'),
        P('이들에게 미래를 묻는 건 그 미래에 당신을 넣어보는 일입니다.', 'sub'),
        EN('"On our third date: \'Where do you want to be in five years?\' It felt like an interview, but their eyes were serious." Asking about your future means picturing you in theirs.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('사랑을<br><em>설계</em>로 표현해요'),
        P('마음이 생기면 둘이 함께 갈 길부터 구상합니다. 막연한 설렘보다 구체적인 그림이 있어야 안심합니다.'),
        P('그래서 이들의 "우리"에는 늘 다음 단계가 붙어 있습니다.', 'sub'),
        EN('They express love through design. Once they care, they start mapping the road ahead together. A concrete picture reassures them more than vague butterflies. Their "us" always has a next step.')])),
    slide(4, 'spot', '특징', '\n'.join([
        H2('연애할 때<br>보이는 <em>모습</em>'),
        li([('·', '결정이 빠르고 행동이 분명함'), ('·', '상대의 성장을 진심으로 응원'), ('·', '감정보다 해결책을 먼저 제시'), ('·', '무능력보다 무성의를 못 참음')]),
        EN('What it looks like: fast decisions and clear action, sincere support for your growth, solutions before feelings, and less patience for half-heartedness than for mistakes.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('바빠 보여도<br><em>자리</em>는 비워둬요'),
        P('일정이 빽빽해도 사랑하는 사람의 자리는 계획 안에 먼저 넣어둡니다. 시간을 쪼개 만나는 게 이들의 진심입니다.'),
        P('"이번 주 이 시간은 너야"가 이들식 고백입니다.', 'sub'),
        EN('Busy, but your spot is saved. Even on a packed schedule, the person they love goes into the plan first. "This time this week is yours" is their way of confessing.')])),
    slide(6, 'lines', '오해', '\n'.join([
        H2('차가운 게 아니라<br><em>빨리 돕고</em> 싶은 것'),
        STEPS([('겉', '"공감은 없고 답만"'), ('속', '"네가 덜 힘들었으면"')]),
        P('힘든 얘기에 해결책부터 내미는 건 감정을 가볍게 봐서가 아닙니다. 상대의 고통을 최대한 빨리 끝내주고 싶은 겁니다.'),
        EN('Not cold, eager to help. Outside: "No empathy, just answers." Inside: "I want you to hurt less." Jumping to solutions isn\'t dismissing feelings; they want your pain over fast.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('가장 당당한 사람이<br><em>고백</em> 앞에선 서툴러요'),
        P('회의에선 거침없지만 "사랑해" 앞에선 말이 엉킵니다. 깊은 감정은 가장 덜 써본 근육이라 표현이 늦고 어색합니다.'),
        P('가장 실용적인 팁: "해결 말고 들어줘"라고 미리 알려주기.', 'sub'),
        EN('The twist: the most confident person fumbles with "I love you." Deep feelings are their least-used muscle. Tip: tell them up front, "Don\'t fix it, just listen." They\'ll follow.')])),
    slide(8, 'glass', '통하는 말', '\n'.join([
        H2('곁에서<br><em>통하는</em> 말'),
        li([('○', '원하는 걸 구체적으로 말하기'), ('○', '내 목표도 함께 공유하기'), ('○', '"그 결정 믿어" 한마디'), ('○', '의견이 다르면 근거로 말하기')]),
        EN('What works: say exactly what you want, share your own goals, a simple "I trust that decision," and when you disagree, bring reasons.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('설계가<br><em>관리</em>가 될 때'),
        li([('✕', '연애를 성과표처럼 평가하기', '사람은 달성할 목표가 아닙니다'), ('✕', '상대 속도를 답답해하기', '빠른 것과 옳은 것은 다릅니다'), ('✕', '감정은 나중으로 미루기', '미룬 감정은 이자가 붙어 돌아옵니다')]),
        EN('When planning becomes managing: grading the relationship like a performance review, being impatient with your partner\'s pace, and postponing feelings until they return with interest.')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '미래 질문 → 압박 vs 진심'), ('2', '해결책 → 무심 vs 다급함'), ('3', '바쁨 → 뒷순위 vs 비워둔 자리')]),
        '    <div class="rule"></div>',
        P('계획 속에<br>당신이 있다면 진심.', 'big'),
        P('내 곁의 ENTJ가 했던 가장 진지한 질문은? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 공감이 아쉬울 때 다시 보기', 'ISTJ가 안정형일 때 보이는 신호'),
        EN('Check: is the future question pressure or sincerity? Are solutions cold or urgent care? Does busy mean low priority or a saved spot? If you\'re in their plan, it\'s real.')])),
], caption='''ENTJ의 연애, 애착유형으로는 회피형처럼 오해받기 쉽지만 그 바탕엔 "함께 갈 방향"을 그리는 마음이 있습니다. 오늘의 설렘보다 내년의 우리를 먼저 묻는 사람이니까요.

이들은 마음이 생기면 둘이 갈 길부터 구상합니다.
힘든 얘기에 해결책부터 내미는 건 감정을 무시해서가 아니라 고통을 빨리 끝내주고 싶어서입니다.
가장 당당한 사람이지만 "사랑해" 앞에선 서툽니다. "해결 말고 들어줘"라고 미리 알려주면 의외로 잘 따라옵니다.
단, MBTI는 성향일 뿐입니다. 연애를 성과표처럼 평가하기 시작하면 관계가 숨 막힙니다.
다음 편은 "ISTJ가 안정형일 때 보이는 신호"입니다.
내 곁의 ENTJ가 했던 가장 진지한 질문을 댓글이나 DM으로 들려주세요.

ENTJs love by mapping a shared future. Quick solutions are their way of caring, and deep feelings are the muscle they use least. Tell them when you need listening, not fixing.

관계를 이해하고 나를 지키기 위한 글입니다.

#ENTJ #MBTI연애 #애착유형 #회피형 #연애심리''')

# ---------------- 43호 ----------------
EPS['43'] = dict(title='ISTJ가 안정형일 때 보이는 신호', next='ISFJ가 안정형일 때 보이는 신호', slides=[
    slide(1, 'sil', 'ISTJ', '\n'.join([
        H1('안정된<br>ISTJ는<br><em>이렇게</em><br>다르다'),
        P('같은 성실함인데<br>곁에 있으면 숨이 편해지는 사람', 'sub'),
        EN('A secure ISTJ is different. The same diligence, but being near them makes it easier to breathe.')])),
    slide(2, 'cold', '어느 DM', '\n'.join([
        H2('약속이 깨졌는데<br><em>화</em> 대신 대안이 왔어요'),
        P('비 와서 여행 취소.<br>전 연인은 종일 굳었는데<br>이 사람은 웃으며<br>"집에서 하자"래요.', 'quote'),
        P('같은 ISTJ라도 애착이 안정되면 계획이 틀어진 날이 달라집니다.', 'sub'),
        EN('"Rain canceled our trip. My ex would\'ve stayed stiff all day; this one said, \'Let\'s do it at home.\'" A secure ISTJ handles a broken plan very differently.')])),
    slide(3, 'lines', '핵심', '\n'.join([
        H2('꾸준함에<br><em>유연함</em>이 붙어요'),
        P('지키는 힘은 그대로인데, 틀어졌을 때 무너지지 않습니다. 계획은 도구일 뿐 관계 자체가 아니라는 걸 알고 있습니다.'),
        P('규칙보다 사람을 먼저 보는 여유가 생깁니다.', 'sub'),
        EN('Steadiness gains flexibility. They still keep their word, but don\'t fall apart when plans fail. They know a plan is a tool, not the relationship itself.')])),
    slide(4, 'spot', '신호', '\n'.join([
        H2('안정형 ISTJ의<br><em>다섯 가지</em> 신호'),
        li([('1', '못 지킬 약속은 먼저 말함'), ('2', '서운함을 짧게라도 말로 꺼냄'), ('3', '혼자 있을 땐 돌아올 때를 알림'), ('4', '지난 연애를 지금에 겹치지 않음'), ('5', '낯선 제안도 한 번은 해봄')]),
        EN('Five signs of a secure ISTJ: they warn you before breaking a promise, voice hurt briefly in words, say when they\'ll be back after alone time, don\'t project past exes, and try new ideas once.')])),
    slide(5, 'glass', '속마음', '\n'.join([
        H2('감정을 숨기는 대신<br><em>짧게</em> 말해요'),
        P('긴 고백은 여전히 어렵습니다. 대신 "오늘 좀 서운했어" 한 줄을 미루지 않습니다. 그 한 줄이 쌓여 신뢰가 됩니다.'),
        P('말수는 적어도 마음의 문은 잠겨 있지 않습니다.', 'sub'),
        EN('Instead of hiding feelings, they say them briefly. Long confessions are still hard, but "I was a bit hurt today" doesn\'t get postponed. Those short lines add up to trust.')])),
    slide(6, 'lines', '비교', '\n'.join([
        H2('흔들릴 때와<br><em>안정될</em> 때'),
        STEPS([('불안정', '침묵, 최악을 상상'), ('안정', '"생각 좀 하고 올게"')]),
        P('불안정할 땐 작은 변화에도 "이러다 우리 끝나는 거 아냐?"로 번집니다. 안정되면 걱정을 말로 꺼내고 확인합니다.'),
        EN('Shaken vs. secure. Insecure: silence and imagining the worst. Secure: "Let me think and come back." Instead of spiraling over small changes, they voice the worry and check.')])),
    slide(7, 'hands', '반전', '\n'.join([
        H2('진짜 신호는<br><em>계획이 무너진</em> 날'),
        P('평온한 날엔 안정형과 불안정형이 똑같아 보입니다. 차이는 일정이 틀어지고 예상이 빗나간 날 처음 나오는 한마디에서 드러납니다.'),
        P('가장 실용적인 팁: 틀어진 날 "그럼 뭐 할까?"가 나오는지 보기.', 'sub'),
        EN('The twist: the real sign shows on the day plans collapse. On calm days, secure and insecure look the same. Tip: watch whether their first words are "So what should we do instead?"')])),
    slide(8, 'glass', '키우는 법', '\n'.join([
        H2('안정을<br><em>키워주는</em> 말'),
        li([('○', '변경은 이유와 함께 미리'), ('○', '"말해줘서 고마워" 바로 반응'), ('○', '익숙한 루틴은 존중해주기'), ('○', '새로운 건 작게 하나씩 제안')]),
        EN('What helps security grow: share changes early with a reason, respond with "Thanks for telling me," respect their familiar routines, and suggest new things one small step at a time.')])),
    slide(9, 'spot', '주의', '\n'.join([
        H2('안정형으로<br><em>착각</em>하기 쉬운 것'),
        li([('✕', '무표정 = 평온함', '참고 있는 것일 수도 있습니다'), ('✕', '싸움이 없음 = 건강함', '말을 안 꺼낸 것일 수도 있습니다'), ('✕', '규칙적 연락 = 깊은 친밀감', '습관과 마음은 따로 볼 것')]),
        EN('Easy to mistake for secure: a blank face (may be holding it in), no fights (may be not speaking up), and regular texts (habit and closeness aren\'t the same thing).')])),
    slide(10, 'cold', '3초 진단', '\n'.join([
        li([('1', '약속 → 집착 vs 신뢰'), ('2', '서운함 → 침묵 vs 한 줄'), ('3', '변수 → 굳음 vs 대안')]),
        '    <div class="rule"></div>',
        P('틀어진 날의 한마디가<br>안정을 말해준다.', 'big'),
        P('나 또는 내 곁의 ISTJ, 다섯 신호 중 몇 개인가요? 댓글로 알려주세요.', 'sub'),
        CTA('저장 → 계획이 틀어진 날 다시 보기', 'ISFJ가 안정형일 때 보이는 신호'),
        EN('Check: are promises rigid or trusting? Is hurt kept silent or said in one line? Do surprises freeze them or bring a plan B? The first words on a bad day reveal security.')])),
], caption='''ISTJ가 안정형일 때 보이는 신호, 애착유형이 안정되면 같은 성실함에 "유연함"이 붙습니다. 곁에 있으면 숨이 편해지는 사람이 되는 거죠.

이들은 지키는 힘은 그대로인데 계획이 틀어져도 무너지지 않습니다.
긴 고백은 여전히 어렵지만 "오늘 좀 서운했어" 한 줄을 미루지 않습니다.
진짜 신호는 평온한 날이 아니라 일정이 틀어진 날 나옵니다. 그날 첫마디가 "그럼 뭐 할까?"라면 안정에 가깝습니다.
단, MBTI와 애착유형은 진단이 아니라 방향입니다. 무표정과 싸움 없음이 곧 안정은 아닙니다.
다음 편은 "ISFJ가 안정형일 때 보이는 신호"입니다.
나 또는 내 곁의 ISTJ가 다섯 신호 중 몇 개인지 댓글이나 DM으로 알려주세요.

A secure ISTJ keeps their steadiness but adds flexibility. They voice hurt in a short line and offer a plan B when things fall apart. Watch the first words on the day plans collapse.

관계를 이해하고 나를 지키기 위한 글입니다.

#ISTJ #MBTI연애 #애착유형 #안정형 #연애심리''')

for n, ep in EPS.items():
    open(f'{here}/body_{n}.html', 'w').write(''.join(ep['slides']))
    open(f'{here}/caption_{n}.txt', 'w').write(ep['caption'].strip() + '\n')
    print(n, ep['title'])
import json
json.dump({n: {'title': e['title'], 'next': e['next']} for n, e in EPS.items()}, open(f'{here}/batch_39_43.json', 'w'), ensure_ascii=False)
