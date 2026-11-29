import json, chess
bins={int(k):v for k,v in json.load(open('bins.json')).items()}
def target(L):
    pts=[(1,600),(50,850),(120,1300),(200,1800),(299,2350),(300,2450)]
    for (a,ra),(b,rb) in zip(pts,pts[1:]):
        if a<=L<=b: return ra+(rb-ra)*(L-a)/max(1,b-a)
used=set(); levels=[]
def ok(p):
    b=chess.Board(p['fen'])
    for u in p['moves'].split():
        m=chess.Move.from_uci(u)
        if m not in b.legal_moves: return False
        b.push(m)
    return True
for L in range(1,301):
    t=target(L)+(80 if L%10==0 and L<300 else 0)
    best=None
    for d in range(0,40):
        for k in (int(t//10)+d, int(t//10)-d):
            for p in bins.get(k,[]):
                if p['id'] in used or not ok(p): continue
                n=len(p['moves'].split())
                if L<=30 and n>2: continue          # 1수 메이트/1수 위주
                if L<=60 and n>4: continue
                score=(p['pop'], min(p['plays'],50000))
                if L<=30 and 'mateIn1' in p['themes']: score=(200,)+score
                if best is None or score>best[0]: best=(score,p)
            if best: break
        if best: break
    p=best[1]; used.add(p['id'])
    levels.append({'lv':L,'id':p['id'],'fen':p['fen'],'moves':p['moves'],'rating':p['rating'],'themes':[x for x in p['themes'] if x in ('mateIn1','mateIn2','mateIn3','fork','pin','skewer','sacrifice','discoveredAttack','backRankMate','hangingPiece','promotion','endgame','middlegame','opening')]})
daily=[]
for k in range(100,161):
    for p in bins.get(k,[]):
        if p['id'] in used or not ok(p): continue
        daily.append({'id':p['id'],'fen':p['fen'],'moves':p['moves'],'rating':p['rating']}); used.add(p['id'])
import random; random.seed(3); random.shuffle(daily); daily=daily[:400]
json.dump({'levels':levels,'daily':daily},open('puzzles.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(levels),len(daily))
for L in (1,2,10,30,50,100,150,200,250,299,300): x=levels[L-1]; print(L,x['rating'],len(x['moves'].split()),x['themes'])
