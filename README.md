# 알림장 가족 페이지

// 학교종이 2학년 5반 알림장을 읽어 와서, 가족 비밀번호로 암호화한 뒤 GitHub Pages에 올립니다.

- `docs/` : GitHub Pages로 공개되는 폴더 (index.html + 암호화된 data.enc.json만 있음)
- `notices.json` : 원문 기록 (로컬에만, git에 올라가지 않음)
- `./set-password.sh` : 가족 비밀번호 설정/변경 (macOS 키체인에 저장)
- `./update.sh` : scraped.json 병합 → 암호화 → push. 비밀번호를 바꾼 뒤에는 `./update.sh --force`

## 알림장 추출 (학교종이 알림장 페이지에서 실행할 JS)
https://www.schoolbell-e.com/ko/main/group/390252/boards/classnews

```js
JSON.stringify([...document.querySelectorAll('app-letter-item-long')].map(it=>({date:(it.querySelector('.card-title app-translation-viewer')||{}).innerText?.trim(),body:it.querySelector('.fr-view')?.innerText.trim()})))
```
