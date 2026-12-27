// 던전·오시리스 수호자·성문 방어·전령 임무 검사 (브라우저 콘솔 또는 javascript_tool에서 실행)
// 준비: combat_smoke.js와 같아요(export된 사본, Lv.150 이상 캐릭터). 시나리오마다 페이지를 새로 열어요.
// 사용: window.__arena = 'osi1'..'osi5' | 'dungeon' | 'siege' | 'relay';  그리고 이 파일을 실행.
// 결과: window.__arenaSmoke = {scenario, ok, seconds, phase, left:[], errors:[]}
(async () => {
  const V = window.__v, P = V.P, DG = V.DG, sc = window.__arena, sleep = ms => new Promise(r => setTimeout(r, ms));
  const errs = [], oe = console.error, ow = console.warn;
  console.error = (...a) => { errs.push('error: ' + a.map(String).join(' ').slice(0, 200)); };
  console.warn = (...a) => { errs.push('warn: ' + a.map(String).join(' ').slice(0, 200)); };
  const onErr = e => errs.push('uncaught: ' + e.message); window.addEventListener('error', onErr);
  if(!P.job){ V.pickJob('sword'); await sleep(1500); }
  P.hp = 1e12; const t0 = Date.now(); const res = {scenario:sc, ok:false, left:[]};
  const killAll = list => { for(const m of list) if(m.alive && !m.dormant){ P.hp = 1e12; V.damageMonster(m, 500, 0, 1); } };
  const until = async (cond, sec) => { while(Date.now() - t0 < sec*1000){ if(cond()) return true; await sleep(150); } return false; };
  if(sc.startsWith('osi')){
    V.startOsi(+sc.slice(3)); await sleep(2500);
    res.ok = await until(() => { killAll(V.monsters.filter(m => m.dungeon)); if(DG.boss) killAll([DG.boss]); return DG.phase === 'clear'; }, 120);
    res.phase = DG.phase; res.left = V.monsters.filter(m => m.dungeon && m.alive).map(m => m.type);
  } else if(sc === 'dungeon'){
    V.enterDungeon(); await sleep(2000);
    res.ok = await until(() => { killAll(V.monsters.filter(m => m.dungeon)); if(DG.boss) killAll([DG.boss]); return DG.phase === 'clear'; }, 150);
    res.phase = DG.phase; res.left = V.monsters.filter(m => m.dungeon && m.alive).map(m => m.type);
  } else if(sc === 'siege'){
    V.enterPast(); await sleep(15000); P.hp = 1e12; V.startSiege();
    res.ok = await until(() => { killAll(V.siegeMons); return !V.SG.on; }, 150);
    res.phase = 'gateHp ' + Math.round(V.SG.hp); res.left = V.siegeMons.filter(m => m.alive).map(m => m.sk);
  } else if(sc === 'relay'){
    V.enterPast(); await sleep(15000); P.hp = 1e12; V.startRelay();
    for(const p of V.RELAY_POSTS){ P.x = V.REALMS.past.x + p.x; P.z = V.REALMS.past.z + p.z; await sleep(1200); }
    P.x = V.PIA.x; P.z = V.PIA.z; // 세 망루를 다 돈 뒤 전령 피아에게 돌아가야 끝나요
    res.ok = await until(() => !V.RL.on, 20); res.phase = 'got ' + V.RL.got.join(',');
  }
  res.seconds = Math.round((Date.now() - t0)/1000);
  window.removeEventListener('error', onErr); console.error = oe; console.warn = ow;
  res.errors = errs; window.__arenaSmoke = res; return res;
})();
