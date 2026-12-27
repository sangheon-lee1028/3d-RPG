# 점검 도구

- `check_syntax.py`: 게임 스크립트의 문법 오류를 잡아요. 수정 뒤 올리기 전에 돌려요.

화면 점검(콘솔 경고, 그리기 횟수)은 브라우저 개발자 도구에서 아래처럼 해요.

1. 게임을 열고 개발자 도구(F12)의 콘솔에서 경고·오류가 없는지 봐요.
2. 아스가르드 광장처럼 무거운 곳에서 그리기 횟수(`renderer.info.render.calls`)가 이전보다 크게 늘지 않았는지 비교해요.

## 직업 스킬 전체 실행 검사 (`skill_smoke.js`)

8개 직업 × 분기 2개 × 스킬 3개 = 48개를 전부 한 번씩 실행해서
예외가 나는지, 콘솔 오류·경고가 뜨는지, 이펙트가 시간이 지나면 줄어드는지(누수) 봐요.

1. `index.html`에서 `window.__v = {` 줄에 `JOBS, P, effects, pickJob`이 export된 사본을 만들어 로컬 서버로 열어요
   (`python -m http.server 8770` 후 `http://localhost:8770/사본.html`). 지금 `index.html`에는 이미 export돼 있어서 복사만 하면 돼요.
2. "모험 시작!"을 누른 뒤 브라우저 콘솔에서
   `eval(await (await fetch('/tools/skill_smoke.js')).text())`
3. 약 1분 뒤 `window.__skillSmoke`를 열어요. `thrown`·`errors`가 비어 있고 `effectsDrain`이 점점 줄면 통과예요.

주의: 직업 고르기 창이 떠 있으면 게임이 멈춰요(스크립트가 알아서 직업을 골라 줘요). 느린 환경(약 13fps)에서도 돌아가요.
