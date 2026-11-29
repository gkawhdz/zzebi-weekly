import zstandard, io, csv, json, random, math
random.seed(7)
f=open('/tmp/kp/lichess_db_puzzle-light.csv.zst','rb')
r=io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f),encoding='utf-8')
rd=csv.DictReader(r)
bins={}  # rating//10 -> list
n=0
for row in rd:
    n+=1
    try:
        rt=int(row['Rating']); dev=int(row['RatingDeviation']); pop=int(row['Popularity']); plays=int(row['NbPlays'])
    except: continue
    if dev>85 or pop<88 or plays<800: continue
    mv=row['Moves'].split()
    if len(mv)>8: continue
    th=row['Themes'].split()
    b=rt//10
    L=bins.setdefault(b,[])
    if len(L)<60:
        L.append({'id':row['PuzzleId'],'fen':row['FEN'],'moves':row['Moves'],'rating':rt,'pop':pop,'plays':plays,'themes':th})
    else:
        # reservoir-ish: replace lower popularity
        m=min(range(len(L)),key=lambda i:(L[i]['pop'],L[i]['plays']))
        if (pop,plays)>(L[m]['pop'],L[m]['plays']): L[m]={'id':row['PuzzleId'],'fen':row['FEN'],'moves':row['Moves'],'rating':rt,'pop':pop,'plays':plays,'themes':th}
print('rows',n)
json.dump({str(k):v for k,v in bins.items()},open('bins.json','w'))
ks=sorted(bins); print(ks[0]*10, ks[-1]*10, sum(len(v) for v in bins.values()))
print([(k*10,len(bins[k])) for k in ks[:15]])
