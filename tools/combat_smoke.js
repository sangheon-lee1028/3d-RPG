// 지역별 전투 검사 (브라우저 콘솔 또는 javascript_tool에서 실행)
// 준비: index.html 사본을 로컬 서버로 열고, 저장된 캐릭터(Lv.150 이상 권장)로 게임에 들어가요.
//   지역마다 입장 상태가 서로 섞이니 "지역 하나당 페이지를 새로 열어" 실행하세요.
// 사용: window.__combatRealm = 'tomb';  그리고 이 파일을 실행. (tomb yha jot alf duat cth carc mine nif mus past)
// 하는 일: 그 지역에 들어가서, 살아 있는 몬스터를 하나씩 찾아가 게임의 실제 피해 함수로 쓰러뜨려요.
// 결과: window.__combatSmoke = {realm, monsters, killed, notKilled:[...], stuck:[...], badNumbers:[...], errors:[...]}
(async () => {
  const V = window.__v, key = window.__combatRealm, P = V.P, sleep = ms => new Promise(r => setTimeout(r, ms));
  const errs = [], oe = console.error, ow = console.warn;
  console.error = (...a) => { errs.push('error: ' + a.map(String).join(' ').slice(0, 200)); };
  console.warn = (...a) => { errs.push('warn: ' + a.map(String).join(' ').slice(0, 200)); };
  const onErr = e => errs.push('uncaught: ' + e.message); window.addEventListener('error', onErr);
  const ENTER = {tomb:() => V.enterTomb(), yha:() => V.enterYha(), jot:() => V.enterJot(), alf:() => V.enterAlf(), duat:() => V.enterDuat(), cth:() => V.enterCthulhu(), carc:() => V.enterCarcosa(), mine:() => V.enterMine(), past:() => V.enterPast(), nif:() => V.goField('nif'), mus:() => V.goField('mus'), oly:() => V.enterOlympus()};
  const O = V.REALMS[key]; if(!O || !ENTER[key]) return {error:'알 수 없는 지역: ' + key};
  if(!P.job){ V.pickJob('sword'); await sleep(1500); }
  P.hp = 1e12; ENTER[key](); await sleep(15000);
  const blocked = (x, z, r) => V.boxes.some(b => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) || V.circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r + r);
  const inRealm = m => { const z = m.zone || m.home; return z && !m.dungeon && Math.hypot(z.x - O.x, z.z - O.z) < 260; };
  const list = V.monsters.filter(m => inRealm(m) && m.alive && !m.dormant);
  const res = {realm:key, monsters:list.length, killed:0, notKilled:[], stuck:[], badNumbers:[]};
  const seen = {};
  for(const m of list){
    seen[m.type] = (seen[m.type] || 0) + 1; if(seen[m.type] > 6) continue;   // 종류별로 여섯 마리까지만 (시간 절약)
    const p = m.g.position;
    if(![p.x, p.y, p.z, m.hp].every(Number.isFinite)) res.badNumbers.push(m.type + ' 좌표/체력이 숫자가 아님');
    if(blocked(p.x, p.z, 0.3)) res.stuck.push(`${m.type}@${p.x|0},${p.z|0}`);
    P.hp = 1e12; P.x = p.x - 2.5; P.z = p.z - 2.5; m.aggro = true;
    for(let i=0;i<60 && m.alive;i++){ V.damageMonster(m, 400, 0, 1); await sleep(60); P.hp = 1e12; }
    if(m.alive) res.notKilled.push(`${m.type}(체력 ${Math.round(m.hp)}/${m.maxHp})`); else res.killed++;
  }
  if(![P.x, P.z].every(Number.isFinite)) res.badNumbers.push('플레이어 좌표가 숫자가 아님');
  await sleep(1500);
  window.removeEventListener('error', onErr); console.error = oe; console.warn = ow;
  res.errors = errs; window.__combatSmoke = res; return res;
})();
