/* Regelmotor voor het Thranduil-deck. Zelfde code in de game en in de levelcontrole. */
const Motor=(()=>{
const D={}; // kaartdefinities
const W=(n,k,pt,o={})=>D[n]={n,k,ty:'W',elf:1,p:+pt.split('/')[0],t:+pt.split('/')[1],...o};
const Z=(n,k,ty,o={})=>D[n]={n,k,ty,...o};
const L=(n,pr,o={})=>D[n]={n,k:'',ty:'L',pr,...o};
const TH='Thranduil, the Elvenking',LIEGE='Thranduil, Sindarin Liege // Silvan Rally',TRY='Trystan, Callous Cultivator // Trystan, Penitent Culler';
W(TH,'2BGU','5/6',{leg:1});W('Elvish Mystic','G','1/1',{pr:'G'});W('Arbor Elf','G','1/1');W('Urborg Elf','1G','1/1',{pr:'BGU'});W('Devoted Druid','1G','0/2',{pr:'G'});
W('Priest of Titania','1G','1/1');W('Elvish Archdruid','1GG','2/2',{lord:1});W('Wirewood Channeler','3G','2/2');W('Deathbloom Ritualist','3BG','3/5');W('Incubation Druid','1G','0/2');
W('Immaculate Magistrate','3G','2/2');W('Timberwatch Elf','2G','1/2');W('Greenhilt Trainee','3G','2/3');W('Imperious Perfect','2G','2/2',{lord:1});W('Elvish Warmaster','1G','2/2');W('Galadhrim Brigade','2G','2/2',{lord:1});
W('Iron-Shield Elf','1B','3/1');W('Lathril, Blade of the Elves','2BG','2/3',{leg:1,menace:1});W('Jarad, Golgari Lich Lord','BBGG','2/2',{leg:1});W('Shadowheart, Dark Justiciar','3B','3/4',{leg:1});
W('Abomination of Llanowar','1BG','0/0',{leg:1,menace:1,vig:1});W(LIEGE,'2HH','2/3',{leg:1,lord:1});W('Arwen, Weaver of Hope','1GG','2/1',{leg:1});W('Legolas Greenleaf','2G','2/2',{leg:1});
W('Wood Elves','2G','1/1');W('Simulacrum Shaper','1GG','2/2');W('Reclamation Sage','2G','2/1');W('Zameck Guildmage','GU','2/2');W('Tyvar, the Pummeler','1GG','3/3',{leg:1});W(TRY,'2G','3/4',{leg:1});
Z('Tyvar, Jubilant Brawler','1BG','P',{ly:3});Z('Lightning Greaves','2','A');Z('Sol Ring','1','A',{pr:'C',pn:2});Z('Arcane Signet','2','A',{pr:'BGU'});Z('Chronicle of Victory','6','A');
Z('Buried Alive','2B','S');Z("Jarad's Orders",'2BG','S');Z("Dina's Guidance",'1BG','I');Z('Exsanguinate','XBB','S');Z('Frantic Search','2U','I');Z('Thirst for Identity','2U','I');Z('Return of the Wildspeaker','4G','I');
Z('Haunting Voyage','4BB','S');Z('Harmonized Crescendo','4UU','I',{conv:1});Z('Celestial Reunion','XG','S');Z('Midnight Tilling','1G','I');Z('Heroic Intervention','1G','I',{re:1});Z('Swan Song','U','I',{re:1});
L('Forest','G',{f:1,bas:1});L('Swamp','B',{bas:1});L('Island','U',{bas:1});L('Overgrown Tomb','BG',{f:1});L('Tangled Islet','GU',{f:1,tap:1});L('Command Tower','BGU');L('Woodland Cemetery','BG');L('Mirkwood','BG',{tap:1});L("Elvenking's Halls",'GU',{tap:1});L('Hinterland Harbor','GU');L('Rejuvenating Springs','GU');
const mv=n=>{const k=D[n].k;let s=0;for(const c of k)s+=/\d/.test(c)?+c:c==='X'?0:1;return s};
const kl=k=>[...k].filter(c=>/[WUBRGH]/.test(c)).map(c=>c==='H'?'GU':c),gen=k=>[...k].filter(c=>/\d/.test(c)).reduce((a,c)=>a+ +c,0);
const isW=n=>D[n]?.ty==='W',elf=c=>c.k===1||!!D[c.n]?.elf;
const wz=c=>c.k===1||isW(c.n);
const elfen=S=>{let n=0;for(const c of S.v)if(elf(c))n++;return n};
const vind=(S,n)=>S.v.find(c=>c.n===n&&c.k!==1);
function pt(S,c){const d=D[c.n]||{};let a=c.k===1?1:d.p,b=c.k===1?1:d.t;
 if(c.n==='Abomination of Llanowar')a=b=elfen(S)+S.g.filter(n=>D[n].elf).length;
 if(c.n==='Jarad, Golgari Lich Lord'){const g=S.g.filter(isW).length;a+=g;b+=g}
 if(elf(c))for(const x of S.v){if(x!==c&&x.i!==c.i&&x.k!==1&&D[x.n].lord){a++;b++}if(x.n==='Chronicle of Victory'){a+=2;b+=2}}
 return [a+(c.c||0)+(c.a||0),b+(c.c||0)+(c.b||0)]}
const haste=(S,c)=>S.gr===c.i||false;
const magTap=(S,c)=>!c.t&&(!wz(c)||!c.w||haste(S,c)||!!vind(S,'Tyvar, Jubilant Brawler'));
const landKl=S=>{const s=new Set();for(const c of S.v)if(D[c.n]?.ty==='L')for(const k of D[c.n].pr)s.add(k);return [...s]};

/* mana */
function bronnen(S,niet){const r=[];for(const c of S.v){if(c.i===niet||c.k===1)continue;const d=D[c.n];if(!d.pr||!magTap(S,c))continue;r.push({c,o:d.pr,n:d.pn||1,w:d.ty==='L'?0:d.ty==='A'?1:2})}return r}
function betaal(S,k,x,extra,niet,conv){const kleur=kl(k),g=gen(k)+x+extra,m={...S.m},br=bronnen(S,niet),tap=new Set();
 const orde=kleur.map(o=>({o,n:br.filter(b=>[...o].some(q=>b.o.includes(q))).length+[...o].reduce((a,q)=>a+(m[q]||0),0)})).sort((a,b)=>a.n-b.n);
 const over={};
 const ga=i=>{if(i===orde.length)return true;for(const q of orde[i].o){if((m[q]||0)>0){m[q]--;if(ga(i+1))return true;m[q]++}}
  const zien=new Set();for(const b of br.filter(b=>!tap.has(b.c.i)&&[...orde[i].o].some(q=>b.o.includes(q))).sort((a,b)=>a.w-b.w||a.o.length-b.o.length)){const s=b.o+b.w;if(zien.has(s))continue;zien.add(s);tap.add(b.c.i);if(ga(i+1))return true;tap.delete(b.c.i)}return false};
 if(!ga(0))return null;let r=g;
 const ct=[];if(conv&&r>0){for(const c of S.v.filter(c=>wz(c)&&!c.t&&!tap.has(c.i)&&!(D[c.n]?.pr&&!c.w)).sort((a,b)=>(b.w||0)-(a.w||0)||(b.k||0)-(a.k||0))){if(!r)break;ct.push(c.i);r--}}
 for(const q of Object.keys(m).sort((a,b)=>(a==='C'?-1:0)-(b==='C'?-1:0)||m[b]-m[a])){const n=Math.min(r,m[q]);m[q]-=n;r-=n}
 if(r>0)for(const b of br.filter(b=>!tap.has(b.c.i)&&!ct.includes(b.c.i)).sort((a,b)=>a.w-b.w||b.n-a.n||a.o.length-b.o.length)){if(r<=0)break;tap.add(b.c.i);const n=Math.min(r,b.n);r-=n;if(b.n>n)m[b.o[0]]=(m[b.o[0]]||0)+b.n-n}
 if(r>0)return null;for(const q in m)if(!m[q])delete m[q];return {m,tap:[...tap,...ct]}}
const pas=(S,b)=>{S.m=b.m;for(const c of S.v)if(b.tap.includes(c.i))c.t=1};
function beschikbaar(S,niet){let n=0;for(const q in S.m)n+=S.m[q];for(const b of bronnen(S,niet))n+=b.n;return n}
const erbij=(S,q,n)=>{if(n>0)S.m[q]=(S.m[q]||0)+n};

/* zones */
const eraf=(a,n)=>{const i=a.indexOf(n);if(i>=0)a.splice(i,1);return i>=0};
function kerkhof(S,n){if(n===TH&&S.cmd){S.cz.push(n);return}(S.rip?S.x:S.g).push(n)}
function weg(S,c,bew){S.v=S.v.filter(x=>x.i!==c.i);if(S.gr===c.i)S.gr=0;if(c.k)return;if(c.n==='Simulacrum Shaper'&&!bew)S.q.push(['trek',1]);kerkhof(S,c.n)}
const drain=(S,n,win)=>{for(const o of S.t)if(o.l>0){o.l-=n;if(win)S.l+=n}};
const trek=(S,n)=>{for(let i=0;i<n;i++){if(!S.d.length)break;S.h.push(S.d.shift())}};
function komt(S,n,o={}){const d=D[n]||{},c={i:S.id++,n};if(o.k)c.k=o.k;if(o.tap||(d.tap&&!o.los))c.t=1;c.w=1;if(d.ly)c.y=d.ly;S.v.push(c);
 const w=wz(c),e=elf(c),leg=!c.k&&d.leg;
 if(w){const ar=vind(S,'Arwen, Weaver of Hope');if(ar&&ar.i!==c.i)c.c=(c.c||0)+Math.max(0,pt(S,ar)[1]);if(S.f.zam)c.c=(c.c||0)+S.f.zam}
 if(leg&&w){const lg=vind(S,'Legolas Greenleaf');if(lg&&lg.i!==c.i)lg.c=(lg.c||0)+1;const th=vind(S,TH);if(e&&th&&th.i!==c.i)S.q.push(['trek',2],['wegleg',1])}
 if(e&&w&&!S.f.wm&&S.v.some(x=>x.n==='Elvish Warmaster'&&x.i!==c.i)){S.f.wm=1;S.q.push(['token',1])}
 if(d.ty==='L'&&vind(S,LIEGE))S.q.push(['token',1]);
 if(n==='Wood Elves')S.q.push(['land','f',0]);if(n==='Simulacrum Shaper')S.q.push(['land','bas',1]);if(n==='Reclamation Sage'&&S.rip)S.rip=0;if(n===TRY)S.q.push(['mill',3]);
 return c}
function dood(S){let r=1;while(r){r=0;for(const c of S.v)if(wz(c)&&pt(S,c)[1]<=0){weg(S,c);r=1;break}}}

/* keuzes: S.kz={v,o:[...],s,...}; opties zijn kaartnamen of kaart-id's */
function kies(S,s,v,o,ex={}){o=[...o];if(!o.length&&!ex.klaar)return;if(!o.length)return;S.kz={s,v,o,...ex}}
function stappen(S){let g=0;while(!S.kz&&S.q.length&&g++<500){const [a,x,y]=S.q.shift();
 if(a==='trek')trek(S,x);
 else if(a==='wegleg'){if(x>0&&S.h.length)kies(S,'wegleg',x>1?`Leg nog ${x} kaarten weg`:'Leg een kaart weg',new Set(S.h),{n:x})}
 else if(a==='dorst'){if(S.h.length)kies(S,'dorst','Leg een wezen weg, of twee andere kaarten',new Set(S.h),{n:x})}
 else if(a==='token')for(let i=0;i<x;i++)komt(S,'Elf',{k:1});
 else if(a==='land'){const o=[...new Set(S.d.filter(n=>D[n].ty==='L'&&D[n][x]))];if(o.length)kies(S,'land','Welk land zoek je?',o,{tap:y,klaar:1})}
 else if(a==='mill'){const w=S.d.splice(0,x);for(const n of w)(S.rip?S.x:S.g).push(n);if(y)S.q.unshift(['uitmill',w])}
 else if(a==='uitmill'){const o=[...new Set(x.filter(n=>S.g.includes(n)&&!/[SI]/.test(D[n].ty)))];if(o.length)kies(S,'terughand','Neem er één op je hand',o,{klaar:1})}
 else if(a==='zoek'){const o=[...new Set(S.d.filter(isW))];if(o.length&&x>0)kies(S,'zoek',y==='g'?`Zoek een wezen voor je kerkhof (nog ${x})`:'Zoek een wezen voor je hand',o,{naar:y,n:x,klaar:1})}
 else if(a==='dina'){const o=[...new Set(S.d.filter(isW))];if(o.length)kies(S,'dina','Welk wezen zoek je?',o)}
 else if(a==='terug'){const o=[...new Set(S.g.filter(n=>D[n].elf&&(y===undefined||mv(n)<=y)))];if(o.length&&x>0)kies(S,'terug','Welk wezen komt terug op tafel?',o,{n:x,mv:y,klaar:1})}
 else if(a==='reun'){const o=[...new Set(S.d.filter(n=>isW(n)&&mv(n)<=x))];if(o.length)kies(S,'reun','Welk wezen zoek je?',o,{op:y})}
 else if(a==='doel'){const o=S.v.filter(c=>wz(c)&&S.gr!==c.i&&(x!=='ct'||(c.c||0)>0)).map(c=>c.i);if(o.length)kies(S,'doel',{mag:'Op welk wezen leg je de counters?',pomp:'Welk wezen wordt groter?',untap:'Welk wezen untap je?',ct:'Van welk wezen haal je een counter?',gr:'Wie krijgt de Greaves?'}[x],o,{e:x,x:y})}
 else if(a==='offer'){const o=S.v.filter(c=>wz(c)&&c.i!==y).map(c=>c.i);if(o.length)kies(S,'offer','Welk wezen offer je?',o,{e:x})}
 else if(a==='modus')kies(S,'modus','Wat kies je?',['Trek kaarten gelijk aan je sterkste wezen','Al je wezens +3/+3']);
 dood(S)}
 if(!S.kz)dood(S)}
function gekozen(S,i){const k=S.kz,o=k.o[i];S.kz=null;
 if(o===undefined)return; // klaar
 if(k.s==='wegleg'){eraf(S.h,o);kerkhof(S,o);if(k.n>1)S.q.unshift(['wegleg',k.n-1])}
 else if(k.s==='dorst'){eraf(S.h,o);kerkhof(S,o);if(!isW(o)&&k.n>1)S.q.unshift(['wegleg',1])}
 else if(k.s==='land'){eraf(S.d,o);komt(S,o,{tap:k.tap,los:!k.tap&&!D[o].tap})}
 else if(k.s==='terughand'){eraf(S.g,o);S.h.push(o)}
 else if(k.s==='zoek'){eraf(S.d,o);if(k.naar==='g')kerkhof(S,o);else S.h.push(o);if(k.n>1)S.q.unshift(['zoek',k.n-1,k.naar])}
 else if(k.s==='dina'){eraf(S.d,o);S.kz={s:'dina2',v:`${o}: naar waar?`,o:['Naar je hand','Naar je kerkhof'],k:o}}
 else if(k.s==='dina2'){i?kerkhof(S,k.k):S.h.push(k.k)}
 else if(k.s==='terug'){eraf(S.g,o);komt(S,o);if(k.n>1)S.q.push(['terug',k.n-1,k.mv])}
 else if(k.s==='reun'){eraf(S.d,o);if(k.op&&D[o].elf)S.kz={s:'reun2',v:`${o}: naar waar?`,o:['Op tafel','Naar je hand'],k:o};else S.h.push(o)}
 else if(k.s==='reun2'){i?S.h.push(k.k):komt(S,k.k)}
 else if(k.s==='modus'){if(i===0)trek(S,Math.max(0,...S.v.filter(wz).map(c=>pt(S,c)[0])));else for(const c of S.v)if(wz(c)){c.a=(c.a||0)+3;c.b=(c.b||0)+3}}
 else if(k.s==='doel'){const c=S.v.find(c=>c.i===o);if(c){if(k.e==='mag')c.c=(c.c||0)+k.x;if(k.e==='pomp'){c.a=(c.a||0)+k.x;c.b=(c.b||0)+k.x}if(k.e==='untap')c.t=0;if(k.e==='ct'){c.c--;trek(S,1)}if(k.e==='gr')S.gr=c.i}}
 else if(k.s==='offer'){const c=S.v.find(c=>c.i===o),p=Math.max(0,pt(S,c)[0]);weg(S,c);if(k.e==='jarad')drain(S,p);else trek(S,p)}
 else if(k.s==='reactie'){const n=k.namen[i];if(n){pas(S,betaal(S,D[n].k,0,0));eraf(S.h,n);kerkhof(S,n)}gebeurt(S,k.g,n);nieuweBeurt(S)}}

/* vaardigheden: [label, {tap,kost,als,doe}] */
const KN={B:'zwart',G:'groen',U:'blauw',C:'kleurloos'};
const mana=(f,ks)=>(S,c)=>(ks||['B','G','U']).map(k=>[`Tap: ${f(S,c)} ${KN[k]}`,{tap:1,m:1,doe:(S,c)=>erbij(S,k,f(S,c)),nul:f(S,c)<=0}]);
const vast=ks=>mana(()=>1,ks);
const AB={
'Elvish Mystic':vast(['G']),'Urborg Elf':vast(['B','G','U']),
'Devoted Druid':(S,c)=>[...vast(['G'])(S,c),['Leg een -1/-1 counter: untap',{doe:(S,c)=>{c.c=(c.c||0)-1;c.t=0},nul:!c.t}]],
'Priest of Titania':mana(S=>elfen(S),['G']),'Elvish Archdruid':mana(S=>elfen(S),['G']),'Wirewood Channeler':mana(S=>elfen(S)),'Deathbloom Ritualist':mana(S=>S.g.filter(isW).length),
'Incubation Druid':(S,c)=>[...mana((S,c)=>(c.c||0)>0?3:1,landKl(S).filter(k=>k!=='C'))(S,c),['Adapt 3: drie +1/+1 counters',{kost:'3GG',ad:1,doe:(S,c)=>{c.c=(c.c||0)+3},nul:(c.c||0)>0}]],
'Arbor Elf':S=>[['Tap: untap een Forest',{tap:1,m:1,doe:S=>{const f=S.v.filter(x=>x.t&&D[x.n]?.f).sort((a,b)=>D[b.n].pr.length-D[a.n].pr.length)[0];if(f)f.t=0},nul:!S.v.some(x=>x.t&&D[x.n]?.f)}]],
'Immaculate Magistrate':S=>[[`Tap: ${elfen(S)} counters op een wezen`,{tap:1,doe:S=>S.q.push(['doel','mag',elfen(S)])}]],
'Timberwatch Elf':S=>[[`Tap: een wezen krijgt +${elfen(S)}/+${elfen(S)}`,{tap:1,doe:S=>S.q.push(['doel','pomp',elfen(S)])}]],
'Greenhilt Trainee':(S,c)=>[['Tap: een wezen krijgt +4/+4',{tap:1,nul:pt(S,c)[0]<4,doe:S=>S.q.push(['doel','pomp',4])}]],
'Imperious Perfect':()=>[['{G}, tap: maak een 1/1 elf',{tap:1,kost:'G',doe:S=>S.q.push(['token',1])}]],
'Iron-Shield Elf':S=>[['Leg een kaart weg, tap hem',{nul:!S.h.length,doe:(S,c)=>{c.t=1;S.q.push(['wegleg',1])}}]],
'Lathril, Blade of the Elves':(S,c)=>[['Tap, met tien elfen: iedereen verliest 10',{tap:1,nul:S.v.filter(x=>elf(x)&&wz(x)&&!x.t&&x.i!==c.i).length<10,doe:(S,c)=>{S.v.filter(x=>elf(x)&&!x.t&&x.i!==c.i).sort((a,b)=>(b.k||0)-(a.k||0)||(b.w||0)-(a.w||0)).slice(0,10).forEach(x=>x.t=1);drain(S,10);S.l+=10}}]],
'Jarad, Golgari Lich Lord':(S,c)=>[['{1}{B}{G}, offer een ander wezen: iedereen verliest zijn kracht',{kost:'1BG',nul:!S.v.some(x=>wz(x)&&x.i!==c.i),doe:(S,c)=>S.q.push(['offer','jarad',c.i])}]],
'Shadowheart, Dark Justiciar':(S,c)=>[['{1}{B}, tap, offer een ander wezen: trek zijn kracht',{tap:1,kost:'1B',nul:!S.v.some(x=>wz(x)&&x.i!==c.i),doe:(S,c)=>S.q.push(['offer','trek',c.i])}]],
'Tyvar, the Pummeler':()=>[['{3}{G}{G}: al je wezens +X/+X',{kost:'3GG',doe:S=>{const w=S.v.filter(wz),m=Math.max(0,...w.map(x=>pt(S,x)[0]));for(const x of w){x.a=(x.a||0)+m;x.b=(x.b||0)+m}}}]],
'Elvish Warmaster':()=>[['{5}{G}{G}: je elfen +2/+2',{kost:'5GG',doe:S=>{for(const x of S.v)if(wz(x)&&elf(x)){x.a=(x.a||0)+2;x.b=(x.b||0)+2}}}]],
'Zameck Guildmage':S=>[['{G}{U}: wezens komen deze beurt met een extra counter',{kost:'GU',doe:S=>{S.f.zam=(S.f.zam||0)+1}}],['{G}{U}, haal een +1/+1 counter weg: trek een kaart',{kost:'GU',nul:!S.v.some(x=>(x.c||0)>0),doe:S=>S.q.push(['doel','ct',1])}]]
};
AB['Tyvar, Jubilant Brawler']=(S,c)=>c.u?[]:[['+1: untap een wezen',{doe:(S,c)=>{c.y++;c.u=1;S.q.push(['doel','untap',0])}}],['-2: mill drie, breng een klein wezen terug',{nul:c.y<2,doe:(S,c)=>{c.y-=2;c.u=1;S.q.push(['mill',3],['terug',1,2]);if(c.y<=0)weg(S,c)}}]];
AB['Lightning Greaves']=S=>[['Equip {0}: haste en shroud',{nul:!S.v.some(wz),doe:S=>S.q.push(['doel','gr',0])}]];
const SOR=new Set(['Tyvar, Jubilant Brawler','Lightning Greaves']);
function vaardig(S,c){if(c.k)return [];const r=[],voeg=n=>{const f=AB[n];if(f)f(S,c).forEach(([l,a],i)=>r.push({bron:n,i,l,a}))};voeg(c.n);const d=D[c.n];
 if(!AB[c.n]&&d.pr)[...d.pr].forEach((k,i)=>r.push({bron:'*',i,l:`Tap: ${d.pn||1} ${KN[k]}`,a:{tap:1,m:1,doe:S=>erbij(S,k,d.pn||1)}}));
 if(c.n===TH)for(const n of new Set(S.g))if(D[n].elf&&AB[n])voeg(n);
 return r.filter(({bron,a})=>{if(a.nul)return false;if(a.tap&&!magTap(S,c))return false;if(SOR.has(bron)&&S.fase==='blok')return false;if(a.kost&&!betaal(S,a.kost,0,0,a.tap?c.i:0))return false;return true})}

/* gevecht */
function kanAanvallen(S){return S.fase==='hoofd'&&!S.f.aan&&!S.kz?S.v.filter(c=>wz(c)&&!c.t&&(!c.w||haste(S,c))&&pt(S,c)[0]>0):[]}
function blokken(S){for(const [j,o] of S.t.entries()){let b=o.b.map((x,i)=>i);const a=S.v.filter(c=>c.o===j).sort((x,y)=>pt(S,y)[0]-pt(S,x)[0]);for(const c of a){const kan=b.filter(i=>c.n!=='Legolas Greenleaf'||c.k||o.b[i][0]>2),n=D[c.n]?.menace&&!c.k?2:1;if(kan.length>=n){c.bl=kan.slice(0,n);b=b.filter(i=>!c.bl.includes(i))}}}}
function schade(S){const chr=!!vind(S,'Chronicle of Victory'),dode=[];for(const [j,o] of S.t.entries()){const weg_=new Set();for(const c of S.v.filter(c=>c.o===j)){let p=Math.max(0,pt(S,c)[0]),t=pt(S,c)[1];if(c.bl){let in_=0;for(const i of c.bl){const [bp,bt]=o.b[i];if(p>=bt){p-=bt;weg_.add(i);if(!(chr&&elf(c)))in_+=bp}else{in_+=bp;p=0}}if(in_>=t)dode.push(c);if(!(chr&&elf(c)))p=0}
  if(p>0){o.l-=p;if(c.n==='Lathril, Blade of the Elves'&&!c.k)S.q.push(['token',Math.min(p,60)]);if(c.n==='Legolas Greenleaf'&&!c.k)S.q.push(['trek',1])}}o.b=o.b.filter((x,i)=>!weg_.has(i))}
 for(const c of S.v){delete c.o;delete c.bl}for(const c of dode)weg(S,c);S.fase='hoofd';S.f.aan=1}

/* beurten */
function gebeurt(S,g,ant){if(ant==='Swan Song')S.t[0].b.push([2,2]);if(g.wat==='wrath'){if(ant==='Swan Song')return;for(const o of S.t)o.b=[];if(ant)return;for(const c of S.v.filter(wz))weg(S,c)}if(g.wat==='deluge'){if(ant==='Swan Song')return;for(const o of S.t)o.b=o.b.map(([p,t])=>[p-g.x,t-g.x]).filter(x=>x[1]>0);for(const c of S.v)if(wz(c)){c.b=(c.b||0)-g.x;c.a=(c.a||0)-g.x}dood(S)}if(g.wat==='rip'){if(ant==='Swan Song')return;S.rip=1;S.x.push(...S.g);S.g=[]}if(g.wat==='blok')S.t[0].b.push(...g.b)}
function nieuweBeurt(S){S.b++;S.f={};S.m={};S.ld=0;S.fase='hoofd';S.sn=[];for(const c of S.v){c.t=0;delete c.a;delete c.b;delete c.w;delete c.u}trek(S,1);S.lus=0}
function einde(S){S.m={};if(S.b>=S.max){S.fase='op';return}const g=(S.ev||[]).find(e=>e.na===S.b);if(g){const a=g.wat==='blok'?[]:['Heroic Intervention','Swan Song'].filter(n=>S.h.includes(n)&&betaal(S,D[n].k,0,0)&&(n==='Swan Song'||g.wat==='wrath'));if(a.length){S.kz={s:'reactie',v:{wrath:'Je tegenstander speelt Wrath of God',deluge:`Je tegenstander speelt Toxic Deluge: alle wezens -${g.x}/-${g.x}`,rip:'Je tegenstander speelt Rest in Peace'}[g.wat],o:[...a,'Niets doen'],namen:[...a,null],g};return}gebeurt(S,g,null)}nieuweBeurt(S)}

/* doelen */
function klaar(S){const d=S.doel;if(S.kz)return false;if(d.s==='win')return S.t.every(o=>o.l<=0);if(d.s==='mana')return Object.values(S.m).reduce((a,b)=>a+b,0)>=d.n;if(d.s==='elfen')return elfen(S)>=d.n;if(d.s==='kracht')return S.v.some(c=>wz(c)&&pt(S,c)[0]>=d.n);if(d.s==='hand')return S.h.length>=d.n;return false}

/* lussen: zelfde tafel, maar overal minstens evenveel en ergens meer */
function foto(S){const s=JSON.stringify([S.v.map(c=>[c.i,c.t||0,c.y||0,c.u||0]),S.h,S.g,S.d.length,S.f,S.fase,S.gr||0,S.ld]);const w=[S.m.B||0,S.m.G||0,S.m.U||0,S.m.C||0,S.l,...S.t.map(o=>-o.l)],ct=[];for(const c of S.v)if(wz(c)){const [p,t]=pt(S,c);w.push(p,t);ct.push(c.c||0)}return {s,w,ct,n:S.lg}}
function lus(S){S.lus=0;if(S.kz)return;const f=foto(S);for(let i=S.sn.length-1;i>=0;i--){const o=S.sn[i];if(o.s!==f.s||o.w.length!==f.w.length)continue;let N=100,min=0,meer=0;const gebr=S.ls.slice(o.n),tr=gebr.includes('Greenhilt Trainee'),k0=5+S.t.length;for(let j=0;j<f.w.length;j++){const dd=f.w[j]-o.w[j];if(dd>0)meer=1;if(dd<0){min=1;if(j>=4&&j<k0){N=0;break}const macht=j>=k0&&(j-k0)%2===0;N=Math.min(N,Math.floor((f.w[j]-(macht?(tr?4:0):j>=k0?1:0))/-dd))}}if(!meer||N<3)continue;const inc=gebr.includes('Incubation Druid'),dc=f.ct.map((x,j)=>x-o.ct[j]);if(inc&&dc.some(x=>x!==0))continue;S.lus={N,puur:!min,b:[...new Set(gebr)],m:['B','G','U','C'].map((k,j)=>[k,f.w[j]-o.w[j]]).filter(x=>x[1]),l:f.w[4]-o.w[4],t:S.t.map((x,j)=>f.w[5+j]-o.w[5+j]),c:S.v.filter(wz).map((c,j)=>[c.i,dc[j],f.w[5+S.t.length+2*j]-o.w[5+S.t.length+2*j]-dc[j],f.w[6+S.t.length+2*j]-o.w[6+S.t.length+2*j]-dc[j]])};break}
 S.sn.push(f);if(S.sn.length>24)S.sn.shift()}
function herhaal(S,n0){const d=S.lus,N=Math.min(n0||100,d.N);for(const [k,n] of d.m){S.m[k]=(S.m[k]||0)+n*N;if(S.m[k]<=0)delete S.m[k]}S.l+=d.l*N;S.t.forEach((o,j)=>o.l-=d.t[j]*N);for(const [i,c,a,b] of d.c){const x=S.v.find(q=>q.i===i);if(!x)continue;if(c)x.c=(x.c||0)+c*N;if(a)x.a=(x.a||0)+a*N;if(b)x.b=(x.b||0)+b*N}S.sn=[];S.lus=0}

const kopie=S=>{const T={...S,m:{...S.m},f:{...S.f},h:S.h.slice(),g:S.g.slice(),d:S.d.slice(),x:S.x.slice(),cz:S.cz.slice(),tx:{...S.tx},q:S.q.map(a=>a.slice()),t:S.t.map(o=>({l:o.l,b:o.b.slice()})),v:S.v.map(c=>({...c})),sn:S.sn.slice(),ls:S.ls.slice()};return T};

/* zetten */
function speelbaar(S,n,cz){const d=D[n];if(S.kz||S.fase==='op')return null;const blok=S.fase==='blok';if(d.ty==='L')return !blok&&!S.ld?[]:null;if(blok&&d.ty!=='I')return null;if(d.re)return null;const ex=cz?2*(S.tx[n]||0):0;const b=betaal(S,d.k,0,ex,0,d.conv);return b?b:null}
const maxX=(S,n)=>{let x=0;const top=beschikbaar(S);if(!betaal(S,D[n].k,0,0))return -1;for(const st of [64,16,4,1])while(x+st<=top&&betaal(S,D[n].k,x+st,0))x+=st;return x};
function zetten(S,snel){if(S.fase==='op')return [];const r=[];if(S.kz){S.kz.o.forEach((o,i)=>r.push(['kies',i]));if(S.kz.klaar)r.push(['kies',-1]);return r}
 if(S.lus){r.push(['herhaal']);if(snel&&S.lus.puur)return r}
 for(const n of new Set(S.h)){const d=D[n];if(!speelbaar(S,n))continue;if(n==='Exsanguinate'){const x=maxX(S,n);if(x>0)r.push(['speel',n,x])}
  else if(n==='Celestial Reunion'){const x=maxX(S,n),ms=new Set(S.d.filter(isW).map(mv));for(const m of ms)if(m<=x)r.push(['speel',n,m])}
  else if(n==='Galadhrim Brigade'){for(let x=0;x<=6&&betaal(S,d.k,x,0)&&betaal(S,d.k+'G'.repeat(x),x,0);x++)r.push(['speel',n,x])}
  else r.push(['speel',n,0])}
 for(const n of S.cz)if(speelbaar(S,n,1))r.push(['cmd',n]);
 for(const c of S.v)for(const v of vaardig(S,c)){if(snel&&v.bron==='*')continue;if(snel&&v.a.m&&D[c.n].pr&&v.bron===c.n)continue;r.push(['vaard',c.i,v.bron,v.i])}
 const a=kanAanvallen(S);if(a.length){if(snel){const lv=S.t.map((o,j)=>j).filter(j=>S.t[j].l>0);for(const j of lv){r.push(['val',a.map(c=>[c.i,j])]);if(a.length>1)for(const c of a)r.push(['val',[[c.i,j]]])}if(lv.length>1&&a.length>1&&a.length<=5){const N=lv.length;for(let q=0;q<N**a.length;q++){let y=q;const z=a.map(c=>{const j=lv[y%N];y=Math.floor(y/N);return [c.i,j]});if(new Set(z.map(x=>x[1])).size>1)r.push(['val',z])}}}else r.push(['val',null])}
 if(S.fase==='blok')r.push(['schade']);else r.push(['einde']);return r}
function doe(S0,z,snel){const S=kopie(S0);const [a,x,y,w]=z;S.fout=0;
 if(a==='kies')gekozen(S,x);
 else if(a==='speel'||a==='cmd'){const d=D[x],cz=a==='cmd';if(d.ty==='L'){if(S.ld||S.fase!=='hoofd')return null;S.ld=1;eraf(S.h,x);komt(S,x)}
  else{const ex=cz?2*(S.tx[x]||0):0,X=y||0;const b=x==='Galadhrim Brigade'?betaal(S,d.k+'G'.repeat(X),X,0):betaal(S,d.k,X,ex,0,d.conv);if(!b)return null;pas(S,b);if(cz){eraf(S.cz,x);S.tx[x]=(S.tx[x]||0)+1}else eraf(S.h,x);
   if(vind(S,'Chronicle of Victory')&&d.elf)trek(S,1);
   if(/[SI]/.test(d.ty)){
    if(x==='Buried Alive')S.q.push(['zoek',3,'g']);if(x==="Jarad's Orders")S.q.push(['zoek',1,'h'],['zoek',1,'g']);if(x==="Dina's Guidance")S.q.push(['dina']);if(x==='Exsanguinate')drain(S,X,1);
    if(x==='Frantic Search'){trek(S,2);S.q.push(['wegleg',2]);S.v.filter(c=>c.t&&D[c.n]?.ty==='L').sort((p,q)=>D[q.n].pr.length-D[p.n].pr.length).slice(0,3).forEach(c=>c.t=0)}
    if(x==='Thirst for Identity'){trek(S,3);S.q.push(['dorst',2])}if(x==='Return of the Wildspeaker')S.q.push(['modus']);if(x==='Haunting Voyage')S.q.push(['terug',2]);
    if(x==='Harmonized Crescendo')trek(S,elfen(S));if(x==='Midnight Tilling')S.q.push(['mill',4,1]);if(x==='Celestial Reunion'){const n=S.v.filter(elf).length+S.h.filter(q=>D[q].elf).length;S.q.push(['reun',X,n>=2])}
    kerkhof(S,x)}
   else{komt(S,x);if(x==='Galadhrim Brigade')for(let i=0;i<X;i++)komt(S,x,{k:2})}}}
 else if(a==='vaard'){const c=S.v.find(c=>c.i===x),v=vaardig(S,c).find(v=>v.bron===y&&v.i===w);if(!v)return null;if(v.a.kost){const b=betaal(S,v.a.kost,0,0,v.a.tap?c.i:0);if(!b)return null;pas(S,b)}if(v.a.tap)c.t=1;S.ls.push(y);S.lg++;v.a.doe(S,c)}
 else if(a==='val'){for(const [i,j] of x){const c=S.v.find(c=>c.i===i);c.o=j;if(!(D[c.n]?.vig&&!c.k))c.t=1}S.fase='blok';blokken(S)}
 else if(a==='schade')schade(S);
 else if(a==='einde')einde(S);
 else if(a==='herhaal')herhaal(S,x);
 stappen(S);S.win=klaar(S);if(a!=='einde')lus(S);if(S.ls.length>60){S.ls=[];S.lg=0;S.sn=[]}return S}
function start(L){const S={b:1,max:L.max,fase:'hoofd',l:L.l||40,t:L.t.map(o=>typeof o==='number'?{l:o,b:[]}:{l:o.l,b:o.b||[]}),m:{},ld:0,h:[...L.h],v:[],g:[...(L.g||[])],d:[...(L.d||[])],x:[],cz:[...(L.cz||[])],tx:{},f:{},q:[],kz:null,rip:L.rip||0,gr:0,ev:L.ev||[],doel:L.doel,id:1,sn:[],ls:[],lg:0,lus:0,cmd:1};
 for(const n0 of L.v||[]){let n=n0,q=1;const m=/^(\d+)x (.*)$/.exec(n0);if(m){q=+m[1];n=m[2]}for(let i=0;i<q;i++){const c={i:S.id++,n};if(n==='Elf')c.k=1;if(D[n]?.ly)c.y=D[n].ly;S.v.push(c)}}
 if(L.nieuw)for(const c of S.v)if(L.nieuw.includes(c.n))c.w=1;lus(S);return S}
return {D,start,zetten,doe,pt,elfen,vaardig,betaal,maxX,mv,isW,wz,elf,kanAanvallen,speelbaar,TH,LIEGE,TRY,AB,klaar}})();
if(typeof module!=='undefined')module.exports=Motor;
