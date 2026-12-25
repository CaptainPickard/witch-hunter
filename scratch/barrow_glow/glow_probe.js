// BARROW-A installed mode (default or --installed). Text only; never execute game code.
'use strict';
const read = file => require('fs').readFileSync(require('path').join(__dirname,file),'utf8');
const text = read('../../prototype/js/CONFIG.js');
const parse = s => JSON.parse(s.replace(/(\w+)\s*:/g,'"$1":').replace(/'/g,'"').replace(/0x[\da-f]+/gi,x=>Number(x)).replace(/,\s*}/g,'}'));
const rows = s => Array.from(s.matchAll(/\{ asset: [^}]+}/g),m=>parse(m[0]));
const block = text.match(/\/\/ -- CC-C15 SW RELOCATION[\s\S]*?(?=\/\/ CC-C13b stone-ruin)/)[0];
const post = rows(block);
const first = text.slice(0,text.indexOf(block)+block.indexOf('{ asset:')).split('\n').length;
const corridor = rows(text.split('\n').filter(l=>l.includes('CC-C17 den-corridor')).join('\n')).filter(r=>['-144.7,-180.8','-176.5,-233','-148.7,-206.6','-149.8,-233.5'].includes(`${r.x},${r.z}`));
const door = text.match(/^  regionD: \{[\s\S]*?^    door: \{([\s\S]*?)^    },/m)[1];
const hook = parse(door.match(/interactAt: (\{[^}]+})/)[1]);
const k = parse(text.match(/\/\/ CC-C8: the rot mother's outcrop face[^\n]*\n\s*(\{[^}]+})/)[1]);
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), f=n=>n.toFixed(4);
function check(i,ok,msg){console.log(`${i} ${ok?'PASS':'FAIL'} ${msg}`);if(!ok)process.exitCode=1;}
// Banked PRE/POST coordinates, plus untouched fields recorded from the shipped rows.
const table=read('../barrow_glow_orderA_report.md').split('## Probe output')[0].split('\n').filter(l=>/^\| \d+ /.test(l)).map(l=>l.split('|').map(s=>s.trim()));
const coords=(line,col)=>{const [x,z,rotY]=line[col].split(',').map(Number);return {asset:line[1].split(' ')[1],x,z,rotY};};
const pre=table.map(t=>coords(t,2));
const scales=[5.27,5.27,2.95,2.95,3.37,5.2,1.6,1.4,1.8,2.1,1.4,2.4,1.6,1.5,1.1,1.6,1.1,1.1,1.1,1.1];
const expected=table.map((t,i)=>({ ...coords(t,3),scale:scales[i],cullM:120,
 ...(i<5?{sy:[19.48,19.26,16.88,16.69,16.88][i],sz:2,y:-0.4,wall:[6,6,3,3,4][i]}:{}),
 ...(i===6?{y:7,noCollide:true}:{}),...(i>=16?{tint:0x6f7a4a}:{}) }));
const matches=post.filter((r,i)=>require('util').isDeepStrictEqual(r,expected[i])).length;
check(1,post.length===20 && expected.length===20 && matches===20 && hook.x===-163.4 && hook.z===-202.6,`${matches}/${post.length} installed rows match banked POST and original keys; hook ${hook.x},${hook.z}`);
// gen_den_sw.py:50-55: equal 10 m facade runs, local X = (cos yaw,-sin yaw).
function gap(rs){
 const [a,b]=rs, nx=Math.sin(a.rotY),nz=Math.cos(a.rotY);
 const sign=Math.sign((b.x-a.x)*nz-(b.z-a.z)*nx);
 const edge=(r,s)=>({x:r.x+s*5*nz,z:r.z-s*5*nx});
 const l=edge(a,sign),r=edge(b,-sign),mid={x:(l.x+r.x)/2,z:(l.z+r.z)/2};
 const proj=p=>(p.x-hook.x)*nz-(p.z-hook.z)*nx;
 return {nx,nz,mid,inside:proj(l)*proj(r)<0,offset:d(mid,hook),clear:Math.min(d(l,hook),d(r,hook))};
}
const a=gap(pre),b=gap(post), show=g=>`(${f(g.mid.x)},${f(g.mid.z)}) offset ${f(g.offset)} m`;
const delta=Math.abs(a.offset-b.offset);
check(2,delta<0.01,`${show(a)} -> ${show(b)}, delta ${f(delta)} m`);
check(3,a.inside && b.inside && b.clear>=1.2 && Math.abs(a.clear-b.clear)<1e-6,`inside ${a.inside}/${b.inside}, nearest endpoint ${f(a.clear)} -> ${f(b.clear)} m`);
const dot=a.nx*b.nx+a.nz*b.nz;
check(4,Math.abs(dot+1)<1e-9,`normal (${f(a.nx)},${f(a.nz)}) -> (${f(b.nx)},${f(b.nz)}), dot ${f(dot)}`);
const norm=post.map(r=>((r.x-k.x)/k.rx)**2+((r.z-k.z)/k.rz)**2);
const count=norm.filter(v=>v<1).length;
check(5,k.regionId==='forest_of_the_old_king' && k.x===-156.2 && k.z===-207.3 && k.rx===16 && k.rz===15 && count===20 && post.length===20,`ellipse ${count}/${post.length}, worst ${Math.max(...norm).toFixed(6)} < 1`);
function nearest(rs){return rs.flatMap((r,i)=>corridor.map(c=>({dist:d(c,r),pair:`${r.asset} L${(rs===pre?1159:first)+i} to ${c.asset}`}))).sort((a,b)=>a.dist-b.dist)[0];}
const p=nearest(pre),q=nearest(post);
check(6,new Set(corridor.map(c=>c.x)).size===4 && q.dist>=3,`${f(p.dist)} m (${p.pair}) -> ${f(q.dist)} m (${q.pair}), ${corridor.length} props`);
const glow=door.match(/barrowGlow:\s*(\{[^}]+})/),obj=glow && parse(glow[1].replace(/\/\/[^\n]*/g,''));
const keys='radiusM fadeInM sparkCount sparkScale yBase ySpread xzSpread riseSec twinkleHz twinkleAmp opacityPeak goldHex veilCount veilScale veilOpacity'.split(' ');
const defaults=[15,6,10,0.34,1.2,2.2,2,4.5,2.2,0.6,0.85,0xf0c060,2,1.6,0.18];
const valid=keys.filter((key,i)=>obj && obj[key]===defaults[i]).length;
const html=read('../../prototype/index.html').split('\n');
const script=html.indexOf('<script src="js/barrow-glow.js"></script>');
const scripts=html.filter(l=>l.includes('js/barrow-glow.js')).length;
check(7,valid===keys.length && Object.values(obj).every(v=>Number.isFinite(v)&&v>0) && scripts===1 && html[script-1]==='<script src="js/hazards.js"></script>',`${valid}/${keys.length} A2 defaults, ${scripts} script immediately after hazards L${script+1}`);
const game=read('../../prototype/js/game.js').split('\n'),rm=read('../../prototype/js/region-manager.js').split('\n');
const sites=[[game,'init(game)','init',2],[game,'update(dt, game.player.pos, game.regionManager.logic.activeId)','tick',1],[rm,'onRegionBuilt(regionId, group)','onRegionBuilt',1],[rm,'onRegionDisposed(regionId)','onRegionDisposed',1]];
const lines=sites.map(([src,call,hazard,back])=>src.findIndex((l,i)=>l.trim()===`if (window.WH_BARROWGLOW) window.WH_BARROWGLOW.${call};` && src[i-back].includes(`WH_HAZARDS.${hazard}(`))+1);
check(8,lines.every(Boolean),`game.js init/update L${lines[0]}/${lines[1]}, region-manager.js build/dispose L${lines[2]}/${lines[3]}`);
