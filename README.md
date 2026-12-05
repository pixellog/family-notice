# 알림장 가족 페이지

학교종이 알림장을 읽어 와서, 암호화한 뒤 GitHub Pages에 올립니다.

- `docs/` : GitHub Pages로 공개되는 폴더 (index.html + 암호화된 data.enc.json만 있음)
- `notices.json` : 원문 기록 (로컬에만, git에 올라가지 않음)
- `./set-password.sh` : 비밀번호 설정/변경 (macOS 키체인에 저장)
- `./update.sh` : scraped.json 병합 → 암호화 → push. 비밀번호를 바꾼 뒤에는 `./update.sh --force`

## 알림장 추출 (학교종이 알림장 페이지에서 실행할 JS)
https://www.schoolbell-e.com/ko/main/group/390252/boards/classnews

```js
JSON.stringify([...document.querySelectorAll('app-letter-item-long')].map(it=>({date:(it.querySelector('.card-title app-translation-viewer')||{}).innerText?.trim(),body:it.querySelector('.fr-view')?.innerText.trim()})))
```

## 주간학습안내 (시간표)
학교안내문 게시판(boards/schoolnews)에 매주 금요일 「주간학습안내_…_N주_…」가 올라옵니다.
첨부 문서는 이미지(`…/converted/document_001.jpg`, `document_002.jpg`)로 변환돼 있고,
예약 작업이 이미지를 읽어 `weekly/<연도>-<학기>-<주>.json`으로 옮겨 적습니다(형식은 `weekly/2026-2-18.json` 참고, git에는 안 올라감).
- 1쪽: 과목별 학습 내용(lessons), 가정통신(notes)
- 2쪽: 반별 시간표 → **우리 반** 표만 timetable에 기록. periods[교시][요일], 빈 칸은 null, 색칠된 칸은 highlights [교시idx, 요일idx]

이미지 URL 추출 JS (게시물을 연 상태에서):
```js
JSON.stringify([...new Set([...document.querySelectorAll('[style*=background-image]')].map(e=>(e.style.backgroundImage.match(/url\("(.+?)"\)/)||[])[1]).filter(u=>/converted\/document_\d+\.jpg/.test(u||'')))])
```
