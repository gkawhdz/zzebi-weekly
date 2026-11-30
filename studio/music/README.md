# ★★ 2026-12-01부터: 배경음 = Claude가 직접 합성한 '이달의 곡' (사장님 지시)
- "이제 그냥 너가 만든 음악으로 쓰자. 음악은 한 달에 한 번 바꾸는 식으로, 옷 스타일 분위기에 맞게"
- 곡 파일: studio/music/monthly/<YYYY-MM>.mp3 (3분, tools/real/make_bgm.py 로 직접 합성 → 저작권·Content ID 걱정 없음)
- 달별 분위기: studio/music/monthly/plan.json (mood·bpm·이유). 12월=cozy 96bpm(니트·타탄·코트 포근함)
- 도구는 그대로: `python3 tools/song_bgm.py <영상.mp4> <출력.mp4> --tag "..."` → 자동으로 이달의 곡을 씀. 그 달 곡이 없으면 plan.json 대로 자동 생성(생성되면 커밋·푸시).
- 새 달이 되기 전(매달 말) 다음 달 옷 분위기를 보고 plan.json 에 한 줄 추가하고, 첫 영상 때 사장님께 "이달의 곡" 미리듣기를 보여드림.
- song1~3(사장님 AI 노래)·인스타 오디오 라이브러리·외부 음원은 쓰지 않음. song3 은 영구 금지.

# ⛔ song3.mp3 사용 금지 (2026-12-01): 유튜브 Content ID에 "Sweet Kiss - AtlasAudio"(We Are Era Music AB)로 잡혀 11/29 쇼츠가 전 세계 차단됨. 1→2→1 순번만. 유튜브용은 가능하면 tools/real/make_bgm.py(직접 합성)를 쓸 것.

# ★ 배경음 = 사장님 노래 3곡 돌려쓰기 (2026-11-21 사장님 지시: "이거 3개 돌아가면서 써줘")
- 사장님이 AI로 직접 만든 저작권 없는 노래 3곡: song1.mp3 · song2.mp3 · song3.mp3
- 모든 영상(트렌드 릴스·셀럽 스냅 해부·스토리 영상·틱톡·유튜브·안전장치·긴급대응)의 배경음은 이제 make_bgm.py / chill_bgm.py 대신 이 3곡을 씁니다.
- 도구: `python3 tools/song_bgm.py <소리 없는(또는 있는) 최종 영상.mp4> <출력.mp4> --tag "<YYYY-MM-DD 슬롯 팀>"`
  · 순번: rotation.json 의 next 곡 → 1→2→3→1 (모든 팀 공용 순번). 쓰고 나면 rotation.json 을 꼭 커밋·푸시(git pull --rebase 후).
  · 곡에서 영상 길이만큼 가장 꽉 찬 구간 자동 선택, 페이드 인·아웃, -14 LUFS. 영상의 원래 소리는 노래로 교체.
  · 엔딩(tools/follow_end.py)을 먼저 붙인 뒤 마지막에 이 도구로 소리를 입히세요(엔딩까지 이어지고 끝에서 줄어듦).
  · 틱톡·유튜브 묶음(네이티브) 영상도 최종 mp4 에 이 도구를 한 번 더 써서 소리를 교체.
- 인스타 오디오 라이브러리 곡(audioConfiguration)·외부 음원은 쓰지 않습니다.
