// 직업 스킬 전체 실행 검사 (브라우저 콘솔 또는 javascript_tool에서 실행)
// 준비: `window.__v = {... JOBS, P, effects ...}` 가 export된 사본을 열고, 캐릭터로 게임에 들어간 뒤 실행해요.
// 결과: window.__skillSmoke = {total, thrown:[...], errors:[...], effectsBefore, effectsAfter}
(async () => {
  const V = window.__v, errs = [], thrown = [];
  const oe = console.error, ow = console.warn;
  console.error = (...a) => { errs.push('error: ' + a.map(String).join(' ').slice(0, 200)); };
  console.warn  = (...a) => { errs.push('warn: '  + a.map(String).join(' ').slice(0, 200)); };
  const onErr = e => errs.push('uncaught: ' + e.message);
  window.addEventListener('error', onErr);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const P = V.P;
  // 직업 고르기 창이 열려 있으면 게임이 멈춰 이펙트가 돌지 않아요 → 먼저 직업을 골라 게임을 움직여요
  if (!P.job) { V.pickJob('sword'); await sleep(1500); }
  const save = {job: P.job, branch: P.branch, tier: P.tier};
  const effLen = () => V.effects && V.effects.length;
  const before = effLen();
  let total = 0;
  for (const [jk, job] of Object.entries(V.JOBS)) {
    for (const [bk, br] of Object.entries(job.branches)) {
      P.job = jk; P.branch = bk; P.tier = 3;
      for (let i = 0; i < br.skills.length; i++) {
        total++;
        try { br.skills[i].run(br.color); }
        catch (e) { thrown.push(`${jk}/${bk}/${i} ${br.skills[i].name}: ${e.message}`); }
        await sleep(450);
      }
    }
  }
  await sleep(4000);  // 남은 이펙트가 끝나길 기다려요
  Object.assign(P, save);
  window.removeEventListener('error', onErr);
  console.error = oe; console.warn = ow;
  const drain = [effLen()];
  for (let k = 0; k < 3; k++) { await sleep(5000); drain.push(effLen()); }  // 이펙트가 줄어드는지(누수 여부)
  window.__skillSmoke = {total, thrown, errors: errs, effectsBefore: before, effectsDrain: drain};
  return window.__skillSmoke;
})();
