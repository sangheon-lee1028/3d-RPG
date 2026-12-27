// 지역 막힘 검사: 브라우저 콘솔(또는 javascript_exec)에 붙여 넣어요.
// 준비: nemo-world.html 의 `window.__v = {` 바로 뒤에 `boxes, circles, monsters, talkers, TOMB, YHA, JOT, ALF, DUAT, CTH, OSI, PAST, ` 를 끼워 넣은 사본을 열어요.
// 결과: 말 걸 수 있는 NPC 주변이 얼마나 막혔는지, 몬스터 사냥터가 얼마나 막혔는지, 입구에서 걸어서 닿을 수 있는지를 알려 줘요.
// 꾸미기 전 버전과 같이 돌려서 "새로 생긴 막힘"만 비교하세요.
(() => {
  const V = window.__v, R = {Tomb:V.TOMB, Yha:V.YHA, Jot:V.JOT, Alf:V.ALF, Duat:V.DUAT, Cth:V.CTH, Osi:V.OSI, Past:V.PAST};
  const realm = (x, z) => { for(const [k, o] of Object.entries(R)) if(Math.hypot(x - o.x, z - o.z) < 260) return k; return null; };
  const blocked = (x, z, r) => V.boxes.some(b => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) || V.circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r + r);
  const talk = [], mon = {};
  for(const t of V.talkers){ const p = t.pos; if(!p) continue; const k = realm(p.x, p.z); if(!k) continue;
    const rr = Math.min(t.range || 3, 5)*0.8; let free = 0; for(let i=0;i<16;i++){ const a = i/16*Math.PI*2; if(!blocked(p.x + Math.cos(a)*rr, p.z + Math.sin(a)*rr, 0.6)) free++; }
    if(free < 12) talk.push(k + ' ' + t.name + ' ' + free + '/16'); }
  for(const m of V.monsters){ const z = m.zone || m.home; if(!z) continue; const k = realm(z.x, z.z); if(!k) continue; const r = z.r || 0; let b = 0;
    for(let i=0;i<40;i++){ const a = Math.random()*Math.PI*2, d = Math.sqrt(Math.random())*r; if(blocked(z.x + Math.cos(a)*d, z.z + Math.sin(a)*d, m.radius || 1)) b++; }
    const key = k + ':' + m.type; (mon[key] = mon[key] || []).push(b/40); }
  const monOut = Object.entries(mon).map(([k, v]) => k + ' ' + Math.round(v.reduce((a, c) => a + c, 0)/v.length*100) + '%').sort();
  const S = {Tomb:[V.TOMB, 0, 40], Yha:[V.YHA, 0, 42], Past:[V.PAST, 4, 44], Osi:[V.OSI, 0, 62], Duat:[V.DUAT, 0, 0], Alf:[V.ALF, 0, 0], Jot:[V.JOT, 0, 0], Cth:[V.CTH, 0, 0]}, reach = {};
  for(const [k, [o, dx, dz]] of Object.entries(S)){
    const H = 120, N = H*2 + 1, idx = (x, z) => Math.round(x - (o.x - H))*N + Math.round(z - (o.z - H)), seen = new Uint8Array(N*N); let sx = o.x + dx, sz = o.z + dz;
    if(blocked(sx, sz, 0.5)){ let f = false; for(let d=1; d<10 && !f; d++) for(let a=0;a<16 && !f;a++){ const x = sx + Math.cos(a/16*6.283)*d, z = sz + Math.sin(a/16*6.283)*d; if(!blocked(x, z, 0.5)){ sx = x; sz = z; f = true; } } }
    const q = [[sx, sz]]; seen[idx(sx, sz)] = 1;
    while(q.length){ const [x, z] = q.pop(); for(const [ax, az] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + ax, nz = z + az; if(Math.abs(nx - o.x) > H || Math.abs(nz - o.z) > H) continue; const i = idx(nx, nz); if(seen[i]) continue; seen[i] = 1; if(!blocked(nx, nz, 0.5)) q.push([nx, nz]); } }
    const near = p => { for(let d=0; d<=6; d++) for(let a=0;a<16;a++){ const x = p.x + Math.cos(a/16*6.283)*d, z = p.z + Math.sin(a/16*6.283)*d; if(Math.abs(x - o.x) <= H && Math.abs(z - o.z) <= H && seen[idx(x, z)] && !blocked(x, z, 0.5)) return true; } return false; };
    const miss = []; for(const t of V.talkers) if(t.pos && Math.hypot(t.pos.x - o.x, t.pos.z - o.z) < 120 && !near(t.pos)) miss.push('NPC ' + t.name);
    for(const m of V.monsters){ const z = m.zone || m.home; if(z && Math.hypot(z.x - o.x, z.z - o.z) < 120 && !near(z)) miss.push('몬스터 ' + m.type); }
    reach[k] = [...new Set(miss)];
  }
  return JSON.stringify({막힌NPC:talk, 사냥터막힘:monOut, 닿지못함:reach}, null, 1);
})()
