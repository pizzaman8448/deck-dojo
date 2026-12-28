/* Rechtstreekse verbinding met Claude, met de eigen API-sleutel van de speler.
   De sleutel staat enkel op dit toestel en gaat enkel naar api.anthropic.com.
   De rest van de app vraagt altijd: DojoClaude.vraag(tekst, opties) en krijgt {text, sources, truncated} terug.
   Opties: signal, onText({text}), images [Blob], webSearch, tools [{name,description,inputSchema,execute}], modelTier 'complex'. */
const DojoClaude=(()=>{
const API='https://api.anthropic.com/v1',LS='dojoai',LV='dojoaiverbruik';
/* prijs in dollar per miljoen tokens, om het verbruik te schatten */
const MODELLEN={
 'claude-haiku-5-5':{naam:'Haiku 5.5',uit:'Goedkoop en snel. Goed voor korte vragen.',in:.1,uitp:.5},
 'claude-sonnet-5-6':{naam:'Sonnet 5.6',uit:'Goede balans. Dit raden we aan.',in:2,uitp:10},
 'claude-opus-5-6':{naam:'Opus 5.6',uit:'Het grondigst, en het duurst.',in:4,uitp:20}};
const STD='claude-sonnet-5-6',ZOEKPRIJS=.01,RONDES=8;
let st={k:'',model:STD,web:1};
try{const o=JSON.parse(localStorage.getItem(LS)||'{}');if(typeof o.k==='string')st.k=o.k;if(MODELLEN[o.model])st.model=o.model;if(o.web===0)st.web=0}catch(e){}
const bewaar=()=>{try{localStorage.setItem(LS,JSON.stringify(st));return true}catch(e){return false}};
const kop=k=>({'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'});

/* ---------- fouten in gewone taal ---------- */
function fout(code,nl,tech){const e=new Error(tech||nl);e.code=code;e.nl=nl;return e}
function vanHttp(status,j){const t=j?.error?.type||'',m=String(j?.error?.message||'');
 if(/credit balance|billing/i.test(m)||t==='billing_error')return fout('tegoed','Je tegoed bij de Claude API is op. Vul het aan op platform.claude.com.',m);
 if(status===401||t==='authentication_error')return fout('sleutel',/CORS/i.test(m)?'Deze organisatie laat geen verbinding vanuit een app toe. Maak een sleutel aan in een persoonlijk account.':'Je sleutel klopt niet of werd ingetrokken. Kijk hem na bij het tandwiel, onder Claude.',m);
 if(status===403||t==='permission_error')return fout('sleutel','Deze sleutel mag dit niet. Kijk hem na op platform.claude.com.',m);
 if(status===404||t==='not_found_error')return fout('model','Dit model werkt niet met jouw sleutel. Kies een ander bij het tandwiel, onder Claude.',m);
 if(status===429||t==='rate_limit_error')return fout('rate_limited','Je zit even aan de limiet van je API-account. Probeer het later opnieuw.',m);
 if(status===413||t==='request_too_large')return fout('te_groot','Dit is te groot om te versturen. Probeer het met minder of kleinere foto\'s.',m);
 if(status===529||t==='overloaded_error')return fout('druk','Claude heeft het nu erg druk. Probeer het over een minuutje opnieuw.',m);
 if(/image/i.test(m))return fout('image_rejected','Een foto werd geweigerd. Probeer een andere foto of alleen tekst.',m);
 return fout('mis','Claude gaf een fout terug. Probeer het nog eens.'+(m?' ('+m.slice(0,140)+')':''),m)}
const geenNet=()=>fout('offline','De assistent heeft internet nodig, en dat heb je nu niet. De rest van de app werkt gewoon.');

/* ---------- verbruik ---------- */
const maand=()=>new Date().toISOString().slice(0,7);
function verbruik(){try{const o=JSON.parse(localStorage.getItem(LV)||'{}');if(o.m===maand())return o}catch(e){}return {m:maand(),usd:0,n:0}}
function tel(model,u){const p=MODELLEN[model]||MODELLEN[STD],o=verbruik();o.usd+=((u.in||0)*p.in+(u.uit||0)*p.uitp)/1e6+(u.zoek||0)*ZOEKPRIJS;o.n+=u.vraag||0;try{localStorage.setItem(LV,JSON.stringify(o))}catch(e){}}

/* ---------- één bericht, met stromend antwoord ---------- */
async function bericht(body,signal,opTekst){
 let r;try{r=await fetch(API+'/messages',{method:'POST',headers:kop(st.k),body:JSON.stringify({...body,stream:true}),signal})}
 catch(e){if(e?.name==='AbortError')throw e;throw navigator.onLine===false?geenNet():fout('net','Ik kon Claude niet bereiken. Kijk je internet na en probeer het opnieuw.',e?.message)}
 if(!r.ok){let j=null;try{j=await r.json()}catch(e){}throw vanHttp(r.status,j)}
 const bl=[],json={},u={in:0,uit:0,zoek:0};let stop=null;
 const teltU=x=>{if(!x)return;if(x.input_tokens!==undefined)u.in=(x.input_tokens||0)+(x.cache_creation_input_tokens||0)+(x.cache_read_input_tokens||0);if(x.output_tokens!==undefined)u.uit=x.output_tokens;if(x.server_tool_use?.web_search_requests)u.zoek=x.server_tool_use.web_search_requests};
 const doe=d=>{switch(d.type){
  case 'message_start':teltU(d.message?.usage);break;
  case 'content_block_start':bl[d.index]=JSON.parse(JSON.stringify(d.content_block));json[d.index]='';break;
  case 'content_block_delta':{const b=bl[d.index],x=d.delta||{};if(!b)break;
   if(x.type==='text_delta'){b.text=(b.text||'')+x.text;opTekst?.(bl)}
   else if(x.type==='input_json_delta')json[d.index]+=x.partial_json||'';
   else if(x.type==='thinking_delta')b.thinking=(b.thinking||'')+x.thinking;
   else if(x.type==='signature_delta')b.signature=(b.signature||'')+x.signature;
   else if(x.type==='citations_delta')(b.citations=b.citations||[]).push(x.citation);break}
  case 'content_block_stop':{const b=bl[d.index];if(b&&json[d.index])try{b.input=JSON.parse(json[d.index])}catch(e){b.input={}}break}
  case 'message_delta':stop=d.delta?.stop_reason||stop;teltU(d.usage);break;
  case 'error':throw vanHttp(0,d)}};
 const lezer=r.body.getReader(),dec=new TextDecoder();let rest='';
 try{for(;;){const {done,value}=await lezer.read();rest+=done?dec.decode():dec.decode(value,{stream:true});let i;while((i=rest.search(/\r?\n\r?\n/))>=0){const stuk=rest.slice(0,i);rest=rest.slice(i).replace(/^\r?\n\r?\n/,'');const data=stuk.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trim()).join('');if(data)doe(JSON.parse(data))}if(done)break}}
 catch(e){tel(body.model,u);if(e?.name==='AbortError'||e?.nl)throw e;throw fout('net','De verbinding viel weg tijdens het antwoord. Probeer het nog eens.',e?.message)}
 tel(body.model,u);
 return {inhoud:bl.filter(b=>b&&!(b.type==='text'&&!b.text)),stop}}

/* de tekst na de laatste opzoeking: wat ervoor staat is enkel "ik zoek even op" */
function tekstUit(bl){const L=(bl||[]).filter(Boolean);let i=-1;L.forEach((b,j)=>{if(b.type!=='text'&&b.type!=='thinking'&&b.type!=='redacted_thinking')i=j});const na=L.slice(i+1).filter(b=>b.type==='text').map(b=>b.text).join('');return na.trim()?na:L.filter(b=>b.type==='text').map(b=>b.text).join('')}
function bronnen(bl,uit){for(const b of bl)for(const c of b?.citations||[])if(c.url&&!uit.some(x=>x.url===c.url))uit.push({url:c.url,title:c.title||''});return uit}
const b64=b=>new Promise((k,n)=>{const f=new FileReader();f.onload=()=>k(String(f.result).split(',')[1]);f.onerror=()=>n(fout('image_rejected','Deze foto kon ik niet lezen. Probeer een andere.'));f.readAsDataURL(b)});

/* de officiële kaarttekst, gratis bij Scryfall opgezocht */
const KAART={name:'kaarttekst',description:'Geeft de officiële, actuele Engelse kaarttekst (Oracle) van een Magic-kaart, met kost, type en kracht. Gebruik dit voor je iets zegt over wat een kaart doet.',inputSchema:{type:'object',properties:{naam:{type:'string',description:'Engelse kaartnaam'}},required:['naam']},
 execute:async({naam})=>{const r=await fetch('https://api.scryfall.com/cards/named?fuzzy='+encodeURIComponent(String(naam).slice(0,120)));if(!r.ok)return 'Geen kaart met die naam gevonden.';const c=await r.json(),z=c.card_faces?.length?c.card_faces:[c];return z.map(f=>`${f.name} | ${f.mana_cost||''} | ${f.type_line||c.type_line} | ${f.power!==undefined?f.power+'/'+f.toughness:f.loyalty?'loyalty '+f.loyalty:''}\n${f.oracle_text||'(geen tekst)'}`).join('\n//\n')}};

/* ---------- de vraag zelf, met opzoekingen ertussen ---------- */
async function vraag(tekst,o={}){
 if(!st.k)throw fout('sleutel','Claude is nog niet verbonden. Tik op het tandwiel en kies Claude verbinden.');
 if(navigator.onLine===false)throw geenNet();
 const eigen=[...(o.tools||[])];if(o.webSearch||eigen.some(t=>t.name==='kaartInfo'))eigen.push(KAART);
 let web=!!o.webSearch&&!!st.web;
 const inhoud=[];for(const f of (o.images||[]).slice(0,6))inhoud.push({type:'image',source:{type:'base64',media_type:f.type||'image/jpeg',data:await b64(f)}});inhoud.push({type:'text',text:tekst});
 const M=[{role:'user',content:inhoud}],src=[];
 tel(st.model,{vraag:1});
 for(let ronde=0;;ronde++){
  const tools=eigen.map(t=>({name:t.name,description:t.description,input_schema:t.inputSchema}));if(web)tools.push({type:'web_search_20250305',name:'web_search',max_uses:4});
  const body={model:st.model,max_tokens:o.modelTier==='complex'?32000:16000,messages:M};if(tools.length)body.tools=tools;
  let r;try{r=await bericht(body,o.signal,bl=>{const t=tekstUit(bl);if(t)o.onText?.({text:t})})}
  catch(e){/* mag dit account niet op het web zoeken, dan zonder */if(web&&!ronde&&/web.?search/i.test(e?.message||'')&&!['net','offline'].includes(e.code)){web=false;ronde=-1;continue}throw e}
  bronnen(r.inhoud,src);
  if(r.stop==='refusal')throw fout('refused','Op deze vraag kwam geen antwoord. Stel ze eens anders.');
  if((r.stop==='tool_use'||r.stop==='pause_turn')&&ronde<RONDES){
   M.push({role:'assistant',content:r.inhoud});
   if(r.stop==='tool_use'){const uit=[];for(const b of r.inhoud.filter(b=>b.type==='tool_use')){const t=eigen.find(x=>x.name===b.name);let v,mis=false;try{v=t?await t.execute(b.input||{}):'Onbekend hulpmiddel.';if(!t)mis=true}catch(e){v='Dat opzoeken lukte niet.';mis=true}uit.push({type:'tool_result',tool_use_id:b.id,content:(typeof v==='string'?v:JSON.stringify(v))||'Niets gevonden.',...(mis?{is_error:true}:{})})}M.push({role:'user',content:uit})}
   continue}
  const text=tekstUit(r.inhoud);if(!text.trim())throw fout('leeg','Claude gaf geen antwoord. Probeer het nog eens.');
  return {text,truncated:r.stop==='max_tokens'||r.stop==='model_context_window_exceeded',sources:src}}}

/* sleutel nakijken zonder iets te verbruiken: de lijst met modellen opvragen */
async function test(k){let r;try{r=await fetch(API+'/models?limit=100',{headers:kop(k)})}catch(e){throw navigator.onLine===false?geenNet():fout('net','Ik kon Claude niet bereiken om je sleutel na te kijken.',e?.message)}
 let j=null;try{j=await r.json()}catch(e){}if(!r.ok)throw vanHttp(r.status,j);return (j?.data||[]).map(m=>m.id)}

return {MODELLEN,vraag,test,verbruik,
 klaar:()=>!!st.k,model:()=>st.model,web:()=>!!st.web,eind:()=>st.k?'…'+st.k.slice(-4):'',
 limiet:()=>({images:true,tools:true,webSearch:!!st.web}),
 zet(o){if(o.k!==undefined)st.k=o.k;if(MODELLEN[o.model])st.model=o.model;if(o.web!==undefined)st.web=o.web?1:0;return bewaar()},
 wis(){st.k='';bewaar()}}})();
