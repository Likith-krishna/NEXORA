/* NEXORA web client: generated from the single-file app plus the live API layer. */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})

{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US');
const day=864e5,NOW=new Date(2026,11,5);
const ago=n=>new Date(NOW-n*day);
const fd=d=>d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):'—';
const human=s=>String(s).toLowerCase().replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

const I={
 dashboard:'<path d="M3 13l4-4 4 4 6-6 4 4"/><path d="M3 20h18"/>',
 projects:'<path d="M3 7h7l2 2h9v10H3z"/>',
 graph:'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.5 11l9-5M7.5 13l9 5"/>',
 commitments:'<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
 risk:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>',
 simulator:'<path d="M4 18l5-6 4 3 7-9"/><circle cx="20" cy="6" r="1.5"/>',
 events:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/>',
 migrations:'<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5v7M18 15.5V10a3 3 0 00-3-3h-4"/>',
 reviews:'<path d="M4 12l5 5L20 6"/>',
 executions:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 escrow:'<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M8 9V6a4 4 0 018 0v3"/>',
 notifications:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20h4"/>',
 chain:'<rect x="3" y="9" width="8" height="6" rx="3"/><rect x="13" y="9" width="8" height="6" rx="3"/><path d="M9 12h6"/>',
 audit:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h4"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
 demo:'<path d="M8 5v14l11-7z"/>',
 health:'<path d="M3 12h4l2-5 4 10 2-5h6"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24">${I[k]}</svg>`;

/* sample data: shapes follow backend/prisma/schema.prisma */
const P=[
 {id:'p1',name:'openssl-wasm',gh:'cryptoworks/openssl-wasm',eco:'CARGO',layer:0,desc:'OpenSSL compiled to WebAssembly.',maint:['0x8a1c…44e0'],status:'ACTIVE'},
 {id:'p2',name:'zlib-js',gh:'compressors/zlib-js',eco:'NPM',layer:0,desc:'Pure JavaScript zlib port.',maint:['0x31fe…a902'],status:'ACTIVE'},
 {id:'p3',name:'tz-data',gh:'timekeepers/tz-data',eco:'NPM',layer:0,desc:'IANA time zone database as JSON.',maint:['0x77b0…19cd'],status:'ACTIVE'},
 {id:'p4',name:'cryptkit',gh:'cryptoworks/cryptkit',eco:'NPM',layer:1,desc:'High-level crypto primitives.',maint:['0x8a1c…44e0','0x4b2e…9f1a'],status:'ACTIVE'},
 {id:'p5',name:'parse-dates',gh:'timekeepers/parse-dates',eco:'NPM',layer:1,desc:'Natural-language date parsing.',maint:['0x77b0…19cd'],status:'ACTIVE'},
 {id:'p6',name:'fastqueue',gh:'streamlab/fastqueue',eco:'NPM',layer:1,desc:'Lock-free job queue.',maint:['0x5c9d…e3b1'],status:'ACTIVE'},
 {id:'p7',name:'tinyhttp-core',gh:'tinyhttp/core',eco:'NPM',layer:2,desc:'Minimal HTTP framework core.',maint:['0x4b2e…9f1a','0x2d6f…c011'],status:'ACTIVE'},
 {id:'p8',name:'auth-lite',gh:'gatekeep/auth-lite',eco:'NPM',layer:2,desc:'Session and token auth.',maint:['0x9e04…71aa'],status:'ACTIVE'},
 {id:'p9',name:'logline',gh:'streamlab/logline',eco:'PYPI',layer:2,desc:'Structured logging.',maint:['0x5c9d…e3b1'],status:'ACTIVE'},
 {id:'p10',name:'json-sieve',gh:'streamlab/json-sieve',eco:'NPM',layer:2,desc:'Streaming JSON filter.',maint:['0x5c9d…e3b1'],status:'ARCHIVED'},
 {id:'p11',name:'nexora-app',gh:'anishwathvs/nexora',eco:'NPM',layer:3,desc:'NEXORA web client.',maint:['0x4b2e…9f1a'],status:'ACTIVE'},
 {id:'p12',name:'orbit-cli',gh:'orbit/orbit-cli',eco:'NPM',layer:4,desc:'Deployment CLI.',maint:['0x2d6f…c011'],status:'ACTIVE'},
 {id:'p13',name:'ledgerly',gh:'ledgerly/ledgerly',eco:'MAVEN',layer:3,desc:'Accounting service.',maint:['0x9e04…71aa'],status:'ACTIVE'}];
const D=[['p1','p4','RUNTIME','^3.1'],['p2','p4','RUNTIME','^1.2'],['p3','p5','RUNTIME','*'],['p2','p6','RUNTIME','^1.0'],['p4','p7','RUNTIME','^5.0'],['p6','p7','RUNTIME','^2.4'],['p4','p8','RUNTIME','^5.0'],['p5','p8','PEER','>=2'],['p5','p9','RUNTIME','^2.0'],['p6','p10','BUILD','^2.0'],['p7','p11','RUNTIME','^4.2'],['p8','p11','RUNTIME','^1.9'],['p9','p12','DEVELOPMENT','^0.8'],['p10','p12','RUNTIME','^3.0'],['p8','p13','RUNTIME','^1.9'],['p10','p13','RUNTIME','^3.0'],['p7','p13','RUNTIME','^4.0']]
 .map((d,i)=>({id:'d'+(i+1),up:d[0],down:d[1],type:d[2],range:d[3]}));
const pn=id=>P.find(p=>p.id===id)?.name||id;
const ms=(t,a,st)=>t.map((x,i)=>({index:i,title:x,amount:a[i],status:st[i],approvals:i?2:1}));
const C=[
 {id:'c1',title:'Fund cryptkit 6.0 migration',sponsor:'p11',up:'p4',down:'p11',dep:'d11',status:'EXECUTED',trig:'BREAKING_CHANGE',sev:null,major:true,appr:2,days:30,full:true,amt:5000,funded:5000,fs:'RELEASED',onchain:'EXECUTED',oid:7,tx:'0x7a3f91c2e4b0…b4e1',created:ago(40),ms:ms(['Port API calls','Release tagged'],[3000,2000],['RELEASED','RELEASED'])},
 {id:'c2',title:'Security fix budget for auth-lite',sponsor:'p13',up:'p8',down:'p13',dep:'d15',status:'APPROVED',trig:'SECURITY_ADVISORY',sev:'HIGH',major:false,appr:1,days:14,full:false,amt:2500,funded:2500,fs:'FUNDED',onchain:'TRIGGERED',oid:9,tx:'0x91d02ab7c311…77f0',created:ago(21),ms:ms(['Patch and release'],[2500],['OPEN'])},
 {id:'c3',title:'tinyhttp-core v5 adoption',sponsor:'p11',up:'p7',down:'p11',dep:'d11',status:'MIGRATION_SUBMITTED',trig:'BREAKING_CHANGE',sev:null,major:true,appr:2,days:30,full:true,amt:4000,funded:4000,fs:'FUNDED',onchain:'TRIGGERED',oid:11,tx:'0x3be741f0a830…296e',created:ago(16),ms:ms(['Router rewrite','Middleware port','Release'],[1500,1500,1000],['OPEN','PENDING','PENDING'])},
 {id:'c4',title:'Parse-dates deprecation cover',sponsor:'p9',up:'p5',down:'p9',dep:'d9',status:'TRIGGERED',trig:'DEPRECATION',sev:'MEDIUM',major:false,appr:1,days:21,full:false,amt:1200,funded:800,fs:'PARTIALLY_FUNDED',onchain:'TRIGGERED',oid:12,tx:'0x5e2a7c90d1aa…0c3b',created:ago(12),ms:ms(['Swap to Temporal'],[1200],['OPEN'])},
 {id:'c5',title:'zlib-js maintainer handover fund',sponsor:'p6',up:'p2',down:'p6',dep:'d4',status:'ACTIVE',trig:'MAINTAINER_ABANDONMENT',sev:null,major:false,appr:2,days:45,full:true,amt:3000,funded:3000,fs:'FUNDED',onchain:'ACTIVE',oid:14,tx:'0xa1c88f20be47…d9e2',created:ago(9),ms:ms(['Fork and publish'],[3000],['PENDING'])},
 {id:'c6',title:'openssl-wasm critical CVE response',sponsor:'p4',up:'p1',down:'p4',dep:'d1',status:'ACTIVE',trig:'SECURITY_ADVISORY',sev:'CRITICAL',major:false,appr:2,days:7,full:false,amt:6000,funded:2000,fs:'PARTIALLY_FUNDED',onchain:'ACTIVE',oid:15,tx:'0x0fd3b6a71e59…88a4',created:ago(6),ms:ms(['Patch','Audit'],[4000,2000],['PENDING','PENDING'])},
 {id:'c7',title:'logline 1.0 release support',sponsor:'p12',up:'p9',down:'p12',dep:'d13',status:'DRAFT',trig:'RELEASE',sev:null,major:true,appr:1,days:30,full:false,amt:900,funded:0,fs:'UNFUNDED',onchain:null,oid:null,tx:null,created:ago(2),ms:ms(['Upgrade'],[900],['PENDING'])},
 {id:'c8',title:'json-sieve breaking change',sponsor:'p13',up:'p10',down:'p13',dep:'d16',status:'EXPIRED',trig:'BREAKING_CHANGE',sev:null,major:true,appr:1,days:14,full:false,amt:1500,funded:1500,fs:'REFUNDED',onchain:'EXPIRED',oid:5,tx:'0x66c0e1d2f0a8…19b7',created:ago(70),ms:ms(['Port'],[1500],['EXPIRED'])}];
const E=[
 {id:'e1',proj:'p4',type:'BREAKING_CHANGE',sev:'HIGH',src:'GITHUB',status:'PROCESSED',title:'cryptkit 6.0.0 drops sync API',ver:'6.0.0',prev:'5.4.2',vs:'VERIFIED',at:ago(38)},
 {id:'e2',proj:'p8',type:'SECURITY_ADVISORY',sev:'HIGH',src:'GITHUB',status:'PROCESSED',title:'GHSA-7x2q: token replay in auth-lite',ver:'1.9.4',prev:'1.9.3',vs:'VERIFIED',at:ago(15)},
 {id:'e3',proj:'p7',type:'BREAKING_CHANGE',sev:'MEDIUM',src:'GITHUB',status:'PROCESSED',title:'tinyhttp-core 5.0 new router',ver:'5.0.0',prev:'4.9.1',vs:'VERIFIED',at:ago(11)},
 {id:'e4',proj:'p5',type:'DEPRECATION',sev:'MEDIUM',src:'MANUAL',status:'PROCESSED',title:'parse-dates legacy parser deprecated',ver:'3.0.0',prev:'2.8.0',vs:'VERIFIED',at:ago(8)},
 {id:'e5',proj:'p11',type:'MIGRATION_COMPLETED',sev:'LOW',src:'CHAIN_REACTION',status:'PROCESSED',title:'nexora-app finished cryptkit 6 migration',ver:'2.1.0',prev:'2.0.3',vs:'VERIFIED',at:ago(5)},
 {id:'e6',proj:'p1',type:'RELEASE',sev:'LOW',src:'GITHUB',status:'RECEIVED',title:'openssl-wasm 3.2.0 released',ver:'3.2.0',prev:'3.1.4',vs:'UNVERIFIED',at:ago(1)},
 {id:'e7',proj:'p10',type:'BREAKING_CHANGE',sev:'HIGH',src:'MANUAL',status:'FAILED',title:'json-sieve 4.0 stream API',ver:'4.0.0',prev:'3.2.0',vs:'FAILED',at:ago(3),err:'Release tag not found on GitHub.'}];
const PR=[
 {id:'m1',c:'c1',proj:'p11',num:412,url:'https://github.com/anishwathvs/nexora/pull/412',title:'Port to cryptkit 6 async API',review:'APPROVED',meta:'FETCHED',state:'closed',merged:true,author:'anish-dev',ms:1,at:ago(30),ap:[['0x8a1c…44e0','p4','APPROVE','Looks right.'],['0x4b2e…9f1a','p4','APPROVE','']]},
 {id:'m2',c:'c2',proj:'p13',num:88,url:'https://github.com/ledgerly/ledgerly/pull/88',title:'Bump auth-lite to 1.9.4 and rotate tokens',review:'APPROVED',meta:'FETCHED',state:'closed',merged:true,author:'ledger-bot',ms:0,at:ago(10),ap:[['0x9e04…71aa','p8','APPROVE','Fix verified.']]},
 {id:'m3',c:'c3',proj:'p11',num:431,url:'https://github.com/anishwathvs/nexora/pull/431',title:'Router rewrite for tinyhttp-core 5',review:'PENDING_REVIEW',meta:'FETCHED',state:'open',merged:false,author:'anish-dev',ms:0,at:ago(2),ap:[['0x2d6f…c011','p7','REQUEST_CHANGES','Add tests for 404 routes.']]},
 {id:'m4',c:'c4',proj:'p9',num:57,url:'https://github.com/streamlab/logline/pull/57',title:'Replace legacy parser with Temporal',review:'PENDING_REVIEW',meta:'NOT_FETCHED',state:null,merged:null,author:null,ms:0,at:ago(1),ap:[]}];
const X=[
 {id:'x1',c:'c1',pr:'m1',ms:0,status:'CONFIRMED',amt:3000,tx:'0xe41b77a0c9d2…5a10',block:14301122,at:ago(28)},
 {id:'x2',c:'c1',pr:'m1',ms:1,status:'CONFIRMED',amt:2000,tx:'0x2c90fe11ab03…d7e4',block:14302410,at:ago(5),react:'e5'},
 {id:'x3',c:'c2',pr:'m2',ms:0,status:'SUBMITTED',amt:2500,tx:'0x9a7710b3e5c8…41f2',block:null,at:ago(0)},
 {id:'x4',c:'c8',pr:null,ms:0,status:'FAILED',amt:1500,tx:null,block:null,at:ago(55),err:'Deadline passed before an approved migration.'}];
const ES=[
 ['c1','DEPOSIT','CONFIRMED',5000,ago(39)],['c1','RELEASE','CONFIRMED',3000,ago(28)],['c1','RELEASE','CONFIRMED',2000,ago(5)],['c2','DEPOSIT','CONFIRMED',2500,ago(20)],
 ['c3','DEPOSIT','CONFIRMED',4000,ago(15)],['c4','DEPOSIT','CONFIRMED',800,ago(11)],['c5','DEPOSIT','CONFIRMED',3000,ago(8)],['c6','DEPOSIT','CONFIRMED',2000,ago(5)],
 ['c6','DEPOSIT','PENDING_CONFIRMATION',1000,ago(0)],['c8','DEPOSIT','CONFIRMED',1500,ago(69)],['c8','REFUND','CONFIRMED',1500,ago(54)]]
 .map((r,i)=>({id:'r'+(i+1),c:r[0],type:r[1],status:r[2],amt:r[3],at:r[4],tx:'0x'+(0x4f1a2b+i*0x9d3f).toString(16)+'…'+(0x1e0+i*37).toString(16),block:14290000+i*1311}));
const N=[
 {id:'n1',type:'MIGRATION_REVIEWED',title:'Changes requested on PR #431',body:'A tinyhttp-core maintainer asked for tests for 404 routes.',ent:'migration-m3',at:ago(1),read:false},
 {id:'n2',type:'EXECUTION_UPDATED',title:'Release submitted for auth-lite fix',body:'2,500 mUSDC release transaction is waiting for confirmation.',ent:'execution-x3',at:ago(0),read:false},
 {id:'n3',type:'EVENT_AFFECTS_PROJECT',title:'openssl-wasm 3.2.0 released',body:'Affects cryptkit and the projects downstream of it.',ent:'event-e6',at:ago(1),read:false},
 {id:'n4',type:'COMMITMENT_TRIGGERED',title:'Parse-dates deprecation cover triggered',body:'A verified deprecation event started the 21 day deadline.',ent:'commitment-c4',at:ago(8),read:true},
 {id:'n5',type:'MAINTAINER_ADDED',title:'You were added to cryptkit',body:'Role: maintainer.',ent:'project-p4',at:ago(20),read:true}];
const AU=[['COMMITMENT_CREATED','commitment','c7','0x2d6f…c011',ago(2)],['MIGRATION_SUBMITTED','migration','m4','0x5c9d…e3b1',ago(1)],['APPROVAL_RECORDED','migration','m3','0x2d6f…c011',ago(1)],['ESCROW_DEPOSIT_RECORDED','commitment','c6','0x8a1c…44e0',ago(0)],['USER_ROLE_CHANGED','user','u3','0x4b2e…9f1a',ago(4)],['COMMITMENT_ACTIVATED','commitment','c5','0x5c9d…e3b1',ago(8)],['EVENT_PROCESSED','event','e4','system',ago(8)],['COMMITMENTS_EXPIRED','commitment','c8','0x4b2e…9f1a',ago(54)]];
const RISK={p1:[.2,0,.3,0,0],p2:[0,.5,1,0,0],p3:[0,1,0,0,0],p4:[.55,.5,.33,.6,.4],p5:[.45,1,.67,.4,.2],p6:[.1,0,0,0,.4],p7:[.6,.5,1,.5,.6],p8:[.7,.5,1,.3,.6],p9:[.5,0,.33,.6,.4],p10:[.75,1,0,0,.4],p11:[.4,.5,1,.7,1],p12:[.3,1,1,0,.8],p13:[.65,.33,.6,.5,1]};
const RW=[['activeIncidents',35,'Active incidents','Unresolved upstream events, weighted by severity and closeness.'],['commitmentCoverage',25,'Commitment coverage','Direct dependencies with no commitment behind them.'],['escrowFunding',20,'Escrow funding','Share of committed money not yet in escrow.'],['deadlinePressure',10,'Deadline pressure','Migrations due within 7 days and not yet submitted.'],['dependencyExposure',10,'Dependency exposure','How many projects sit upstream, directly or not.']];
let risk=id=>{const f=RISK[id]||[0,0,0,0,0];const s=Math.round(f.reduce((a,v,i)=>a+v*RW[i][1],0));return{s,f,lvl:s>=70?'CRITICAL':s>=45?'HIGH':s>=25?'MEDIUM':'LOW'}};
let user=null;

/* helpers */
const GRP={ok:'EXECUTED RELEASED CONFIRMED VERIFIED APPROVED APPROVE PROCESSED FUNDED ACTIVE FETCHED LOW',info:'TRIGGERED MIGRATION_SUBMITTED EXECUTING SUBMITTED OPEN PROCESSING PENDING_REVIEW PARTIALLY_FUNDED REGISTERED MEDIUM',warn:'DRAFT PENDING RECEIVED UNFUNDED UNVERIFIED PENDING_CONFIRMATION CHANGES_REQUESTED REQUEST_CHANGES NOT_FETCHED HIGH REFUNDED ARCHIVED USER ADMIN',bad:'FAILED REJECTED REJECT CANCELLED EXPIRED CRITICAL UNAVAILABLE'};
const pill=s=>{if(!s)return'<span class="muted">—</span>';const g=Object.keys(GRP).find(k=>GRP[k].split(' ').includes(s))||'n';return`<span class="pill p-${g}">${esc(human(s))}</span>`};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),3000)};
const head=(t,sub,act='',crumb='')=>`<div class="head"><div>${crumb?`<div class="crumb">${crumb}</div>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${act}</div></div>`;
const card=(t,b,x='')=>`<div class="card rv" ${x}>${t?`<h2>${t}</h2>`:''}${b}</div>`;
const kv=a=>`<dl class="kv">${a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const table=(cols,rows,link)=>rows.length?`<div class="card tw rv"><table class="stack"><thead><tr>${cols.map(c=>`<th${c[1]?' class="num"':''}>${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr${link?` class="lk" data-go="${link(r.o)}"`:''}>${r.c.map((v,i)=>`<td${cols[i][1]?' class="num"':''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<div class="card empty rv">Nothing matches.</div>';
const money=(n,t=TOKSYM)=>`<span class="mono">${fmt(n)} ${t}</span>`;
const plink=id=>`<a href="#project-${id}">${esc(pn(id))}</a>`;
const needAuth=()=>{if(!user){openSignIn();return true}return false};
const sel_=(id,opts,v,lbl)=>`<select id="${id}" aria-label="${lbl||id}">${opts.map(o=>{const[val,t]=Array.isArray(o)?o:[o,human(o)];return`<option value="${esc(val)}" ${val===v?'selected':''}>${esc(t)}</option>`}).join('')}</select>`;
const field=(l,inner,help='')=>`<div><label>${l}</label>${inner}${help?`<div class="help">${help}</div>`:''}</div>`;
const upstreamOf=id=>{const s=new Set,st=[id];while(st.length){const c=st.pop();D.filter(d=>d.down===c).forEach(d=>{if(!s.has(d.up)){s.add(d.up);st.push(d.up)}})}return s};
const downstreamOf=id=>{const s=new Set,st=[id];while(st.length){const c=st.pop();D.filter(d=>d.up===c).forEach(d=>{if(!s.has(d.down)){s.add(d.down);st.push(d.down)}})}return s};

/* line chart, drawn when scrolled into view */
let draws=[];const ro=new ResizeObserver(()=>draws.forEach(f=>f()));
function lineChart(svg,series,labels){
 const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const l=W<520?34:48,r=14,t=12,b=26;
 const max=Math.max(4,Math.max(...series.flatMap(s=>s.d))*1.12);const x=i=>l+i*(W-l-r)/(labels.length-1),y=v=>t+(H-t-b)*(1-v/max);
 let g='';for(let k=0;k<=4;k++){const v=max*k/4,yy=y(v);g+=`<line x1="${l}" x2="${W-r}" y1="${yy}" y2="${yy}" stroke="#e1edf2"/><text x="${l-8}" y="${yy+4}" text-anchor="end" font-size="11" fill="#4f6873">${v>=1000?(v/1000).toFixed(v<10000?1:0)+'k':Math.round(v)}</text>`}
 const ev=W<520?3:1;labels.forEach((s,i)=>{if(i%ev===0)g+=`<text x="${x(i)}" y="${H-7}" text-anchor="middle" font-size="11" fill="#4f6873">${esc(s)}</text>`});
 series.forEach(s=>{const pts=s.d.map((v,i)=>x(i)+','+y(v)).join(' ');g+=`<polyline class="ln" fill="none" stroke="#06222e" stroke-width="${s.w||2}" ${s.dash?`data-dash="${s.dash}"`:''} stroke-linejoin="round" points="${pts}"/>`;
  const L=s.d.length-1;g+=`<circle cx="${x(L)}" cy="${y(s.d[L])}" r="3.5" fill="#fff" stroke="#06222e" stroke-width="2"/>`});
 svg.innerHTML=g;svg._lines=[];
 svg.querySelectorAll('.ln').forEach(p=>{if(svg.dataset.drawn||reduce){if(p.dataset.dash)p.style.strokeDasharray=p.dataset.dash;return}
  const len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=len;svg._lines.push(p)});
}
function playChart(svg){if(svg.dataset.drawn)return;svg.dataset.drawn=1;(svg._lines||[]).forEach(p=>{p.style.transition='stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1)';requestAnimationFrame(()=>{p.style.strokeDashoffset=0});setTimeout(()=>{p.style.transition='';p.style.strokeDasharray=p.dataset.dash||'none';p.style.strokeDashoffset=0},1700)})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;
 if(t.tagName.toLowerCase()==='svg'){playChart(t)}else{t.classList.add('in');t.querySelectorAll('.bar i[data-w]').forEach(b=>b.style.width=b.dataset.w);if(t.dataset.count)countUp(t);t.querySelectorAll('[data-count]').forEach(countUp)}
 io.unobserve(t)}),{threshold:.12});
function chart(id,series,labels){const s=document.getElementById(id);if(!s)return;draws.push(()=>lineChart(s,series,labels));ro.observe(s);lineChart(s,series,labels);io.observe(s)}
function armReveal(root){root.querySelectorAll('.rv:not(.in)').forEach((el,i)=>{el.style.transitionDelay=Math.min(i,5)*60+'ms';io.observe(el)})}
function countUp(el){if(el._c)return;el._c=1;const end=+el.dataset.count,suf=el.dataset.suf||'';if(reduce){el.textContent=fmt(end)+suf;return}const t0=performance.now();
 const step=t=>{const k=Math.min(1,(t-t0)/1200),v=Math.round(end*(1-Math.pow(1-k,3)));el.textContent=fmt(v)+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

const NAV=[['Overview',[['dashboard','Dashboard'],['demo','Guided demo']]],['Registry',[['projects','Projects'],['graph','Dependency graph']]],['Commitments',[['commitments','Commitment studio'],['escrow','Escrow ledger'],['risk','Risk radar'],['simulator','What-if simulator']]],['Operations',[['events','Event monitor'],['migrations','Migration workspace'],['reviews','Maintainer review'],['executions','Execution explorer']]],['Account',[['notifications','Notifications'],['chain','Chain status'],['audit','Audit log'],['health','System health'],['profile','Profile']]]];
const PARENT={onchain:'commitments',journey:'commitments',project:'projects',commitment:'commitments','commitment-new':'commitments',event:'events',migration:'migrations',execution:'executions'};

/* ================= PAGES ================= */
const V={};
V.dashboard=()=>{
 const open=C.filter(c=>!['EXECUTED','EXPIRED','CANCELLED','DRAFT'].includes(c.status));
 const locked=open.reduce((a,c)=>a+c.funded,0);
 const rel=ES.filter(r=>r.type==='RELEASE'&&r.status==='CONFIRMED').reduce((a,r)=>a+r.amt,0);
 const tally=(arr,k)=>{const o={};arr.forEach(x=>o[x[k]]=(o[x[k]]||0)+1);return Object.entries(o)};
 const tbl=(t,rows)=>card(t,`<ul class="feed">${rows.map(([k,n])=>`<li><span>${pill(k)}</span><b>${n}</b></li>`).join('')}</ul>`);
 return head(`${fmt(locked)} mUSDC is locked for ${open.length} open commitments`,'Every figure is a count or sum of stored records. Escrow totals only change when an on-chain deposit is confirmed.',`<a class="btn pri" href="#commitment-new">New commitment</a>`)+
 `<div class="grid k4">${[['Active projects',P.filter(p=>p.status==='ACTIVE').length,'',`${P.filter(p=>p.status==='ARCHIVED').length} archived`],['Dependencies',D.length,'','between '+P.length+' projects'],['Locked in escrow',locked,' mUSDC','reserved for open milestones'],['Released',rel,' mUSDC','paid out to migrations']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" data-count="${k[1]}" data-suf="${k[2]}">0</div><div class="d">${k[3]}</div></div>`).join('')}</div>
 <div class="grid c2" style="margin-top:16px">${card('Escrow over 12 weeks',`<div class="fig"><svg id="ch1" role="img" aria-label="Line chart of deposits and releases"></svg></div><div class="legend"><span><i></i>Deposited, running total</span><span><i style="border-top-style:dashed"></i>Released, running total</span></div>`)}
 ${card('Recent events',`<ul class="feed">${E.slice().sort((a,b)=>b.at-a.at).slice(0,5).map(e=>`<li><div><a href="#event-${e.id}">${esc(e.title)}</a><br><small>${human(e.type)} · ${fd(e.at)}</small></div>${pill(e.status)}</li>`).join('')}</ul>`)}</div>
 <div class="grid k3" style="margin-top:16px">${tbl('Commitments by status',tally(C,'status'))}${tbl('Funding status',tally(C,'fs'))}${tbl('Executions',tally(X,'status'))}</div>
 <div style="margin-top:16px">${card('Events per week',`<div class="fig" style="min-height:200px"><svg id="ch2" role="img" aria-label="Line chart of events per week"></svg></div><div class="legend"><span><i></i>Received</span><span><i style="border-top-style:dotted"></i>Triggered a commitment</span></div>`)}</div>
 <p class="sample">Sample data. Figures follow the backend's overview endpoint.</p>`};
V.dashboard.after=()=>{const wk=Array.from({length:12},(_,i)=>'W'+(i+38));
 chart('ch1',[{d:[2,4,5,7,9,12,14,16,19,22,25,28.5].map(v=>v*1000)},{d:[0,0,1.5,1.5,1.5,3,3,3,4.5,4.5,6.5,6.5].map(v=>v*1000),dash:'6 5'}],wk);
 chart('ch2',[{d:[1,2,2,3,2,4,3,5,4,6,5,7],w:1.6},{d:[0,1,1,1,2,1,2,2,3,2,3,4],w:1.6,dash:'2 4'}],wk)};

V.projects=()=>head('Projects',`${P.length} open-source projects registered. Each links to a GitHub repository and has maintainers who can approve migrations.`,`<button class="btn pri" id="newProj">Register project</button>`)+
 `<div class="filters">${sel_('fe',[['','All ecosystems'],...['NPM','PYPI','MAVEN','CARGO','GO','RUBYGEMS','NUGET','OTHER'].map(e=>[e,e])],'','Ecosystem')}${sel_('fst',[['','All statuses'],['ACTIVE','Active'],['ARCHIVED','Archived']],'','Status')}</div><div id="plist"></div>`;
V.projects.after=()=>{const f=()=>{const e=$('#fe').value,s=$('#fst').value,q=$('#q').value.toLowerCase();
  const L=P.filter(p=>(!e||p.eco===e)&&(!s||p.status===s)&&(!q||(p.name+p.gh).toLowerCase().includes(q)));
  $('#plist').innerHTML=table([['Project'],['Repository'],['Ecosystem'],['Depends on',1],['Used by',1],['Risk'],['Status']],L.map(p=>({o:p,c:[`<b>${esc(p.name)}</b>`,`<span class="mono">${esc(p.gh)}</span>`,p.eco,D.filter(d=>d.down===p.id).length,D.filter(d=>d.up===p.id).length,pill(risk(p.id).lvl),pill(p.status)]})),p=>'project-'+p.id);bindRows();armReveal($('#plist'))};
 f();$('#fe').onchange=f;$('#fst').onchange=f;$('#q').oninput=f;
 $('#newProj').onclick=()=>{if(needAuth())return;modal(`<h2 id="mt">Register project</h2>${field('GitHub repository',`<input id="npg" placeholder="owner/repo">`,'The backend checks that the repository exists.')}${field('Display name','<input id="npn">')}${field('Ecosystem',sel_('npe',['NPM','PYPI','MAVEN','CARGO','GO','RUBYGEMS','NUGET','OTHER'],'NPM'))}${field('Payout address',`<input id="npa" class="mono" placeholder="0x…">`,'Where released migration funds are sent.')}<div id="nperr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="npok">Register</button></div>`);
  $('#npok').onclick=()=>{const g=$('#npg').value.trim();if(!/^[\w.-]+\/[\w.-]+$/.test(g)){$('#nperr').textContent='Enter the repository as owner/repo.';return}if(P.some(p=>p.gh===g)){$('#nperr').textContent='That repository is already registered.';return}
   const id='p'+(P.length+1);P.push({id,name:$('#npn').value.trim()||g.split('/')[1],gh:g,eco:$('#npe').value,layer:3,desc:'',maint:[user.address],status:'ACTIVE'});RISK[id]=[0,0,0,0,0];closeModal();toast('Project registered');location.hash='project-'+id}}};

V.project=id=>{
 const p=P.find(x=>x.id===id)||P[3];const r=risk(p.id);const ups=D.filter(d=>d.down===p.id),downs=D.filter(d=>d.up===p.id);
 const cs=C.filter(c=>c.up===p.id||c.down===p.id||c.sponsor===p.id);const es=E.filter(e=>e.proj===p.id);
 return head(esc(p.name),esc(p.desc),`<a class="btn" href="${esc('https://github.com/'+p.gh)}">GitHub</a><button class="btn" id="arch">${p.status==='ACTIVE'?'Archive':'Restore'}</button><a class="btn pri" href="#graph" id="gfocus">Show in graph</a>`,`<a href="#projects">Projects</a> / ${esc(p.name)}`)+
 `<div class="grid k4">${[['Risk score',r.s,' / 100',human(r.lvl)],['Depends on',ups.length,'','direct upstream'],['Used by',downs.length,'','direct downstream'],['Commitments',cs.length,'','as sponsor, upstream or downstream']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" data-count="${k[1]}" data-suf="${k[2]}">0</div><div class="d">${k[3]}</div></div>`).join('')}</div>
 <div class="grid c2" style="margin-top:16px"><div class="grid" style="align-content:start">
  ${card('Dependencies',`<div class="grid h2c"><div><h3 style="margin-bottom:6px">Upstream (it uses)</h3><ul class="feed">${ups.map(d=>`<li><div>${plink(d.up)}<br><small>${human(d.type)} · ${esc(d.range)}</small></div><button class="btn sm" data-deldep="${d.id}">Remove</button></li>`).join('')||'<li class="muted">None</li>'}</ul></div><div><h3 style="margin-bottom:6px">Downstream (uses it)</h3><ul class="feed">${downs.map(d=>`<li><div>${plink(d.down)}<br><small>${human(d.type)} · ${esc(d.range)}</small></div></li>`).join('')||'<li class="muted">None</li>'}</ul></div></div><div style="margin-top:12px"><button class="btn sm" id="adddep">Add dependency</button></div>`)}
  ${card('Commitments',cs.length?`<ul class="feed">${cs.map(c=>`<li><div><a href="#commitment-${c.id}">${esc(c.title)}</a><br><small>${esc(pn(c.down))} funds migration off ${esc(pn(c.up))} · ${money(c.amt)}</small></div>${pill(c.status)}</li>`).join('')}</ul>`:'<p class="muted">No commitments.</p>')}
  ${card('Events',es.length?`<ul class="feed">${es.map(e=>`<li><div><a href="#event-${e.id}">${esc(e.title)}</a><br><small>${human(e.type)} · ${fd(e.at)}</small></div>${pill(e.sev)}</li>`).join('')}</ul>`:'<p class="muted">No events recorded.</p>')}
 </div><div class="grid" style="align-content:start">
  ${card('Details',kv([['Repository',`<span class="mono">${esc(p.gh)}</span>`],['Ecosystem',p.eco],['Status',pill(p.status)],['Payout',p.payout?`<span class="mono" style="overflow-wrap:anywhere">${esc(p.payout)}</span>`:'<span class="muted">Not set</span>']]))}
  ${repoCards(p)}
  ${card('Maintainers',`<ul class="feed">${p.maint.map((m,i)=>`<li><div><span class="mono">${esc(m)}</span><br><small>${i?'Maintainer':'Owner'}</small></div>${i?`<button class="btn sm" data-rmm="${i}">Remove</button>`:''}</li>`).join('')}</ul><div style="display:flex;gap:8px;margin-top:10px"><input id="nm" class="mono" placeholder="0x… wallet address" aria-label="New maintainer address"><button class="btn sm" id="addm">Add</button></div>`)}
  ${card('Risk breakdown',r.f.map((v,i)=>`<div class="factor" style="grid-template-columns:minmax(0,1fr) 50px"><span style="font-size:13px">${RW[i][2]}</span><span class="num mono">${(v*RW[i][1]).toFixed(1)}</span><div class="bar" style="grid-column:1/-1"><i data-w="${v*100}%"></i></div></div>`).join('')+`<a class="btn sm" href="#risk-${p.id}" style="margin-top:10px">Open in risk radar</a>`)}
 </div></div>`};
V.project.after=id=>{const p=P.find(x=>x.id===id)||P[3];repoAfter(p);
 $('#arch').onclick=()=>{if(needAuth())return;p.status=p.status==='ACTIVE'?'ARCHIVED':'ACTIVE';toast('Project '+human(p.status).toLowerCase());render()};
 $('#gfocus').onclick=()=>{gsel=p.id};
 $('#addm').onclick=()=>{if(needAuth())return;const v=$('#nm').value.trim();if(!/^0x[0-9a-fA-F]{6,}$/.test(v)){toast('Enter a wallet address starting with 0x');return}p.maint.push(v.slice(0,6)+'…'+v.slice(-4));toast('Maintainer added');render()};
 $$('[data-rmm]').forEach(b=>b.onclick=()=>{if(needAuth())return;p.maint.splice(+b.dataset.rmm,1);toast('Maintainer removed');render()});
 $$('[data-deldep]').forEach(b=>b.onclick=()=>{if(needAuth())return;if(C.some(c=>c.dep===b.dataset.deldep)){toast('Cannot remove: a commitment uses this dependency');return}D.splice(D.findIndex(d=>d.id===b.dataset.deldep),1);toast('Dependency removed');render()});
 $('#adddep').onclick=()=>addDepModal(p.id)};
function addDepModal(down){if(needAuth())return;modal(`<h2 id="mt">Add dependency</h2>${field('Upstream project (is used)',sel_('adu',P.map(x=>[x.id,x.name]),'p1'))}${field('Downstream project (uses it)',sel_('add',P.map(x=>[x.id,x.name]),down||'p11'))}${field('Type',sel_('adt',['RUNTIME','DEVELOPMENT','PEER','BUILD'],'RUNTIME'))}${field('Version range','<input id="adr" class="mono" value="^1.0">')}<div id="aderr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="adok">Add</button></div>`);
 $('#adok').onclick=()=>{const u=$('#adu').value,d=$('#add').value;if(u===d){$('#aderr').textContent='A project cannot depend on itself.';return}if(D.some(x=>x.up===u&&x.down===d)){$('#aderr').textContent='This dependency already exists.';return}
  if(upstreamOf(u).has(d)){$('#aderr').textContent='That would create a cycle.';return}
  D.push({id:'d'+(D.length+1),up:u,down:d,type:$('#adt').value,range:$('#adr').value});const pu=P.find(x=>x.id===u),pd=P.find(x=>x.id===d);if(pd.layer<=pu.layer)pd.layer=Math.min(3,pu.layer+1);closeModal();toast('Dependency added');render()}}

/* dependency graph: layered, read left to right */
let gsel='p7',gtypes=new Set(['RUNTIME','DEVELOPMENT','PEER','BUILD']),gonly=false;
V.graph=()=>head('Dependency graph','Read it left to right: base libraries on the left, the apps that use them on the right. Click a project to trace what it depends on and what depends on it.',`<button class="btn" id="gadd">Add dependency</button>`)+
 `<div class="gbar"><span class="muted" style="font-size:13px">Line types:</span>${['RUNTIME','DEVELOPMENT','PEER','BUILD'].map(t=>`<label class="chk"><input type="checkbox" data-gt="${t}" ${gtypes.has(t)?'checked':''}>${human(t)}</label>`).join('')}<label class="chk" style="margin-left:auto"><input type="checkbox" id="gonly" ${gonly?'checked':''}>Hide projects outside the selected chain</label></div>
 <div class="gwrap"><div><div class="gbox"><svg id="gsvg" role="img" aria-label="Layered dependency graph"></svg></div>
 <div class="legend"><span><i></i>Runtime</span><span><i style="border-top-style:dashed"></i>Development</span><span><i style="border-top-style:dotted"></i>Peer</span><span><svg width="24" height="4"><path d="M0 2H24" stroke="#06222e" stroke-width="2" stroke-dasharray="10 4 2 4"/></svg> Build</span><span>Dot on a project = risk (green low, amber medium, red high)</span></div></div>
 <div class="card" id="gpanel"></div></div>`;
V.graph.after=()=>{
 const svg=$('#gsvg');let drawn=false;
 const draw=()=>{const box=svg.parentElement,W=Math.max(760,box.clientWidth-2),NL=Math.max(...P.map(p=>p.layer))+1,colW=W/NL;
  const ED=D.filter(d=>gtypes.has(d.type));const up=upstreamOf(gsel),dn=downstreamOf(gsel);const inChain=id=>id===gsel||up.has(id)||dn.has(id);
  const vis=P.filter(p=>!gonly||inChain(p.id));
  const byL=[...Array(NL).keys()].map(l=>vis.filter(p=>p.layer===l));const rowH=62,H=Math.max(1,...byL.map(c=>c.length))*rowH+60;
  const pos={};byL.forEach((col,l)=>{const off=(H-44-col.length*rowH)/2+44;col.forEach((p,i)=>{const w=p.name.length*7.4+40;pos[p.id]={x:l*colW+(colW-w)/2,y:off+i*rowH+rowH/2,w}})});
  svg.setAttribute('width',W);svg.setAttribute('height',H);
  let g=['Base libraries','Libraries','Frameworks','Applications','Downstream apps'].slice(0,NL).map((t,l)=>`<text class="gcol" x="${l*colW+colW/2}" y="24" text-anchor="middle">${t}</text>${l?`<line x1="${l*colW}" x2="${l*colW}" y1="36" y2="${H-10}" stroke="#eaf4f8"/>`:''}`).join('');
  ED.forEach(d=>{const a=pos[d.up],b=pos[d.down];if(!a||!b)return;const x1=a.x+a.w,x2=b.x,mx=(x1+x2)/2;
   const hl=(d.down===gsel||up.has(d.down))&&(up.has(d.up))||(d.up===gsel||dn.has(d.up))&&dn.has(d.down);
   g+=`<path class="ge ${d.type==='DEVELOPMENT'?'dev':d.type==='PEER'?'peer':d.type==='BUILD'?'build':''} ${hl?'hl':'fade'}" d="M${x1} ${a.y}C${mx} ${a.y},${mx} ${b.y},${x2} ${b.y}"/>`});
  vis.forEach(p=>{const q=pos[p.id],r=risk(p.id);const c=p.id===gsel?'sel':inChain(p.id)?'hl':'fade';
   g+=`<g class="gn ${c}" data-id="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}, risk ${r.s}"><rect x="${q.x}" y="${q.y-16}" width="${q.w}" height="32" rx="16"/><text x="${q.x+16}" y="${q.y+4.5}">${esc(p.name)}</text><circle cx="${q.x+q.w-13}" cy="${q.y}" r="4" fill="${r.lvl==='CRITICAL'||r.lvl==='HIGH'?'#c0262d':r.lvl==='MEDIUM'?'#c98a1b':'#11795a'}"/></g>`});
  svg.innerHTML=g;
  if(!drawn&&!reduce){drawn=true;svg.querySelectorAll('.ge').forEach((p,i)=>{const L=p.getTotalLength();const dash=getComputedStyle(p).strokeDasharray;p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transition=`stroke-dashoffset .9s ${i*.04}s ease`;requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.strokeDashoffset=0}));setTimeout(()=>{p.style.transition='';p.style.strokeDasharray='';p.style.strokeDashoffset=''},1000+i*40)})}};
 draws.push(draw);ro.observe(svg.parentElement);draw();
 const pick=id=>{gsel=id;draw();panel()};
 svg.onclick=e=>{const n=e.target.closest('.gn');if(n)pick(n.dataset.id)};
 svg.onkeydown=e=>{const n=e.target.closest('.gn');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(n.dataset.id)}};
 $$('[data-gt]').forEach(c=>c.onchange=()=>{c.checked?gtypes.add(c.dataset.gt):gtypes.delete(c.dataset.gt);draw()});
 $('#gonly').onchange=e=>{gonly=e.target.checked;draw()};
 $('#gadd').onclick=()=>addDepModal();
 const panel=()=>{const p=P.find(x=>x.id===gsel);const up=upstreamOf(gsel),dn=downstreamOf(gsel),r=risk(gsel);
  $('#gpanel').innerHTML=`<h2>${esc(p.name)}</h2><p class="mono muted" style="margin:4px 0 12px">${esc(p.gh)}</p>${kv([['Risk',`${r.s} · ${human(r.lvl)}`],['Depends on, all levels',up.size],['Used by, all levels',dn.size],['Commitments',C.filter(c=>c.up===gsel||c.down===gsel).length]])}
  <h3 style="margin:16px 0 6px">Depends on</h3><p style="font-size:14px">${[...up].map(plink).join(', ')||'<span class="muted">Nothing</span>'}</p>
  <h3 style="margin:14px 0 6px">Used by</h3><p style="font-size:14px">${[...dn].map(plink).join(', ')||'<span class="muted">Nothing</span>'}</p>
  <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><a class="btn sm" href="#project-${p.id}">Open project</a><a class="btn sm" href="#simulator" id="gsim">Simulate an incident here</a></div>`;
  $('#gsim').onclick=()=>{simP=gsel}};
 panel()};

/* commitments */
V.commitments=()=>head('Commitment studio','Funding agreements written as WHEN an upstream event happens, IF the migration is approved in time, THEN escrow releases the money.',`<button class="btn" id="expire">Expire overdue</button><a class="btn pri" href="#commitment-new">New commitment</a>`)+
 `<div class="filters">${sel_('cs',[['','All statuses'],...['DRAFT','ACTIVE','TRIGGERED','MIGRATION_SUBMITTED','APPROVED','EXECUTING','EXECUTED','EXPIRED','CANCELLED'].map(s=>[s,human(s)])],'','Status')}${sel_('cf',[['','All funding'],...['UNFUNDED','PARTIALLY_FUNDED','FUNDED','RELEASED','REFUNDED'].map(s=>[s,human(s)])],'','Funding')}</div><div id="clist"></div>`;
V.commitments.after=()=>{const f=()=>{const s=$('#cs').value,fs=$('#cf').value,q=$('#q').value.toLowerCase();const L=C.filter(c=>(!s||c.status===s)&&(!fs||c.fs===fs)&&(!q||(c.title+pn(c.up)+pn(c.down)).toLowerCase().includes(q)));
 $('#clist').innerHTML=table([['Commitment'],['When'],['Amount',1],['Funding'],['Status']],L.map(c=>({o:c,c:[`<b>${esc(c.title)}</b><br><small class="muted">${esc(pn(c.down))} ← ${esc(pn(c.up))}</small>`,`${human(c.trig)}${c.sev?' · '+human(c.sev)+' or worse':''}`,money(c.amt),pill(c.fs),pill(c.status)]})),c=>'commitment-'+c.id);bindRows();armReveal($('#clist'))};
 f();$('#cs').onchange=f;$('#cf').onchange=f;$('#q').oninput=f;
 $('#expire').onclick=()=>{if(needAuth())return;if(user.role!=='ADMIN'){toast('Admin only. Switch your role on the Profile page.');return}toast('No overdue commitments to expire')}};

const LIFE=['DRAFT','ACTIVE','TRIGGERED','MIGRATION_SUBMITTED','APPROVED','EXECUTING','EXECUTED'];
V.commitment=id=>{
 const c=C.find(x=>x.id===id)||C[2];const n=LIFE.indexOf(c.status);const prs=PR.filter(m=>m.c===c.id),xs=X.filter(x=>x.c===c.id),rs=ES.filter(r=>r.c===c.id);
 const acts=(c.status==='DRAFT'?`<a class="btn" href="#commitment-new" id="editc">Edit</a><button class="btn pri" data-act="activate">Activate</button>`:'')+(['DRAFT','ACTIVE'].includes(c.status)?`<button class="btn" data-act="cancel">Cancel</button>`:'')+(['ACTIVE','TRIGGERED','DRAFT'].includes(c.status)&&c.funded<c.amt?`<button class="btn ${c.status==='DRAFT'?'':'pri'}" data-act="fund">Deposit to escrow</button>`:'')+(c.status==='TRIGGERED'?`<button class="btn pri" data-act="submit">Submit migration PR</button>`:'');
 return head(esc(c.title),`${plink(c.down)} gets paid to migrate when ${plink(c.up)} has a ${human(c.trig).toLowerCase()}.`,(rootOf(c)||c.parent?`<a class="btn" href="#journey-${c.id}">View journey</a>`:'')+acts,`<a href="#commitments">Commitment studio</a> / ${esc(c.title)}`)+
 `<div class="tabs" role="tablist">${['Overview','Milestones','Escrow','Migrations','On-chain','Audit'].map((t,i)=>`<button role="tab" data-tab="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div>
 <div data-pane="0"><div class="grid c2"><div class="grid" style="align-content:start">
  <div class="wit">${[['WHEN',[['Upstream',plink(c.up)],['Event',human(c.trig)],['Min severity',c.sev?human(c.sev):'Any'],['Major version bump',c.major?'Required':'Not required']]],['IF',[['Approvals needed',c.appr],['Deadline',c.days+' days after trigger'],['Fully funded first',c.full?'Yes':'No'],['Downstream',plink(c.down)]]],['THEN',[['Action','Fund migration'],['Amount',money(c.amt)],['Sponsor',plink(c.sponsor)],['Milestones',c.ms.length]]]].map(([t,r])=>`<div class="blk rv"><div class="tag">${t}</div><div class="fl">${r.map(([k,v])=>`<div><div class="help" style="margin:0 0 2px">${k}</div><div>${v}</div></div>`).join('')}</div></div>`).join('')}</div>
  ${card('Funding',`<div style="display:flex;justify-content:space-between;gap:10px;font-size:14px;margin-bottom:6px;flex-wrap:wrap"><span>${money(c.funded)} of ${money(c.amt)}</span>${pill(c.fs)}</div><div class="bar"><i data-w="${c.funded/c.amt*100}%"></i></div>`)}
 </div>${card('Lifecycle',`<ol class="tl">${LIFE.map((s,i)=>`<li class="${n<0?(i===0?'done':'todo'):i<n?'done':i===n?'cur':'todo'}"><b>${human(s)}</b><br><small>${(n<0?i===0:i<=n)?fd(lifeAt(c,i)):'Waiting'}</small></li>`).join('')}</ol>${n<0?`<div class="warn">${human(c.status)}: ${c.status==='EXPIRED'?'the deadline passed and escrow was refunded.':'cancelled by the sponsor.'}</div>`:''}`,'style="align-self:start"')}</div></div>
 <div data-pane="1" hidden>${table([['#',1],['Milestone'],['Amount',1],['Approvals',1],['Status']],c.ms.map(m=>({o:m,c:[m.index+1,esc(m.title),money(m.amount),m.approvals,pill(m.status)]})))}</div>
 <div data-pane="2" hidden>${table([['Type'],['Amount',1],['Tx'],['Block',1],['Status'],['Date']],rs.map(r=>({o:r,c:[human(r.type),money(r.amt),`${hash(r.tx)}`,(r.block?fmt(r.block):'—'),pill(r.status),fd(r.at)]})))}</div>
 <div data-pane="3" hidden>${table([['Pull request'],['Milestone',1],['Review'],['Submitted']],prs.map(m=>({o:m,c:[`<b>#${m.num}</b> ${esc(m.title)}`,m.ms+1,pill(m.review),fd(m.at)]})),m=>'migration-'+m.id)}<div style="margin-top:16px">${table([['Execution'],['Milestone',1],['Amount',1],['Status']],xs.map(x=>({o:x,c:[x.id.slice(0,8).toUpperCase(),x.ms+1,money(x.amt),pill(x.status)]})),x=>'execution-'+x.id)}</div></div>
 <div data-pane="4" hidden><div class="grid h2c">${card('Registration',kv([['On-chain id',c.oid??'Not registered'],['On-chain status',pill(c.onchain)],['Chain','Polygon Amoy · 80002'],['Register tx',c.tx?`<span class="mono">${c.tx}</span>`:'—'],['Approvers',c.appr+' maintainer wallets']]))}${card('Contract activity',`<ol class="tl">${['CommitmentRegistered','Deposited','Triggered','ReleaseApproved','Released'].slice(0,Math.max(1,Math.min(5,n))).map(e=>`<li class="done"><b class="mono">${e}</b><br><small>CommitmentRegistry log</small></li>`).join('')}</ol>`)}</div></div>
 <div data-pane="5" hidden>${table([['Action'],['Actor'],['When']],AU.filter(a=>a[2]===c.id).concat([['COMMITMENT_CREATED','commitment',c.id,'0x4b2e…9f1a',c.created]]).map(a=>({o:a,c:[`<span class="mono">${a[0]}</span>`,`<span class="mono">${a[3]}</span>`,fd(a[4])]})))}</div>`};
V.commitment.after=id=>{const c=C.find(x=>x.id===id)||C[2];
 $$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));$$('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab);armReveal($('#view'))});
 $('#editc')&&($('#editc').onclick=()=>{editId=c.id});
 $$('[data-act]').forEach(b=>b.onclick=()=>{if(needAuth())return;const a=b.dataset.act;
  if(a==='activate'){if(c.full&&c.funded<c.amt){toast('Deposit the full amount first: this commitment needs full funding');return}c.status='ACTIVE';c.onchain='REGISTERED';toast('Activated and registered on-chain');render()}
  if(a==='cancel'){c.status='CANCELLED';toast('Cancelled; any escrow will be refunded');render()}
  if(a==='fund'){modal(`<h2 id="mt">Deposit to escrow</h2><p class="muted">Approve the token, then EscrowManager takes the deposit. It counts once the chain confirms it.</p>${field('Amount (mUSDC)',`<input id="dep" inputmode="decimal" value="${c.amt-c.funded}">`,`${fmt(c.amt-c.funded)} still needed.`)}<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="depok">Sign deposit</button></div>`);
   $('#depok').onclick=()=>{const v=Math.min(+$('#dep').value||0,c.amt-c.funded);if(v<=0){toast('Enter an amount above 0');return}$('#depok').disabled=true;$('#depok').textContent='Waiting for confirmation…';
    setTimeout(()=>{c.funded+=v;c.fs=c.funded>=c.amt?'FUNDED':'PARTIALLY_FUNDED';ES.push({id:'r'+(ES.length+1),c:c.id,type:'DEPOSIT',status:'CONFIRMED',amt:v,at:NOW,tx:'0x5d1e0c…'+v.toString(16),block:14305000});closeModal();toast('Deposit confirmed');render()},1200)}}
  if(a==='submit'){modal(`<h2 id="mt">Submit migration PR</h2>${field('Pull request URL','<input id="pru" placeholder="https://github.com/owner/repo/pull/123">','A pull request in the downstream repository.')}${field('Milestone',sel_('prm',c.ms.map(m=>[String(m.index),(m.index+1)+'. '+m.title]),'0'))}${field('Notes','<textarea id="prn"></textarea>')}<div id="prerr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="prok">Submit</button></div>`);
   $('#prok').onclick=()=>{const u=$('#pru').value.trim(),m=u.match(/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/(\d+)/);if(!m){$('#prerr').textContent='Enter a GitHub pull request URL.';return}
    const nid='m'+(PR.length+1);PR.push({id:nid,c:c.id,proj:c.down,num:+m[2],url:u,title:$('#prn').value||'Migration PR #'+m[2],review:'PENDING_REVIEW',meta:'NOT_FETCHED',state:null,merged:null,author:null,ms:+$('#prm').value,at:NOW,ap:[]});c.status='MIGRATION_SUBMITTED';closeModal();toast('Migration submitted for review');location.hash='migration-'+nid}}})};

let editId=null,msDraft=null;
V['commitment-new']=()=>{const c=editId?C.find(x=>x.id===editId):null;const v=(k,d)=>c?c[k]:d;
 return head(c?'Edit commitment':'New commitment','Write the agreement in three parts. Validate runs the same rules the backend checks before saving.','',`<a href="#commitments">Commitment studio</a> / ${c?'Edit':'New'}`)+
 `<form id="cf2" class="grid c2" novalidate><div class="grid" style="align-content:start">
 ${card('',`<div class="grid h2c">${field('Title',`<input id="t" value="${esc(v('title',''))}" placeholder="e.g. Fund tinyhttp-core v6 migration">`)}${field('Sponsor project (pays)',sel_('sp',P.map(p=>[p.id,p.name]),v('sponsor','p11')))}</div>`)}
 <div class="wit"><div class="blk rv"><div class="tag">WHEN</div><div class="grid h2c">${field('Dependency (upstream → downstream)',sel_('dp',D.map(d=>[d.id,pn(d.up)+' → '+pn(d.down)]),v('dep','d11')))}${field('Event type',sel_('tr',['RELEASE','BREAKING_CHANGE','SECURITY_ADVISORY','DEPRECATION','MAINTAINER_ABANDONMENT'],v('trig','BREAKING_CHANGE')))}${field('Minimum severity',sel_('sv',[['','Any'],'LOW','MEDIUM','HIGH','CRITICAL'],v('sev','')||''))}<div style="align-self:end"><label class="chk"><input type="checkbox" id="mj" ${v('major',true)?'checked':''}>Only on a major version bump</label></div></div></div>
 <div class="blk rv"><div class="tag">IF</div><div class="grid h2c">${field('Approvals needed',`<input id="ap" type="number" min="1" max="10" value="${v('appr',1)}">`,'Upstream maintainers who must approve the PR.')}${field('Deadline (days)',`<input id="dl" type="number" min="1" max="365" value="${v('days',30)}">`,'Counted from the trigger event.')}<label class="chk"><input type="checkbox" id="ff" ${v('full',false)?'checked':''}>Must be fully funded before it can activate</label></div></div>
 <div class="blk rv"><div class="tag">THEN</div><div class="grid h2c">${field('Amount',`<input id="am" inputmode="decimal" value="${v('amt',2000)}">`)}${field('Token',sel_('tk',[['mUSDC','mUSDC (test token)']],'mUSDC'))}</div>
  <h3 style="margin:14px 0 8px">Milestones</h3><div id="msl"></div><button type="button" class="btn sm" id="addms">Add milestone</button></div></div>
 </div><div class="grid" style="align-content:start;position:sticky;top:80px">${card('Checks',`<ul class="checks" id="chk"><li class="muted">Press Validate to run the rules.</li></ul>`)}
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="val">Validate</button><button class="btn pri">${c?'Save changes':'Save as draft'}</button></div></div></form>`};
V['commitment-new'].after=()=>{const c=editId?C.find(x=>x.id===editId):null;msDraft=c?c.ms.map(m=>({...m})):[{title:'Migration merged',amount:2000}];
 const msr=()=>{$('#msl').innerHTML=msDraft.map((m,i)=>`<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:8px;margin-bottom:8px;align-items:end"><div><label for="mt${i}">Milestone ${i+1}</label><input id="mt${i}" value="${esc(m.title)}" data-mi="${i}" data-k="title"></div><div><label for="ma${i}">Amount</label><input id="ma${i}" value="${m.amount}" data-mi="${i}" data-k="amount"></div><button type="button" class="btn sm" data-rm="${i}" ${msDraft.length<2?'disabled':''} aria-label="Remove milestone ${i+1}">Remove</button></div>`).join('');
  $$('[data-mi]').forEach(x=>x.oninput=()=>{msDraft[x.dataset.mi][x.dataset.k]=x.dataset.k==='amount'?+x.value:x.value});$$('[data-rm]').forEach(b=>b.onclick=()=>{msDraft.splice(+b.dataset.rm,1);msr()})};
 msr();$('#addms').onclick=()=>{msDraft.push({title:'',amount:0});msr()};
 const checks=()=>{const amt=+$('#am').value,sum=msDraft.reduce((a,m)=>a+(+m.amount||0),0),d=D.find(x=>x.id===$('#dp').value),ups=P.find(p=>p.id===d.up);
  return[[$('#t').value.trim().length>=3,'Title has at least 3 characters'],[amt>0,'Amount is above 0'],[Math.abs(sum-amt)<1e-9,`Milestones add up to the amount (${fmt(sum)} of ${fmt(amt||0)})`],[msDraft.every(m=>String(m.title).trim()),'Every milestone has a title'],[+$('#ap').value>=1&&+$('#ap').value<=ups.maint.length,`Approvals needed is at most the ${ups.maint.length} upstream maintainer${ups.maint.length>1?'s':''}`],[+$('#dl').value>=1&&+$('#dl').value<=365,'Deadline is between 1 and 365 days'],[$('#sp').value===d.down||$('#sp').value===d.up,'Sponsor is one side of the dependency'],[!($('#tr').value==='RELEASE'&&$('#sv').value),'No severity set for plain releases']]};
 const show=()=>{const r=checks();$('#chk').innerHTML=r.map(([ok,t])=>`<li><span class="${ok?'y':'x'}">${ok?'✓':'✕'}</span>${t}</li>`).join('');return r.every(x=>x[0])};
 $('#val').onclick=show;
 $('#cf2').onsubmit=e=>{e.preventDefault();if(needAuth())return;if(!show()){toast('Fix the failed checks first');return}const d=D.find(x=>x.id===$('#dp').value);
  const o={title:$('#t').value.trim(),sponsor:$('#sp').value,up:d.up,down:d.down,dep:d.id,trig:$('#tr').value,sev:$('#sv').value||null,major:$('#mj').checked,appr:+$('#ap').value,days:+$('#dl').value,full:$('#ff').checked,amt:+$('#am').value,ms:msDraft.map((m,i)=>({index:i,title:m.title,amount:+m.amount,status:'PENDING',approvals:+$('#ap').value}))};
  if(c){Object.assign(c,o);editId=null;toast('Changes saved');location.hash='commitment-'+c.id}else{const id='c'+(C.length+1);C.unshift({id,...o,status:'DRAFT',fs:'UNFUNDED',funded:0,onchain:null,oid:null,tx:null,created:NOW});toast('Draft saved');location.hash='commitment-'+id}}};

/* escrow */
V.escrow=()=>{const sum=t=>ES.filter(r=>r.type===t&&r.status==='CONFIRMED').reduce((a,r)=>a+r.amt,0);
 return head('Escrow ledger','Every deposit, release and refund recorded by EscrowManager. A record counts once the chain confirms it.')+
 `<div class="grid k4">${[['Deposited',sum('DEPOSIT')],['Released',sum('RELEASE')],['Refunded',sum('REFUND')],['Waiting for confirmation',ES.filter(r=>r.status!=='CONFIRMED').reduce((a,r)=>a+r.amt,0)]].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" data-count="${k[1]}" data-suf=" mUSDC">0</div></div>`).join('')}</div><div style="margin-top:16px">`+
 table([['Commitment'],['Type'],['Amount',1],['Tx'],['Block',1],['Status'],['Date']],ES.slice().reverse().map(r=>({o:r,c:[esc(C.find(c=>c.id===r.c)?.title),human(r.type),money(r.amt),`${hash(r.tx)}`,(r.block?fmt(r.block):'—'),pill(r.status),fd(r.at)]})),r=>'commitment-'+r.c)+'</div>'};

/* risk radar */
let riskSel='p11';
V.risk=()=>{const L=P.map(p=>({p,r:risk(p.id)})).sort((a,b)=>b.r.s-a.r.s);const cur=risk(riskSel);
 return head('Risk radar','A 0–100 score per project from five weighted factors. Each factor says what it counted, so the number can be checked.')+
 `<div class="grid c2"><div>${table([['Project'],['Score',1],['Level'],['Biggest factor']],L.map(({p,r})=>{const top=r.f.map((v,i)=>[v*RW[i][1],i]).sort((a,b)=>b[0]-a[0])[0];return{o:p,c:[`<b>${esc(p.name)}</b>`,`<b>${r.s}</b>`,pill(r.lvl),RW[top[1]][2]]}}),p=>'risk-'+p.id)}</div>
 ${card(esc(pn(riskSel)),`<div style="display:flex;align-items:end;gap:12px;margin-bottom:12px"><span class="score" data-count="${cur.s}">0</span><span style="padding-bottom:8px">${pill(cur.lvl)}</span></div>${cur.f.map((v,i)=>`<div class="factor" style="grid-template-columns:minmax(0,1fr) 50px"><div><b style="font-size:14px">${RW[i][2]}</b> <span class="muted" style="font-size:12px">weight ${RW[i][1]}</span><div class="help" style="margin:2px 0 0">${RW[i][3]}</div></div><span class="num mono">${(v*RW[i][1]).toFixed(1)}</span><div class="bar" style="grid-column:1/-1"><i data-w="${v*100}%"></i></div></div>`).join('')}<a class="btn sm" href="#project-${riskSel}" style="margin-top:10px">Open project</a>`,'style="align-self:start"')}</div>`};

/* simulator */
let simP='p1',simT='SECURITY_ADVISORY',simS='CRITICAL';
V.simulator=()=>head('What-if simulator','Pick an upstream incident and see who it reaches and which commitments would trigger. The backend runs this read-only, so nothing changes.')+
 `<div class="card rv" style="margin-bottom:16px"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));align-items:end;gap:12px">${field('Project hit by the incident',sel_('sp2',P.map(p=>[p.id,p.name]),simP))}${field('Event type',sel_('st2',['RELEASE','BREAKING_CHANGE','SECURITY_ADVISORY','DEPRECATION','MAINTAINER_ABANDONMENT'],simT))}${field('Severity',sel_('ss2',['LOW','MEDIUM','HIGH','CRITICAL'],simS))}<button class="btn pri" id="run">Run simulation</button></div></div><div id="simout"></div>`;
V.simulator.after=()=>{const run=()=>{simP=$('#sp2').value;simT=$('#st2').value;simS=$('#ss2').value;const sv=['LOW','MEDIUM','HIGH','CRITICAL'];
  const hops=[[simP]];const seen=new Set([simP]);while(hops[hops.length-1].length){const nx=[];hops[hops.length-1].forEach(id=>D.filter(d=>d.up===id).forEach(d=>{if(!seen.has(d.down)){seen.add(d.down);nx.push(d.down)}}));hops.push(nx)}hops.pop();
  const match=c=>c.trig===simT&&c.status==='ACTIVE'&&(!c.sev||sv.indexOf(simS)>=sv.indexOf(c.sev));
  const direct=C.filter(c=>c.up===simP&&match(c));
  const W=Math.max(640,hops.length*190),H=Math.max(...hops.map(h=>h.length))*54+40;const pos={};hops.forEach((h,i)=>h.forEach((id,j)=>{pos[id]={x:20+i*190,y:30+j*54+(H-40-h.length*54)/2}}));
  let g='';hops.forEach((h,i)=>{if(!i)return;h.forEach(id=>D.filter(d=>d.down===id&&pos[d.up]&&hops[i-1].includes(d.up)).forEach(d=>{const a=pos[d.up],b=pos[id];g+=`<path class="ln" d="M${a.x+140} ${a.y}C${a.x+165} ${a.y},${b.x-25} ${b.y},${b.x} ${b.y}" fill="none" stroke="#06222e" stroke-width="1.5"/>`}))});
  Object.entries(pos).forEach(([id,q])=>{const s=id===simP;g+=`<rect x="${q.x}" y="${q.y-15}" width="140" height="30" rx="15" fill="${s?'#ff2e7e':'#fff'}" stroke="${s?'#ff2e7e':'#06222e'}"/><text x="${q.x+14}" y="${q.y+4}" font-size="12" font-weight="500" fill="${s?'#fff':'#06222e'}">${esc(pn(id))}</text>`});
  $('#simout').innerHTML=`<div class="grid k4">${[['Projects reached',seen.size-1,''],['Furthest hop',hops.length-1,''],['Commitments triggered',direct.length,''],['Money that would unlock',direct.reduce((a,c)=>a+c.funded,0),' mUSDC']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" data-count="${k[1]}" data-suf="${k[2]}">0</div></div>`).join('')}</div>
  <div class="card rv" style="margin-top:16px"><h2>Cascade <small>each column is one hop further downstream</small></h2><div class="scroll"><svg id="simsvg" width="${W}" height="${H}" role="img" aria-label="Incident cascade">${g}</svg></div></div>
  <div class="grid h2c" style="margin-top:16px">${card('Stage 1: commitments on '+esc(pn(simP)),direct.length?`<ul class="feed">${direct.map(c=>`<li><div><a href="#commitment-${c.id}">${esc(c.title)}</a><br><small>${money(c.funded)} funded · ${c.days} day deadline</small></div>${pill('TRIGGERED')}</li>`).join('')}</ul>`:`<p class="muted">No active commitment on ${esc(pn(simP))} matches a ${human(simT).toLowerCase()} at ${human(simS).toLowerCase()} severity.</p>`)}
  ${card('Cascade: after each migration settles',`<p class="muted" style="margin-bottom:8px">The chain reaction engine emits Migration completed for each downstream project, which can trigger their own commitments.</p><ul class="feed">${hops.slice(1).flat().map((id)=>`<li><div>${plink(id)}</div><small>hop ${hops.findIndex(h=>h.includes(id))}</small></li>`).join('')||'<li class="muted">No downstream projects.</li>'}</ul>`)}</div>`;
  armReveal($('#simout'));const s=$('#simsvg');if(!reduce)s.querySelectorAll('.ln').forEach((p,i)=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transition=`stroke-dashoffset .8s ${i*.1}s ease`;requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.strokeDashoffset=0}))})};
 $('#run').onclick=run;run()};

/* events */
V.events=()=>head('Event monitor','Upstream releases and incidents. GitHub events are checked against the repository before they can trigger anything on-chain.',`<button class="btn pri" id="newEv">Register event</button>`)+
 `<div class="filters">${sel_('et',[['','All types'],...['RELEASE','BREAKING_CHANGE','SECURITY_ADVISORY','DEPRECATION','MAINTAINER_ABANDONMENT','MIGRATION_COMPLETED'].map(s=>[s,human(s)])],'','Type')}${sel_('es',[['','All statuses'],...['RECEIVED','PROCESSING','PROCESSED','FAILED'].map(s=>[s,human(s)])],'','Status')}</div><div id="elist"></div>`;
V.events.after=()=>{const f=()=>{const t=$('#et').value,s=$('#es').value;const L=E.filter(e=>(!t||e.type===t)&&(!s||e.status===s)).sort((a,b)=>b.at-a.at);
 $('#elist').innerHTML=table([['Event'],['Project'],['Type'],['Severity'],['Source'],['Verified'],['Status'],['Date']],L.map(e=>({o:e,c:[`<b>${esc(e.title)}</b>`,esc(pn(e.proj)),human(e.type),pill(e.sev),pb(prov(e)),e.vs?pill(e.vs):'—',pill(e.status),fd(e.at)]})),e=>'event-'+e.id);bindRows();armReveal($('#elist'))};
 f();$('#et').onchange=f;$('#es').onchange=f;
 $('#newEv').onclick=()=>{if(needAuth())return;modal(`<h2 id="mt">Register event</h2>${field('Project',sel_('nep',P.map(p=>[p.id,p.name]),'p4'))}${field('Type',sel_('net',['RELEASE','BREAKING_CHANGE','SECURITY_ADVISORY','DEPRECATION','MAINTAINER_ABANDONMENT'],'RELEASE'))}${field('Severity',sel_('nes',['LOW','MEDIUM','HIGH','CRITICAL'],'MEDIUM'))}${field('Title','<input id="neti">')}<div class="grid h2c">${field('Version','<input id="nev" class="mono" placeholder="2.0.0">')}${field('Previous version','<input id="nepv" class="mono" placeholder="1.9.0">')}</div>${field('How it arrived',sel_('nesrc',[['GITHUB','GitHub release (verify against GitHub)'],['MANUAL','Manual entry'],['SIMULATED','Simulated demonstration event']],'GITHUB','How it arrived'),'Simulated events are labelled everywhere and never settle on-chain.')}${field('Source URL','<input id="neu" placeholder="https://github.com/…/releases/tag/…">','The same event twice is rejected by its fingerprint.')}<div id="neerr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="neok">Register</button></div>`);
  $('#neok').onclick=()=>{const t=$('#neti').value.trim();if(t.length<3){$('#neerr').textContent='Give the event a title.';return}if(E.some(e=>e.title===t&&e.proj===$('#nep').value)){$('#neerr').textContent='This event is already registered.';return}
   const id='e'+(E.length+1);E.push({id,proj:$('#nep').value,type:$('#net').value,sev:$('#nes').value,src:$('#nesrc').value,via:'FORM',status:'RECEIVED',title:t,ver:$('#nev').value,prev:$('#nepv').value,vs:$('#nesrc').value==='SIMULATED'?null:'UNVERIFIED',at:NOW});closeModal();toast('Event registered');location.hash='event-'+id}}};
V.event=id=>{const e=E.find(x=>x.id===id)||E[0];const dn=downstreamOf(e.proj);const tc=C.filter(c=>c.up===e.proj&&c.trig===e.type);
 return head(esc(e.title),`${human(e.type)} on ${plink(e.proj)}${e.ver?`, ${esc(e.prev||'?')} → ${esc(e.ver)}`:''}.`,`${e.vs!=='VERIFIED'&&e.src!=='SIMULATED'?'<button class="btn" id="verify">Verify on GitHub</button>':''}${e.status!=='PROCESSED'?'<button class="btn pri" id="proc">Process event</button>':''}`,`<a href="#events">Event monitor</a> / ${esc(e.title)}`)+
 `<div class="grid c2"><div class="grid" style="align-content:start">${card('Version-aware impact',`<p class="muted" style="font-size:13px;margin-bottom:10px">Each dependent's declared range is checked against ${esc(e.prev||'?')} → ${esc(e.ver||'?')}. Only affected projects are notified, and a commitment on an unaffected project fails its versionImpact check.</p>${impactTable(e)}`)}
 ${card('Triggered commitments',tc.length&&e.status==='PROCESSED'?`<ul class="feed">${tc.map(c=>`<li><a href="#commitment-${c.id}">${esc(c.title)}</a>${pill(c.status)}</li>`).join('')}</ul>`:'<p class="muted">None yet.</p>')}
 ${e.err?`<div class="warn rv">${esc(e.err)}</div>`:''}</div>
 ${card('Details',kv([['Status',pill(e.status)],['Severity',pill(e.sev)],['Provenance',pb(prov(e))],['Arrived via',VIA[e.via]||'—'],['Verification',e.vs?pill(e.vs):'Not applicable'],['Occurred',fd(e.at)],['Fingerprint',`<span class="mono">${(id+e.title).split('').reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(16)}…</span>`]]),'style="align-self:start"')}</div>`};
V.event.after=id=>{const e=E.find(x=>x.id===id)||E[0];
 $('#verify')&&($('#verify').onclick=()=>{if(needAuth())return;$('#verify').disabled=true;$('#verify').textContent='Checking GitHub…';setTimeout(()=>{e.vs=e.err?'FAILED':'VERIFIED';toast(e.err?'Verification failed: '+e.err:'Event verified against GitHub');render()},1000)});
 $('#proc')&&($('#proc').onclick=()=>{if(needAuth())return;if(e.vs!=='VERIFIED'){toast('Verify the event before processing it');return}e.status='PROCESSED';const t=C.filter(c=>c.up===e.proj&&c.trig===e.type&&c.status==='ACTIVE');t.forEach(c=>c.status='TRIGGERED');toast(`Event processed; ${t.length} commitment${t.length===1?'':'s'} triggered`);render()})};

/* migrations and reviews */
V.migrations=()=>head('Migration workspace','Pull requests submitted against triggered commitments. Upstream maintainers review each one before money moves.')+
 table([['Pull request'],['Commitment'],['Milestone',1],['On GitHub'],['Review'],['Submitted']],PR.map(m=>({o:m,c:[`<b>#${m.num}</b> ${esc(m.title)}`,esc(C.find(c=>c.id===m.c).title),m.ms+1,m.meta==='FETCHED'?(m.merged?'Merged':'Open'):pill(m.meta),pill(m.review),fd(m.at)]})),m=>'migration-'+m.id);
V.migration=id=>{const m=PR.find(x=>x.id===id)||PR[2];const c=C.find(x=>x.id===m.c);const ok=m.ap.filter(a=>a[2]==='APPROVE').length;
 return head(`#${m.num} ${esc(m.title)}`,`Migration for <a href="#commitment-${c.id}">${esc(c.title)}</a>, milestone ${m.ms+1}.`,`<a class="btn" href="${esc(m.url)}">Open on GitHub</a><button class="btn" id="refresh">Refresh metadata</button>`,`<a href="#migrations">Migration workspace</a> / #${m.num}`)+
 `<div class="grid c2"><div class="grid" style="align-content:start">${card(`Approvals <small>${ok} of ${c.appr} needed</small>`,`<div class="bar" style="margin-bottom:12px"><i data-w="${Math.min(1,ok/c.appr)*100}%"></i></div><ul class="feed">${m.ap.map(a=>`<li><div><span class="mono">${esc(a[0])}</span> for ${esc(pn(a[1]))}<br><small>${esc(a[3])||'No comment'}</small></div>${pill(a[2])}</li>`).join('')||'<li class="muted">No reviews yet.</li>'}</ul><a class="btn sm" href="#reviews" style="margin-top:10px">Go to review queue</a>`)}
 ${card('Release',ok>=c.appr?`<p style="margin-bottom:12px">Enough approvals. Approvers sign an EIP-712 release so the relayer can pay out.</p><button class="btn pri" id="sign">Sign release (EIP-712)</button>`:'<p class="muted">The release opens once the required approvals are in.</p>')}</div>
 ${card('GitHub metadata',kv([['Metadata',pill(m.meta)],['State',m.state?esc(m.state):'—'],['Merged',m.merged==null?'—':m.merged?'Yes':'No'],['Author',m.author?esc(m.author):'—'],['Repository',`<span class="mono">${esc(m.url.split('/').slice(3,5).join('/'))}</span>`],['Review',pill(m.review)]]),'style="align-self:start"')}</div>`};
V.migration.after=id=>{const m=PR.find(x=>x.id===id)||PR[2];
 $('#refresh').onclick=()=>{$('#refresh').textContent='Fetching…';setTimeout(()=>{if(m.meta==='NOT_FETCHED'){m.meta='FETCHED';m.state='open';m.merged=false;m.author='streamlab-dev'}toast('Metadata refreshed from GitHub');render()},800)};
 $('#sign')&&($('#sign').onclick=()=>{if(needAuth())return;$('#sign').disabled=true;$('#sign').textContent='Waiting for signature…';setTimeout(()=>{$('#sign').textContent='Signed';toast('Release signature stored; the relayer will submit it')},1100)})};
V.reviews=()=>{const q=PR.filter(m=>m.review==='PENDING_REVIEW'||m.review==='CHANGES_REQUESTED');
 return head('Maintainer review','Migrations waiting for an upstream maintainer. You can review if you maintain the upstream project.')+(q.length?`<div class="grid">${q.map(m=>{const c=C.find(x=>x.id===m.c);return`<div class="card rv"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h2><a href="#migration-${m.id}">#${m.num} ${esc(m.title)}</a></h2><p class="muted" style="margin-top:4px">${esc(pn(c.down))} migrating off ${esc(pn(c.up))} · ${money(c.ms[m.ms]?.amount||c.amt)} on approval · ${m.ap.filter(a=>a[2]==='APPROVE').length} of ${c.appr} approvals</p></div>${pill(m.review)}</div>
 <div style="margin-top:12px">${field('Comment',`<textarea id="cm-${m.id}" placeholder="Optional"></textarea>`)}</div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-rev="APPROVE" data-m="${m.id}">Approve</button><button class="btn" data-rev="REQUEST_CHANGES" data-m="${m.id}">Request changes</button><button class="btn" data-rev="REJECT" data-m="${m.id}">Reject</button></div></div>`}).join('')}</div>`:'<div class="card empty rv">No migrations are waiting for review.</div>')};
V.reviews.after=()=>$$('[data-rev]').forEach(b=>b.onclick=()=>{if(needAuth())return;const m=PR.find(x=>x.id===b.dataset.m),c=C.find(x=>x.id===m.c),d=b.dataset.rev;
 m.ap.push([user.address,c.up,d,$('#cm-'+m.id).value]);const ok=m.ap.filter(a=>a[2]==='APPROVE').length;m.review=d==='REJECT'?'REJECTED':d==='REQUEST_CHANGES'?'CHANGES_REQUESTED':ok>=c.appr?'APPROVED':'PENDING_REVIEW';if(m.review==='APPROVED')c.status='APPROVED';toast('Review recorded: '+human(d));render()});

/* executions */
V.executions=()=>head('Execution explorer','Payouts from escrow, one per milestone, and the chain reactions they start downstream.')+
 table([['Execution'],['Commitment'],['Milestone',1],['Amount',1],['Tx'],['Status'],['Date']],X.map(x=>({o:x,c:[x.id.slice(0,8).toUpperCase(),esc(C.find(c=>c.id===x.c).title),x.ms+1,money(x.amt),x.tx?hash(x.tx):'—',pill(x.status),fd(x.at)]})),x=>'execution-'+x.id);
V.execution=id=>{const x=X.find(e=>e.id===id)||X[0];const c=C.find(e=>e.id===x.c);const st=['PENDING','SUBMITTED','CONFIRMED'];const n=st.indexOf(x.status);
 return head(`Execution ${x.id.slice(0,8).toUpperCase()}`,`${money(x.amt)} from <a href="#commitment-${c.id}">${esc(c.title)}</a>, milestone ${x.ms+1}.`,`<button class="btn" id="pkg">Release package</button>`,`<a href="#executions">Execution explorer</a> / ${x.id.slice(0,8).toUpperCase()}`)+
 `<div class="grid c2">${card('Progress',`<ol class="tl">${st.map((s,i)=>`<li class="${n<0?'todo':i<n||(i===n&&s==='CONFIRMED')?'done':i===n?'cur':'todo'}"><b>${human(s)}</b><br><small>${n>=0&&i<=n?fd(x.at):'Waiting'}</small></li>`).join('')}</ol>${x.status==='FAILED'&&x.err?`<div class="warn">${esc(x.err)}</div>`:''}${x.react?`<div class="note" style="margin-top:12px">Chain reaction: this payout emitted <a href="#event-${x.react}">${esc(E.find(e=>e.id===x.react).title)}</a>.</div>`:''}`)}
 ${card('Transaction',kv([['Status',pill(x.status)],['Amount',money(x.amt)],['Recipient',hash(x.recip||c.recip)],['Tx hash',x.tx?hash(x.tx):'—'],['Block',x.block?fmt(x.block):'—'],['Chain id',x.chain||'80002'],['Failure',x.err?esc(x.err):'—']]),'style="align-self:start"')}</div>`+(()=>{const att=X.filter(o=>o.c===x.c&&o.ms===x.ms);const rc=retryCard(x);return rc||att.length>1?`<div class="grid h2c" style="margin-top:16px;align-items:start">${rc}${att.length>1?card('Attempts for this milestone',`<ul class="feed">${att.map(o=>`<li><div><a href="#execution-${o.id}">${o.id.slice(0,8).toUpperCase()}</a>${o===x?' · this one':''}<br><small>${fd(o.at)}${o.tx?' · '+hash(full(o.tx)):''}</small></div>${pill(o.status)}</li>`).join('')}</ul>`):''}</div>`:''})()};
V.execution.after=id=>{const x=X.find(e=>e.id===id)||X[0];$('#retry')&&($('#retry').onclick=()=>{if(needAuth())return;const nid='x'+(X.length+1);X.push({id:nid,c:x.c,pr:x.pr,ms:x.ms,status:'SUBMITTED',amt:x.amt,tx:'0x'+H(nid).slice(2,14)+'…'+H(nid).slice(-4),block:null,at:NOW});x.retriedAs=nid;toast('New release attempt submitted');location.hash='execution-'+nid});$('#pkg').onclick=()=>modal(`<h2 id="mt">Release package</h2><p class="muted">What the relayer submits to EscrowManager to release this milestone.</p><pre class="mono note" style="white-space:pre-wrap;margin:0">{
  "commitment": "${esc(x.c)}",
  "milestoneIndex": ${x.ms},
  "amount": "${x.amt} mUSDC",
  "signatures": ${C.find(c=>c.id===x.c).appr},
  "domain": "EscrowManager v2 · chain 80002"
}</pre><button class="btn" data-close>Close</button>`)};

/* notifications */
V.notifications=()=>head('Notifications',`${N.filter(n=>!n.read).length} unread.`,`<button class="btn" id="readall">Mark all read</button>`)+
 `<div class="card rv"><ul class="feed">${N.map(n=>`<li style="${n.read?'':'font-weight:500'}"><div><a href="#${n.ent}" data-nid="${n.id}">${esc(n.title)}</a><br><small>${esc(n.body)} · ${fd(n.at)}</small></div>${n.read?'<span class="muted" style="font-size:12px">Read</span>':`<button class="btn sm" data-read="${n.id}">Mark read</button>`}</li>`).join('')}</ul></div>`;
V.notifications.after=()=>{$('#readall').onclick=()=>{N.forEach(n=>n.read=true);toast('All marked read');render()};$$('[data-read]').forEach(b=>b.onclick=()=>{N.find(n=>n.id===b.dataset.read).read=true;render()});$$('[data-nid]').forEach(a=>a.onclick=()=>{N.find(n=>n.id===a.dataset.nid).read=true})};

/* chain */
V.chain=()=>head('Chain status','Contracts, the event listener and the relayer. On-chain features only run when the backend has blockchain support switched on.')+
 `<div class="grid k4">${[['Listener','Synced','at block 14,305,212'],['Lag','3 blocks','about 6 seconds'],['Relayer queue','1','release waiting'],['Logs processed','1,284','12 ignored, 0 rejected']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" style="font-size:22px">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}</div>
 <div class="grid h2c" style="margin-top:16px">${card('Contracts',`<ul class="feed">${[['CommitmentRegistry','0x3a7c…e91b'],['EscrowManager','0x8f02…14ad'],['MockERC20 (mUSDC)','0x51b9…c6e0']].map(([n,a])=>`<li><div><b>${n}</b><br><span class="mono muted">${a}</span></div>${pill('VERIFIED')}</li>`).join('')}</ul><button class="btn sm" id="vfy" style="margin-top:10px">Re-verify deployment</button>`)}
 ${card('Test token faucet',`<p class="muted" style="margin-bottom:12px">Get mUSDC on Polygon Amoy to try deposits. Limited per wallet per day.</p><button class="btn pri" id="faucet">Request 1,000 mUSDC</button>`)}</div>
 <h2 style="margin:24px 0 12px">Recent chain transactions</h2>${table([['Kind'],['Commitment'],['Tx'],['Status']],[['TRIGGER','c4','0x5e2a…0c3b','CONFIRMED'],['RELEASE','c2','0x9a77…41f2','SUBMITTED'],['FAUCET','','0x11ce…9a0d','CONFIRMED'],['TRIGGER_BY_PARENT','c5','0x7d40…b2c8','PENDING']].map(r=>({o:r,c:[`<span class="mono">${r[0]}</span>`,r[1]?esc(C.find(c=>c.id===r[1]).title):'—',`<span class="mono">${r[2]}</span>`,pill(r[3])]})))}`;
V.chain.after=()=>{$('#faucet').onclick=()=>{if(needAuth())return;$('#faucet').disabled=true;$('#faucet').textContent='Sending…';setTimeout(()=>{toast('1,000 mUSDC sent to '+user.address);$('#faucet').textContent='Sent today'},1000)};
 $('#vfy').onclick=()=>{if(needAuth())return;if(user.role!=='ADMIN'){toast('Admin only. Switch your role on the Profile page.');return}toast('Deployed bytecode matches the contracts')}};

/* audit */
V.audit=()=>head('Audit log','Every change made through the API, and who made it.')+(user?.role==='ADMIN'?table([['Action'],['Entity'],['Actor'],['When']],AU.map(a=>({o:a,c:[`<span class="mono">${a[0]}</span>`,`${human(a[1])} ${esc(a[2])}`,`<span class="mono">${a[3]}</span>`,fd(a[4])]}))):`<div class="card empty rv"><p style="margin-bottom:14px">The audit log is for admins.</p>${user?'<a class="btn" href="#profile">Change role on Profile</a>':'<button class="btn pri" id="ain">Sign in with wallet</button>'}</div>`);
V.audit.after=()=>{$('#ain')&&($('#ain').onclick=openSignIn)};

/* profile */
V.profile=()=>head('Profile','Your wallet identity, role and the projects you maintain.')+(user?`<div class="grid h2c">${card('Account',kv([['Wallet',`<span class="mono">${user.address}</span>`],['Role',pill(user.role)],['Signed in with','Wallet signature']])+`<div style="margin-top:14px">${field('Display name',`<input id="dn" value="${esc(user.name)}">`)}<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" id="savep">Save</button><button class="btn sm" id="out">Sign out</button></div></div>`)}
 ${card('Role',`<p class="muted" style="margin-bottom:12px">In this prototype you can switch roles. Admins can expire overdue commitments, re-verify deployments, read the audit log and change other users' roles.</p>${sel_('role',['USER','ADMIN'],user.role,'Role')}`)}
 ${card('Projects you maintain',`<ul class="feed">${P.filter(p=>p.maint.includes(user.address)).map(p=>`<li>${plink(p.id)}<small>${p.maint[0]===user.address?'Owner':'Maintainer'}</small></li>`).join('')||'<li class="muted">None</li>'}</ul>`)}</div>`:`<div class="card empty rv"><p style="margin-bottom:14px">Sign in with your wallet to see your profile.</p><button class="btn pri" id="pin">Sign in with wallet</button></div>`);
V.profile.after=()=>{if(!user){$('#pin').onclick=openSignIn;return}$('#savep').onclick=()=>{user.name=$('#dn').value;toast('Profile saved')};$('#out').onclick=()=>{user=null;toast('Signed out');render()};$('#role').onchange=e=>{user.role=e.target.value;toast('Role set to '+human(user.role));render()}};

/* ================= LANDING ================= */
const STEPS=[['Register projects','Projects and their dependencies go into the registry. Each one links to a GitHub repository and names its maintainers.','POST /projects\nPOST /dependencies',5,'<div class="r"><b>Registry</b><span class="muted">3 projects</span></div><div class="r"><span>tinyhttp-core</span><span class="mono muted">NPM</span></div><div class="r"><span>nexora-app</span><span class="mono muted">depends ^4.2</span></div>'],
 ['Write a commitment','The downstream project writes WHEN, IF and THEN: the upstream event to watch, the approvals needed, and the money to release.','WHEN tinyhttp-core BREAKING_CHANGE\nIF   2 approvals in 30 days\nTHEN release 4,000 mUSDC',30,'<div class="r"><span class="hot">WHEN</span><span>breaking change upstream</span></div><div class="r"><span class="hot">IF</span><span>2 approvals · 30 days</span></div><div class="r"><span class="hot">THEN</span><span class="mono">4,000 mUSDC</span></div>'],
 ['Lock it in escrow','The sponsor deposits tokens into EscrowManager on Polygon Amoy, and the commitment is registered in CommitmentRegistry.','EscrowManager.deposit(id, 4000)',55,'<div class="r"><b>Escrow</b><span class="ok">Funded</span></div><div class="r"><span class="mono">4,000 / 4,000 mUSDC</span></div><div class="bar" style="margin-top:6px"><i style="width:100%;transition:none"></i></div>'],
 ['An upstream event lands','A release, breaking change or security advisory is detected and checked against GitHub before anything triggers on-chain.','BREAKING_CHANGE 4.9.1 → 5.0.0\nverification: VERIFIED',80,'<div class="r"><b>tinyhttp-core 5.0.0</b><span class="hot">Breaking</span></div><div class="r"><span>Checked on GitHub</span><span class="ok">Verified</span></div>'],
 ['Migrate and get approved','The downstream team opens a migration PR. Upstream maintainers approve it and sign an EIP-712 release.','PR #431 · approvals 2 / 2',100,'<div class="r"><b>PR #431</b><span class="ok">Approved</span></div><div class="r"><span class="mono">0x8a1c…44e0</span><span class="ok">✓</span></div><div class="r"><span class="mono">0x2d6f…c011</span><span class="ok">✓</span></div>'],
 ['Money moves, chain reacts','The relayer releases the milestone. A Migration completed event goes downstream and can trigger the next commitment.','Released 4,000 mUSDC\nemit MIGRATION_COMPLETED',119,'<div class="r"><b>Released</b><span class="mono">4,000 mUSDC</span></div><div class="r"><span>Next: ledgerly</span><span class="hot">Triggered</span></div>']];
const FR=240,frames=new Array(FR);let loaded=0,lastF=-1,vcur=0,vraf=0;

/* isometric card illustrations; layers move at different speeds as cards slide */
const iso=(cx,cy,s,c=['#ffffff','#e6e0fb','#d2ebf3'],sw=1.1)=>{const h=s*.866;return`<g stroke="#7d78c4" stroke-opacity=".45" stroke-width="${sw}" stroke-linejoin="round"><path fill="${c[1]}" d="M${cx-h} ${cy}L${cx} ${cy+s*.5}L${cx} ${cy+s*1.5}L${cx-h} ${cy+s}Z"/><path fill="${c[2]}" d="M${cx} ${cy+s*.5}L${cx+h} ${cy}L${cx+h} ${cy+s}L${cx} ${cy+s*1.5}Z"/><path fill="${c[0]}" d="M${cx} ${cy-s*.5}L${cx+h} ${cy}L${cx} ${cy+s*.5}L${cx-h} ${cy}Z"/></g>`};
const HOT=['#ffe3ee','#ffbdd5','#f79bbf'],INK=['#f1eeff','#c9c2f3','#b3abea'],MINT=['#eef9f4','#c4e9da','#a6dcc6'];
const tag=(x,y,t,hot)=>`<g><rect x="${x}" y="${y-13}" width="${t.length*6.6+18}" height="22" rx="11" fill="${hot?'#ff2e7e':'#fff'}" stroke="${hot?'#ff2e7e':'#06222e'}" stroke-opacity=".35"/><text x="${x+9}" y="${y+2}" font-family="Inter,sans-serif" font-size="11" font-weight="600" fill="${hot?'#fff':'#06222e'}">${t}</text></g>`;
const bg=i=>{let g=`<defs><linearGradient id="bg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efe9fd"/><stop offset=".55" stop-color="#e6f4f9"/><stop offset="1" stop-color="#d7eef6"/></linearGradient></defs><rect width="440" height="260" fill="url(#bg${i})"/><g class="lay" data-d="18" stroke="#06222e" stroke-opacity=".07">`;
 for(let k=-12;k<24;k++){g+=`<path d="M${k*40} 0l${260*1.73} 260M${k*40} 260l${260*1.73} -260"/>`}
 g+='</g><g class="lay" data-d="40">';for(let k=0;k<22;k++){const x=(k*97+i*53)%460-10,y=(k*61+i*29)%250+5;g+=k%3?`<circle cx="${x}" cy="${y}" r="${1+k%3}" fill="#7a5cff" opacity=".35"/>`:iso(x,y,5,['#fff','#cdb9ff','#a9dbe8'],.6)}return g+'</g>'};
const SCENES=[
 ()=>`<g class="lay" data-d="70">${iso(110,150,34)}${iso(110,116,34)}${iso(200,165,34,INK)}${iso(200,131,34)}${iso(200,97,34)}${iso(290,150,34,HOT)}</g><g class="lay" data-d="110" stroke="#06222e" stroke-width="1.4" fill="none" stroke-dasharray="4 4"><path d="M110 99Q155 60 200 80"/><path d="M200 80Q245 60 290 133"/></g><g class="lay" data-d="130">${tag(54,70,'cryptkit')}${tag(160,48,'tinyhttp-core')}${tag(268,112,'nexora-app',1)}</g>`,
 ()=>`<g class="lay" data-d="60">${iso(300,120,40,INK)}${iso(300,80,40)}</g><g class="lay" data-d="110"><g transform="translate(60 52) skewY(-8)"><rect width="190" height="150" rx="12" fill="#fff" stroke="#06222e" stroke-opacity=".4"/>${[['WHEN','breaking change'],['IF','2 approvals · 30d'],['THEN','4,000 mUSDC']].map(([a,b],k)=>`<text x="16" y="${38+k*40}" font-family="Space Grotesk,sans-serif" font-size="13" font-weight="700" fill="#ff2e7e">${a}</text><text x="70" y="${38+k*40}" font-family="Inter,sans-serif" font-size="11.5" fill="#06222e">${b}</text><line x1="16" x2="174" y1="${50+k*40}" y2="${50+k*40}" stroke="#06222e" stroke-opacity=".12"/>`).join('')}</g></g>`,
 ()=>`<g class="lay" data-d="60">${iso(220,78,62,['#ffffff','#e1d9fb','#c9e6f1'],1.3)}<g transform="translate(250 150)"><rect x="-14" y="-4" width="28" height="24" rx="4" fill="#9d97de"/><path d="M-8 -4v-8a8 8 0 0116 0v8" fill="none" stroke="#9d97de" stroke-width="4"/><circle cy="7" r="3" fill="#fff"/></g></g><g class="lay" data-d="120">${[0,1,2,3].map(k=>`<ellipse cx="${92}" cy="${190-k*9}" rx="26" ry="9" fill="#ffd26a" stroke="#8a5200" stroke-opacity=".6"/>`).join('')}<path d="M122 160Q150 140 168 132" stroke="#ff2e7e" stroke-width="2" fill="none" stroke-dasharray="5 5"/>${tag(52,60,'4,000 mUSDC',1)}</g>`,
 ()=>`<g class="lay" data-d="60">${iso(150,110,40)}${iso(290,120,40)}</g><g class="lay" data-d="95"><g transform="rotate(-14 220 100)">${iso(220,58,40,HOT,1.6)}</g><path d="M222 20l-14 30h14l-10 28 26-38h-15l10-20z" fill="#ffd26a" stroke="#06222e" stroke-opacity=".6"/></g><g class="lay" data-d="130">${tag(250,40,'5.0.0 · breaking',1)}${tag(60,206,'checked on GitHub')}</g>`,
 ()=>`<g class="lay" data-d="60">${iso(130,110,40)}${iso(300,110,40)}</g><g class="lay" data-d="100" fill="none" stroke="#06222e" stroke-width="2"><circle cx="130" cy="70" r="15" fill="#fff"/><circle cx="300" cy="70" r="15" fill="#fff"/><path d="M123 70l5 5 9-10M293 70l5 5 9-10" stroke="#11795a" stroke-width="2.6"/><path d="M180 205V150M180 150Q180 125 215 115M250 205V160Q250 135 215 115" stroke-opacity=".6"/><circle cx="180" cy="205" r="6" fill="#fff"/><circle cx="250" cy="205" r="6" fill="#fff"/><circle cx="215" cy="115" r="7" fill="#ff2e7e" stroke="#ff2e7e"/></g><g class="lay" data-d="130">${tag(232,196,'PR #431 merged')}</g>`,
 ()=>`<g class="lay" data-d="55">${iso(110,100,50,INK,1.4)}${iso(270,70,24,MINT)}${iso(330,120,24,MINT)}${iso(270,170,24,MINT)}</g><g class="lay" data-d="95" fill="none" stroke="#ff2e7e" stroke-width="2.2" stroke-dasharray="6 6"><path d="M155 120Q210 80 250 88"/><path d="M155 128Q240 120 310 135"/><path d="M155 136Q210 175 250 185"/></g><g class="lay" data-d="130">${[[200,96],[232,124],[205,166]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="4.5" fill="#ffd26a" stroke="#8a5200" stroke-opacity=".6"/>`).join('')}${tag(60,40,'Released',1)}</g>`];
const SCENE=i=>`<svg viewBox="0 0 440 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${bg(i)}<g transform="translate(-20 0)">${SCENES[i]()}</g></svg>`;
function buildLanding(){
 const inEsc=ES.filter(r=>r.status==='CONFIRMED').reduce((a,r)=>a+(r.type==='DEPOSIT'?r.amt:-r.amt),0);
 $('#hstats').innerHTML=[['Projects',P.length,''],['Dependencies',D.length,''],['mUSDC in escrow',inEsc,''],['mUSDC paid out',ES.filter(r=>r.type==='RELEASE').reduce((a,r)=>a+r.amt,0),'']].map(([l,v,s])=>`<div><b data-count="${v}" data-suf="${s}">0</b><span>${l}</span></div>`).join('');
 // video frames
 const order=[];[16,8,4,2,1].forEach(st=>{for(let i=0;i<FR;i+=st)if(!order.includes(i))order.push(i)});
 let q=0;const next=()=>{if(q>=order.length)return;const i=order[q++];const im=new Image();im.decoding='async';
  im.onload=im.onerror=()=>{loaded++;$('#vpbar').style.width=loaded/FR*100+'%';$('#vplabel').textContent=loaded<FR?`Loading intro ${Math.round(loaded/FR*100)}%`:'Intro';if(i===0||loaded%16===0||loaded===FR)drawFrame(true);next()};
  im.src=`frames/f${String(i).padStart(3,'0')}.webp`;frames[i]=im};
 for(let k=0;k<6;k++)next();
 // break diagram
 const N=[['up',310,70,'tinyhttp-core'],['a',110,250,'nexora-app'],['b',310,250,'ledgerly'],['c',510,250,'orbit-cli']];
 let g=N.slice(1).map(([id,x,y])=>`<path class="e" id="be-${id}" d="M310 92C310 170,${x} 160,${x} 228"/>`).join('');
 g+=N.slice(1).map(([id,x])=>`<path class="pay" id="bp-${id}" d="M310 430C310 360,${x} 350,${x} 272" opacity="0"/>`).join('');
 g+=N.map(([id,x,y,t])=>`<g class="n" id="bn-${id}"><rect x="${x-82}" y="${y-22}" width="164" height="44" rx="22"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text></g>`).join('');
 g+=`<g class="vault" id="bvault" opacity="0"><rect x="200" y="410" width="220" height="56" rx="14"/><text x="310" y="444" text-anchor="middle" id="bamt">Escrow · 0 mUSDC</text></g><text id="bver" x="410" y="76" font-size="13" font-weight="600" fill="#c0262d" opacity="0">5.0.0 · breaking</text>`;
 $('#brkSvg').innerHTML=g;
 $$('#brkSvg .e').forEach(p=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.dataset.l=L});
 // cards
 $('#track').innerHTML=STEPS.map((s,i)=>`<article class="scard" id="sc${i}"><img class="cardimg" src="cards/s${i+1}.webp" width="708" height="346" alt="Step ${i+1} of 6: ${s[0]}" decoding="async"></article>`).join('');
 $('#fgrid').innerHTML=[['projects','Registry','Projects, maintainers and dependencies.','projects'],['graph','Dependency graph','A left-to-right map of who depends on whom.','graph'],['commitments','Commitment studio','Write WHEN / IF / THEN funding agreements.','commitments'],['escrow','Escrow ledger','Deposits, releases and refunds on-chain.','escrow'],['risk','Risk radar','An explainable 0–100 risk score per project.','risk'],['simulator','What-if simulator','See how far an incident would spread.','simulator'],['events','Event monitor','Verified upstream releases and incidents.','events'],['migrations','Migrations and reviews','PRs, approvals and EIP-712 releases.','migrations'],['executions','Execution explorer','Payouts and chain reactions.','executions']].map(([i,t,d,h])=>`<a class="fcard rv" href="#${h}">${ic(i)}<h3>${t}</h3><p>${d}</p></a>`).join('');
}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const ready=i=>{const m=frames[i];return m&&m.complete&&m.naturalWidth>0};
const near=(f,dir)=>{for(let d=0;d<FR;d++){const a=f-d*dir;if(a>=0&&a<FR&&ready(a))return a;const b=f+d*dir;if(b>=0&&b<FR&&ready(b))return b}return -1};
function drawFrame(force){const c=$('#vcan');const fp=(reduce?1:vcur)*(FR-1);if(!force&&Math.abs(fp-lastF)<.02&&c.width===Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1)))return;
 const a=near(Math.floor(fp),1);if(a<0)return;let b=near(Math.min(FR-1,Math.floor(fp)+1),-1);if(b<a)b=a;lastF=fp;
 const W=c.clientWidth,H=c.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
 const x=c.getContext('2d');x.imageSmoothingQuality='high';const A=frames[a],s=Math.max(W/A.naturalWidth,H/A.naturalHeight)*1.04,dw=A.naturalWidth*s,dh=A.naturalHeight*s,ox=W>760?W*.12:0,X=(W-dw)/2+ox,Y=(H-dh)/2;
 x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=1;x.drawImage(A,X,Y,dw,dh);
 const t=b>a?(fp-a)/(b-a):0;if(t>.01){x.globalAlpha=Math.min(1,t);x.drawImage(frames[b],X,Y,dw,dh);x.globalAlpha=1}}
function vtick(){const tgt=reduce?1:prog($('#intro'));const d=tgt-vcur;vcur=Math.abs(d)<.0004?tgt:vcur+d*.12;drawFrame();vraf=Math.abs(tgt-vcur)>0?requestAnimationFrame(vtick):0}
const seg=(k,a,b)=>clamp((k-a)/(b-a));
function onScroll(){const se=document.scrollingElement,max=se.scrollHeight-innerHeight;$('#prog').style.width=(max>0?se.scrollTop/max*100:0)+'%';
 if(!document.body.classList.contains('is-land'))return;
 // intro
 const ik=reduce?0:prog($('#intro'));if(!vraf)vraf=requestAnimationFrame(vtick);
 const t0=1-seg(ik,.05,.18);$('#itxt').style.opacity=t0;$('#itxt').style.transform=(innerWidth>760?'translateY(-50%) ':'')+`translateY(${-(1-t0)*40}px)`;$('#itxt').style.pointerEvents=t0>.5?'auto':'none';
 [[.2,.42],[.46,.68],[.72,1.01]].forEach(([a,b],i)=>{const k=Math.min(seg(ik,a,a+.06),1-seg(ik,b-.06,b));const el=$('#cap'+i);el.style.opacity=k;el.style.transform=(innerWidth>760?'translateY(-50%) ':'')+`translateY(${(1-k)*30}px)`});
 $('#hint').style.opacity=1-seg(ik,0,.06);
 // break diagram
 const bk=prog($('#brk')),ph=Math.min(3,Math.floor(bk*4));$$('.brk .ph').forEach((e,i)=>e.classList.toggle('on',reduce?i===3:i===ph));
 const draw=seg(bk,0,.2),brk=seg(bk,.27,.42),pay=seg(bk,.52,.72),fix=seg(bk,.78,.9);
 $$('#brkSvg .e').forEach((p,i)=>{const L=+p.dataset.l;p.style.strokeDashoffset=reduce?0:L*(1-clamp(draw*1.3-i*.15));const broken=brk>i*.3&&fix<1;p.style.stroke=broken?'#c0262d':'#06222e';p.style.strokeDasharray=broken?'8 10':L});
 $('#bn-up').setAttribute('class','n'+(brk>0&&fix<1?' bad':''));$('#bver').setAttribute('opacity',brk>0&&fix<1?1:0);
 ['a','b','c'].forEach((id,i)=>{$('#bn-'+id).setAttribute('class','n'+(fix>=1?' good':brk>i*.3+.05?' bad':''));const pp=$('#bp-'+id);pp.setAttribute('opacity',pay>i*.2?1:0);pp.style.strokeDashoffset=-bk*900});
 $('#bvault').setAttribute('opacity',reduce?1:seg(bk,.48,.55));$('#bamt').textContent=`Escrow · ${fmt(Math.round(seg(bk,.5,.7)*12000/100)*100)} mUSDC`+(fix>=1?' released':'');
 // cards
 const ck=reduce?0:prog($('#how')),tr=$('#track'),over=Math.max(0,tr.scrollWidth-innerWidth);tr.style.transform=`translateX(${-over*seg(ck,.04,.96)}px)`;
 let cur=0,best=1e9;$$('.scard').forEach((c,i)=>{const r=c.getBoundingClientRect(),cx=r.left+r.width/2,d=cx-innerWidth/2;if(Math.abs(d)<best){best=Math.abs(d);cur=i}c.querySelectorAll('.lay').forEach(l=>l.style.transform=`translateX(${(-d/innerWidth)*+l.dataset.d}px)`)});
 $$('.scard').forEach((c,i)=>c.classList.toggle('cur',i===cur));
 const cw=$('#crail').clientWidth;if(cw){const xs=i=>8+i*(cw-16)/5;$('#crail').innerHTML=`<line x1="${xs(0)}" x2="${xs(5)}" y1="8" y2="8" stroke="#c9dde5" stroke-width="2"/><line x1="${xs(0)}" x2="${xs(0)+(xs(5)-xs(0))*seg(ck,.04,.96)}" y1="8" y2="8" stroke="#06222e" stroke-width="2"/>`+STEPS.map((s,i)=>`<text x="${xs(i)}" y="27" text-anchor="${i?i===5?'end':'middle':'start'}" class="${i<=cur?'on':''}">${['Register','Commit','Escrow','Event','Approve','Release'][i]}</text>`).join('')}
 const at=el=>{const r=el.getBoundingClientRect();return r.top<innerHeight*.5&&r.bottom>innerHeight*.5};
 $('#lstep').textContent=at($('#intro'))?'Intro':at($('#brk'))?`Why it matters · ${ph+1} of 4`:at($('#how'))?`How it works · ${cur+1} of 6`:'Features'}

/* ================= shell ================= */
/* ===== added from the latest backend: repository verification, GitHub webhooks, version-aware impact, journeys, retry, health ===== */
D.push(...[['p7','p12','RUNTIME','^5.0'],['p11','p12','RUNTIME','^2.0']].map((d,i)=>({id:'d'+(D.length+i+1),up:d[0],down:d[1],type:d[2],range:d[3]})));
const H=s=>'0x'+Array.from({length:8},(_,i)=>(String(s).split('').reduce((a,c)=>(Math.imul(a,33)+c.charCodeAt(0))>>>0,5381+i*7919)>>>0).toString(16).padStart(8,'0')).join('');
const full=tx=>{if(!tx)return null;const[a,b='']=tx.split('…');return a+H(tx).slice(2).slice(0,66-a.length-b.length)+b};
const REPO={p1:['FOUND',false,'VERIFIED','SIGNED_WEBHOOK'],p2:['FOUND',false,'UNVERIFIED',null],p3:['NOT_FOUND',null,'UNVERIFIED',null],p4:['FOUND',false,'VERIFIED','SIGNED_WEBHOOK'],p5:['FOUND',false,'VERIFIED','REPOSITORY_FILE'],p6:['FOUND',true,'UNVERIFIED',null],p7:['FOUND',false,'VERIFIED','SIGNED_WEBHOOK'],p8:['FOUND',false,'VERIFIED','REPOSITORY_FILE'],p9:['UNAVAILABLE',null,'UNVERIFIED',null],p10:['FOUND',false,'UNVERIFIED',null],p11:['FOUND',false,'VERIFIED','REPOSITORY_FILE'],p12:['FOUND',false,'VERIFIED','SIGNED_WEBHOOK'],p13:['FOUND',true,'VERIFIED','SIGNED_WEBHOOK']};
P.forEach((p,i)=>{const r=REPO[p.id];Object.assign(p,{rs:r[0],priv:r[1],own:r[2],om:r[3],ghid:r[0]==='FOUND'?48213377+i*91731:null,branch:'main',ghArch:p.status==='ARCHIVED',checked:ago(i%5+1),sv:1,dl:[]})});
[['p4','ping','PROCESSED','pong',ago(42)],['p4','release','PROCESSED','Created event: cryptkit 6.0.0',ago(38)],['p4','release','DUPLICATE','Redelivery of a processed delivery',ago(38)],['p7','release','IGNORED','Draft release, not published',ago(13)],['p7','release','PROCESSED','Created event: tinyhttp-core 5.0',ago(11)],['p1','repository_advisory','FAILED','GitHub API timed out; processed again on redelivery',ago(2)],['p1','release','PROCESSED','Created event: openssl-wasm 3.2.0',ago(1)],['p13','ping','PROCESSED','pong',ago(30)],['p12','ping','PROCESSED','pong',ago(25)],['p8','repository_advisory','PROCESSED','Matched existing event GHSA-7x2q',ago(15)]]
 .forEach((w,i)=>P.find(x=>x.id===w[0]).dl.unshift({id:(0x7c1e0f20+i*0x1b2d3).toString(16)+'-'+(0x4000+i*17).toString(16)+'-4e1a-9c3f-'+(0x51ab03c4e+i*977).toString(16),ev:w[1],st:w[2],detail:w[3],att:w[2]==='FAILED'?2:1,at:w[4]}));
Object.assign(E[0],{via:'WEBHOOK'});Object.assign(E[1],{via:'WEBHOOK'});Object.assign(E[2],{via:'WEBHOOK'});Object.assign(E[3],{via:'FORM'});Object.assign(E[4],{via:'ENGINE'});Object.assign(E[5],{via:'WEBHOOK'});Object.assign(E[6],{via:'FORM',src:'GITHUB'});
E.push({id:'e8',proj:'p6',type:'BREAKING_CHANGE',sev:'HIGH',src:'SIMULATED',via:'FORM',status:'PROCESSED',title:'fastqueue 3.0 dry run (demonstration)',ver:'3.0.0',prev:'2.4.1',vs:null,at:ago(4)});
C.push({id:'c9',title:'orbit-cli follow-on after nexora-app migration',sponsor:'p12',up:'p11',down:'p12',dep:'d19',status:'TRIGGERED',trig:'MIGRATION_COMPLETED',sev:null,major:false,appr:1,days:21,full:true,amt:1200,funded:1200,fs:'FUNDED',onchain:'TRIGGERED',oid:16,tx:'0xc5d18e2a94f7…3b60',created:ago(20),parent:['c1',1],tbp:{tx:'0x7d40b2c8e19a…44f1',block:14302418,at:ago(5)},ms:ms(['Adopt nexora-app 2.1'],[1200],['OPEN'])});
ES.push({id:'r12',c:'c9',type:'DEPOSIT',status:'CONFIRMED',amt:1200,at:ago(19),tx:'0x6be1f0c3…a93d',block:14300871});
X.push({id:'x5',c:'c2',pr:'m2',ms:0,status:'FAILED',amt:2500,tx:'0x3f0c92aa51d7…e06b',block:14304990,at:ago(1),reverted:true,retriedAs:'x3',err:'The release transaction reverted on-chain: EscrowManager was paused in the same block. Nothing was paid.'});
GRP.ok+=' FOUND UNAFFECTED';GRP.warn+=' UNKNOWN AFFECTED';GRP.bad+=' NOT_FOUND';
/* Chain details shown in the demo and journey come only from the API: each commitment node of GET /commitments/:id/journey (network, transactions) and GET /chain/config. */
let DEMOCF=null;
const jWalk=(n,f)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(x=>jWalk(x,f));return}if(n.kind==='commitment')f(n);for(const k in n)if(n[k]&&typeof n[k]==='object')jWalk(n[k],f)};
const applyJ=j=>jWalk(j,n=>{const c=C.find(x=>x.id===n.id);if(!c)return;c.net=n.network||null;const t=(n.transactions||[]).filter(x=>x.kind==='TRIGGER_BY_PARENT'&&x.status==='CONFIRMED'&&x.txHash).pop();c.tbp=t?{tx:t.txHash,block:t.blockNumber!=null?Number(t.blockNumber):null,at:D8(t.confirmedAt||t.createdAt)}:null});
const NETOF=c=>c&&c.net?`${esc(c.net.name)} · chain ${c.net.chainId}`:'Not on-chain yet';
const demoCid=()=>{const opts=setOff();if(!opts.length)return null;const q=(location.hash.match(/c=([w-]+)/)||[])[1];return opts.some(c=>c.id===q)?q:(opts.find(c=>c.parent)||opts[0]).id};
const prov=e=>e.src==='GITHUB'?(e.vs==='VERIFIED'?'GITHUB_VERIFIED':e.vs==='FAILED'?'GITHUB_VERIFICATION_FAILED':'GITHUB_UNVERIFIED'):e.src;
const PROV={GITHUB_VERIFIED:['GitHub-verified','ok'],GITHUB_UNVERIFIED:['GitHub · not verified yet','warn'],GITHUB_VERIFICATION_FAILED:['GitHub · verification failed','bad'],MANUAL:['Manual entry','n'],SIMULATED:['Simulated (demo)','warn'],CHAIN_REACTION:['Chain reaction','info'],ONCHAIN:['On-chain','ok']};
const pb=k=>`<span class="pill p-${PROV[k][1]}">${PROV[k][0]}</span>`;
const VIA={WEBHOOK:'Signed GitHub webhook',FORM:'Maintainer form',ENGINE:'Chain Reaction Engine'};
const hash=h=>{if(!h)return'<span class="muted">—</span>';const u=NexoraWallet.explorerTx(CHAINCFG,h)||NexoraWallet.explorerAddress(CHAINCFG,h);return u?`<a class="hash" href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="Open in the block explorer">${esc(h)}</a>`:`<span class="hash">${esc(h)}</span>`};
const secretOf=p=>'whsec_'+H(p.id+':v'+p.sv).slice(2,42);
/* version-aware impact (simplified port of backend/src/modules/dependencies/version-impact.ts) */
const semv=v=>{const m=String(v||'').match(/^(\d+)\.(\d+)\.(\d+)/);return m?m.slice(1).map(Number):null};
const admits=(r,maj)=>{r=String(r).trim();let m;if(r==='*'||r==='x')return true;if(m=r.match(/^[\^~]?(\d+)(\.\d+)?(\.\d+)?$/))return +m[1]===maj;if(m=r.match(/^>=\s*(\d+)/))return maj>=+m[1];return null};
function impactOf(e){const nv=semv(e.ver),pv=semv(e.prev),rows=[];
 D.filter(d=>d.up===e.proj).forEach(d=>{let v,why;
  if(['DEPRECATION','MAINTAINER_ABANDONMENT'].includes(e.type)){v='AFFECTED';why=`A ${human(e.type).toLowerCase()} affects every dependent.`}
  else if(!nv){v='UNKNOWN';why='The release has no semver version; assumed affected.'}
  else if(pv&&nv[0]>pv[0]){const o=admits(d.range,pv[0]),n=admits(d.range,nv[0]);
   if(o===null){v='UNKNOWN';why=`${d.range} is not a semver range; assumed affected.`}else if(o){v='AFFECTED';why=`${d.range} still admits ${pv[0]}.x, so moving to ${nv[0]}.x needs a migration.`}else if(n){v='UNAFFECTED';why=`${d.range} already targets ${nv[0]}.x.`}else{v='UNAFFECTED';why=`${d.range} admits neither ${pv[0]}.x nor ${nv[0]}.x.`}}
  else{const a=admits(d.range,nv[0]);if(a===null){v='UNKNOWN';why=`${d.range} is not a semver range; assumed affected.`}else if(a){v='AFFECTED';why=`${d.range} admits ${e.ver}.`}else{v='UNAFFECTED';why=`${d.range} is pinned to another major line.`}}
  rows.push({p:d.down,v,why,range:d.range,via:null})});
 const seen=new Set(rows.map(r=>r.p));let fr=rows.filter(r=>r.v!=='UNAFFECTED').map(r=>r.p);
 while(fr.length){const nx=[];fr.forEach(pid=>D.filter(d=>d.up===pid).forEach(d=>{if(seen.has(d.down))return;seen.add(d.down);rows.push({p:d.down,v:'AFFECTED',why:`Depends on ${pn(pid)}, which is affected.`,range:null,via:pid});nx.push(d.down)}));fr=nx}
 return rows}
const verdict=v=>v==='UNKNOWN'?'<span class="pill p-warn">Assumed affected</span>':pill(v);
let impactTable=e=>{const r=impactOf(e);return r.length?`<div class="tw"><table class="stack"><thead><tr><th>Project</th><th>Verdict</th><th>Range or path</th><th>Reason</th></tr></thead><tbody>${r.map(x=>`<tr><td>${plink(x.p)}</td><td>${verdict(x.v)}</td><td class="mono">${x.range?esc(x.range):'via '+esc(pn(x.via))}</td><td style="font-size:13px">${esc(x.why)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No project depends on this one.</p>'};
/* journeys (GET /commitments/:id/journey) */
let rootOf=c=>c.parent?rootOf(C.find(x=>x.id===c.parent[0])):E.find(e=>e.id===c.rootEv)||null;
const fund=c=>{const r=ES.filter(x=>x.c===c.id&&x.status==='CONFIRMED'),s=t=>r.filter(x=>x.type===t).reduce((a,x)=>a+x.amt,0);const d=s('DEPOSIT'),rl=s('RELEASE'),rf=s('REFUND');return{d,rl,rf,h:d-rl-rf}};
const kids=(c,x)=>C.filter(k=>k.parent&&k.parent[0]===c.id&&k.parent[1]===x.ms);
const setOff=()=>C.filter(c=>c.parent||(rootOf(c)&&!['ACTIVE','DRAFT','CANCELLED'].includes(c.status)));
const stat4=f=>`<div class="stats4">${[['Deposited',f.d],['Released',f.rl],['Refunded',f.rf],['Held',f.h]].map(([k,v])=>`<div><small>${k}</small>${money(v)}</div>`).join('')}</div>`;
function jCommit(c,focus){const f=fund(c),prs=PR.filter(m=>m.c===c.id),xs=X.filter(x=>x.c===c.id);
 const txs=[['REGISTER',c.tx,c.created],...ES.filter(r=>r.c===c.id&&r.status==='CONFIRMED').map(r=>[r.type,r.tx,r.at]),...xs.filter(x=>x.tx).map(x=>[x.status==='FAILED'?'RELEASE (reverted)':'RELEASE',x.tx,x.at])].concat(c.tbp?[['TRIGGER_BY_PARENT',c.tbp.tx,c.tbp.at]]:[]).filter(t=>t[1]);
 return`<div class="jn${focus===c.id?' focus':''}"><div class="card rv"><div class="jk">${c.parent?'Commitment set off by a parent payment':'Commitment triggered by the event'}${focus===c.id?' · this commitment':''}</div>
 <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0"><a href="#commitment-${c.id}">${esc(c.title)}</a></h3><span style="display:flex;gap:6px;flex-wrap:wrap">${pill(c.status)}<span class="pill p-n">${NETOF(c)}</span></span></div>
 <p class="muted" style="font-size:13px;margin:4px 0 0">${plink(c.sponsor)} pays ${plink(c.down)} to migrate off ${plink(c.up)} · ${money(c.amt)} in ${c.ms.length} milestone${c.ms.length>1?'s':''}</p>
 ${stat4(f)}
 <div class="grid h2c"><div><div class="jk">Milestones</div><ul class="feed">${c.ms.map(m=>`<li><span>${m.index+1}. ${esc(m.title)}</span><span style="display:flex;gap:6px;align-items:center">${money(m.amount)} ${pill(m.status)}</span></li>`).join('')}</ul></div>
 <div><div class="jk">Migration and approvals</div>${prs.length?`<ul class="feed">${prs.map(m=>{const ok=m.ap.filter(a=>a[2]==='APPROVE').length;return`<li><div><a href="#migration-${m.id}">PR #${m.num}</a> ${m.meta==='FETCHED'&&m.merged?'<span class="pill p-ok">Merged (GitHub)</span>':''}<br><small>${ok} of ${c.appr} approvals${ok?' · EIP-712 signed':''}</small></div>${pill(m.review)}</li>`}).join('')}</ul>`:'<p class="muted" style="font-size:13px">No PR submitted yet.</p>'}</div></div>
 <div class="jk" style="margin-top:12px">Transactions</div><ul class="feed">${txs.map(t=>`<li><div><span class="mono" style="font-size:12px">${t[0]}</span><br>${hash(full(t[1]))}</div><small>${fd(t[2])}</small></li>`).join('')||'<li class="muted">None</li>'}</ul></div>
 ${xs.filter(x=>x.status==='CONFIRMED'&&x.react).map(x=>{const r=E.find(e=>e.id===x.react);return`<div class="jn ev"><div class="card rv"><div class="jk">Reaction event · milestone ${x.ms+1} payment confirmed</div><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><a href="#event-${r.id}">${esc(r.title)}</a>${pb(prov(r))}</div><small class="muted">Released ${money(x.amt)} · ${hash(full(x.tx))}</small></div>${kids(c,x).map(k=>jCommit(k,focus)).join('')||'<p class="muted" style="margin:0 0 12px 26px;font-size:13px">No commitment was waiting on this payment.</p>'}</div>`}).join('')}</div>`}
V.journey=id=>{const c=C.find(x=>x.id===id)||C[0];const r=rootOf(c);let top=c;while(top.parent)top=C.find(x=>x.id===top.parent[0]);
 const roots=r?C.filter(x=>!x.parent&&rootOf(x)===r&&!['ACTIVE','DRAFT','CANCELLED'].includes(x.status)):[top];if(!roots.includes(top))roots.push(top);
 const imp=r?impactOf(r):[];
 return head('Chain of consequences','Everything this commitment belongs to, from the upstream event to the commitments its payments set off. Read-only, from stored records.',`<a class="btn" href="#demo?c=${c.id}">Open as guided demo</a>`,`<a href="#commitments">Commitment studio</a> / <a href="#commitment-${c.id}">${esc(c.title)}</a> / Journey`)+
 `<div class="jflow">${r?`<div class="jn ev"><div class="card rv"><div class="jk">Upstream event · root of the chain</div><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0"><a href="#event-${r.id}">${esc(r.title)}</a></h3>${pb(prov(r))}</div>
 <div class="grid h2c" style="margin-top:10px">${kv([['Project',plink(r.proj)],['Version',`<span class="mono">${esc(r.prev||'?')} → ${esc(r.ver)}</span>`],['Type',human(r.type)],['Severity',pill(r.sev)]])}${kv([['Arrived via',VIA[r.via]||'—'],['Verification',r.vs?pill(r.vs):'<span class="muted">Not applicable</span>'],['Recorded',fd(r.at)],['Affected',imp.filter(x=>x.v!=='UNAFFECTED').length+' of '+imp.length+' dependents']])}</div>
 <details style="margin-top:10px"><summary>Version-aware impact</summary>${impactTable(r)}</details></div>`:`<div><div class="note rv" style="margin-bottom:12px">No upstream event has triggered this commitment yet.</div>`}
 ${roots.map(x=>jCommit(x,c.id)).join('')}</div></div>`};
/* guided demo (/demo): read-only six-step walkthrough */
let dstep=0;
function demoModel(cid){const focus=C.find(x=>x.id===cid);const r=rootOf(focus);let b=focus;while(b.parent)b=C.find(x=>x.id===b.parent[0]);const ch=focus.parent?focus:null;
 const f=fund(b),deps=ES.filter(x=>x.c===b.id&&x.type==='DEPOSIT'),pr=PR.find(m=>m.c===b.id)||null,ok=pr?pr.ap.filter(a=>a[2]==='APPROVE').length:0;
 const pay=X.filter(x=>x.c===b.id&&x.status==='CONFIRMED'&&x.tx).pop()||null,failed=X.filter(x=>x.c===b.id&&x.status==='FAILED');const react=pay&&pay.react?E.find(e=>e.id===pay.react):null;
 const A=r?r.proj:b.up,dB=D.find(d=>d.up===A&&d.down===b.down),dC=ch?D.find(d=>d.up===ch.up&&d.down===ch.down):null;
 const st={};const rep=[A,b.down,ch&&ch.down].filter(Boolean).map(id=>P.find(p=>p.id===id));
 st[0]=rep.every(p=>p.rs==='FOUND'&&p.own==='VERIFIED')?'recorded':'partial';
 st[1]=b.oid?'recorded':'partial';
 st[2]=deps.some(x=>x.status==='CONFIRMED')?'recorded':deps.length?'partial':'not-reached';
 st[3]=!r?'not-reached':['GITHUB_VERIFIED','CHAIN_REACTION'].includes(prov(r))?'recorded':'partial';
 st[4]=!pr?'not-reached':(pr.merged&&pr.meta==='FETCHED'&&ok>=b.appr)?'recorded':'partial';
 st[5]=!pay?'not-reached':(ch&&ch.tbp)?'recorded':'partial';
 const escrow=DEMOCF&&DEMOCF.enabled&&b.net&&DEMOCF.chainId===b.net.chainId?DEMOCF.contracts?.EscrowManager||null:null;
 return{focus,r,b,ch,f,deps,pr,ok,pay,failed,react,A,dB,dC,st,escrow}}
const SL={recorded:['Recorded','ok'],partial:['Partly recorded','warn'],'not-reached':['Not reached yet','n']};
const DSTEPS=['Register projects','Write a commitment','Lock it in escrow','An upstream event lands','Migrate and get approved','Money moves, chain reacts'];
const repoLine=(id,role,range)=>{const p=P.find(x=>x.id===id);return`<li><div><b>${role}</b> · ${plink(id)}<br><small class="mono">${esc(p.gh)}${range?' · declared '+esc(range):''}</small></div><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${p.rs==='FOUND'?'<span class="pill p-ok">Found on GitHub</span>':pill(p.rs)}${p.own==='VERIFIED'?'<span class="pill p-ok">Control verified</span>':'<span class="pill p-warn">Control not proved</span>'}</span></li>`};
function demoFacts(M,i){const{b,r,ch,f,deps,pr,ok,pay,failed,react}=M;const miss=t=>`<div class="note" style="margin-top:12px">${t}</div>`;
 if(i===0)return`<ul class="feed">${repoLine(M.A,'Library A')}${repoLine(b.down,'Project B',M.dB&&M.dB.range)}${ch?repoLine(ch.down,'Project C',M.dC&&M.dC.range):''}</ul>${M.st[0]!=='recorded'?miss('Recorded only when every repository was found on GitHub and its maintainers proved control.'):''}`;
 if(i===1)return`<div class="wit">${[['WHEN',[['Upstream',plink(b.up)],['Event',human(b.trig)],['Min severity',b.sev?human(b.sev):'Any']]],['IF',[['Approvals',b.appr+' upstream maintainer'+(b.appr>1?'s':'')],['Deadline',b.days+' days after trigger'],['Fully funded first',b.full?'Yes':'No']]],['THEN',[['Pay',money(b.amt)],['To',plink(b.down)],['Milestones',b.ms.map(m=>`${m.index+1}. ${esc(m.title)} · ${money(m.amount)}`).join('<br>')]]]].map(([t,rr])=>`<div class="blk"><div class="tag">${t}</div><div class="fl">${rr.map(([k,v])=>`<div><div class="help" style="margin:0 0 2px">${k}</div><div>${v}</div></div>`).join('')}</div></div>`).join('')}</div><div style="margin-top:12px">${kv([['On-chain id',b.oid?'#'+b.oid:'—'],['Registration tx',hash(full(b.tx))]])}</div>`;
 if(i===2)return`${stat4(f)}${kv([['Token',esc(b.tok||'—')+' · '+hash(b.tokAddr||null)],['Escrow contract',M.escrow?hash(M.escrow):'<span class="muted">Not known: the API is connected to a different chain</span>'],['Network',NETOF(b)]])}<div class="jk" style="margin-top:12px">Deposits</div><ul class="feed">${deps.map(x=>`<li><div>${money(x.amt)}<br>${hash(full(x.tx))}</div>${pill(x.status)}</li>`).join('')||'<li class="muted">None yet</li>'}</ul>`;
 if(i===3)return r?`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px"><a href="#event-${r.id}"><b>${esc(r.title)}</b></a>${pb(prov(r))}</div>${kv([['Version',`<span class="mono">${esc(r.prev||'?')} → ${esc(r.ver)}</span>`],['Arrived via',VIA[r.via]||'—'],['Verification',r.vs?pill(r.vs):'Not applicable']])}<div class="jk" style="margin-top:12px">Affected and unaffected projects</div>${impactTable(r)}${M.st[3]!=='recorded'?miss('A manual or simulated event never settles on-chain on its own.'):''}`:miss('No upstream event has reached this commitment yet.');
 if(i===4)return pr?`${kv([['Pull request',`<a href="${esc(pr.url)}">${esc(pr.url)}</a>`],['Merged',pr.meta==='FETCHED'?(pr.merged?'<span class="pill p-ok">Merged, as stored from GitHub</span>':'Not merged'):'<span class="muted">GitHub has not answered yet</span>'],['Approvals',`${ok} of ${b.appr} needed`],['Approver set',[...new Set(P.find(p=>p.id===b.up).maint)].map(a=>`<span class="mono">${esc(a)}</span>`).join(', ')]])}<ul class="feed" style="margin-top:10px">${pr.ap.map(a=>`<li><div><span class="mono">${esc(a[0])}</span><br><small>${a[2]==='APPROVE'?'EIP-712 release signature attached':'No signature: '+human(a[2]).toLowerCase()}</small></div>${pill(a[2])}</li>`).join('')||'<li class="muted">No reviews yet</li>'}</ul>${M.st[4]!=='recorded'?miss('Recorded once GitHub confirms the merge and enough upstream maintainers sign.'):''}`:miss('No migration PR has been submitted.');
 if(i===5)return pay?`${kv([['Released',`${money(pay.amt)} · milestone ${pay.ms+1}`],['Recipient',`${plink(b.down)} · ${hash(pay.recip)}`],['Release tx',hash(full(pay.tx))],['Block',fmt(pay.block)],['Confirmed',fd(pay.at)],['Earlier failed attempts',failed.length?failed.map(x=>`<a href="#execution-${x.id}">${x.id.slice(0,8).toUpperCase()}</a>`).join(', '):'None']])}
 ${react?`<div class="jk" style="margin-top:12px">Reaction</div><ul class="feed"><li><div><a href="#event-${react.id}">${esc(react.title)}</a></div>${pb(prov(react))}</li>${ch?`<li><div><a href="#commitment-${ch.id}">${esc(ch.title)}</a><br><small>triggerByParent ${ch.tbp?hash(ch.tbp.tx)+(ch.tbp.block!=null?' · block '+fmt(ch.tbp.block):''):'<span class="muted">not confirmed on-chain yet</span>'}</small></div>${pill(ch.status)}</li>`:''}</ul>`:miss('No reaction event recorded for this payment yet.')}`:miss('No release has been confirmed on-chain yet.')}
V.demo=()=>{const opts=setOff();const q=(location.hash.match(/c=([\w-]+)/)||[])[1];const cid=demoCid();const M=demoModel(cid);
 return head('Guided demo: the chain of consequences',`One recorded run in six steps: ${esc(pn(M.A))} ships a release, ${esc(pn(M.b.down))}'s escrowed commitment pays for the migration${M.ch?`, and that payment sets off ${esc(pn(M.ch.down))}'s commitment`:''}.`,`${sel_('djr',opts.map(c=>[c.id,c.title]),cid,'Recorded journey')}<a class="btn" href="#journey-${cid}">Full journey</a>`)+
 `<div class="notice rv"><b>Read-only.</b><span>This page sends no transactions and asks for no signatures. To act, use the <a href="#commitments">Commitment studio</a>, <a href="#migrations">Migration workspace</a>, <a href="#reviews">Maintainer review</a> or <a href="#executions">Execution explorer</a>.</span></div>
 <div class="dm"><ol class="stepper" aria-label="Demo steps">${DSTEPS.map((t,i)=>`<li><button data-ds="${i}" class="st-${M.st[i]}" ${i===dstep?'aria-current="step"':''}><span class="no">${i+1}</span><b>${t}</b><small>${SL[M.st[i]][0]}</small></button></li>`).join('')}</ol>
 <div class="card" id="dpanel"><img class="dimg" src="cards/s${dstep+1}.webp" alt="" width="708" height="346"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><h2 tabindex="-1" id="dh" style="margin:0">Step ${dstep+1}. ${DSTEPS[dstep]}</h2><span class="pill p-${SL[M.st[dstep]][1]}">${SL[M.st[dstep]][0]}</span></div>${demoFacts(M,dstep)}
 <div style="display:flex;justify-content:space-between;margin-top:16px"><button class="btn" id="dprev" ${dstep?'':'disabled'}>Previous</button><button class="btn pri" id="dnext" ${dstep<5?'':'disabled'}>Next step</button></div></div></div>`};
V.demo.after=()=>{const go=i=>{dstep=Math.max(0,Math.min(5,i));render();$('#dh').focus()};
 $$('[data-ds]').forEach(b=>b.onclick=()=>go(+b.dataset.ds));$('#dprev').onclick=()=>go(dstep-1);$('#dnext').onclick=()=>go(dstep+1);
 $('#djr').onchange=()=>{dstep=0;location.hash='demo?c='+$('#djr').value}};
/* system health (/health, /health/live, /health/ready) */
const T0=Date.now();
const PROBES=[['/health','Overall status. Always answers 200: ok or degraded.',()=>({status:'ok',uptimeSeconds:Math.round((Date.now()-T0)/1000)+86412,database:{configured:true,reachable:true}})],['/health/live','Liveness. Answers while the process runs; never touches the database.',()=>({status:'ok'})],['/health/ready','Readiness. 200 when PostgreSQL answers, else 503. Cloud Run uses it as the startup probe.',()=>({status:'ready',database:'reachable'})]];
V.health=()=>head('System health','Health probes and the protections the API runs with. Health routes are public and show no host names in production.',`<button class="btn" id="hall">Probe all</button>`)+
 `<div class="grid k4">${[['API','OK','all three probes pass'],['Database','Reachable','PostgreSQL answers'],['Rate limit','600 / min','per IP, whole API'],['GitHub webhooks','Configured','per-project signing secrets']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" style="font-size:22px">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:16px">${PROBES.map((p,i)=>card(`<span class="mono">GET ${p[0]}</span>`,`<p class="muted" style="font-size:13px;margin-bottom:10px">${p[1]}</p><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span id="hs${i}">${pill('OK')}</span><small class="muted" id="hl${i}">—</small></div><pre class="mono note" id="hb${i}" style="white-space:pre-wrap;margin:0 0 10px;font-size:12px">${esc(JSON.stringify(p[2](),null,2))}</pre><button class="btn sm" data-probe="${i}">Probe</button>`)).join('')}</div>
 <div style="margin-top:16px">${card('Protections','<ul class="feed">'+[['CORS','Only the exact origins in CORS_ORIGINS; methods GET POST PATCH DELETE.'],['Security headers','Content-Security-Policy, HSTS and no-sniff on every response, including the static site.'],['Rate limits','600 requests per minute per IP; stricter limits on sign-in.'],['Webhook signatures','HMAC-SHA256 with each project\'s own secret, compared in constant time.'],['Secrets','Read from Secret Manager; RPC URLs are redacted in logs.'],['Logging','Structured JSON for Cloud Logging, without request bodies.']].map(([k,v])=>`<li><div><b>${k}</b><br><small>${v}</small></div>${pill('ACTIVE')}</li>`).join('')+'</ul>')}</div>`;
V.health.after=()=>{const probe=i=>{const s=$('#hs'+i);s.innerHTML='<span class="pill p-n">Probing…</span>';const t=performance.now();setTimeout(()=>{if(!$('#hb'+i))return;$('#hb'+i).textContent=JSON.stringify(PROBES[i][2](),null,2);s.innerHTML=pill('OK');$('#hl'+i).textContent='200 · '+Math.round(performance.now()-t)+' ms'},250+i*120)};
 $$('[data-probe]').forEach(b=>b.onclick=()=>probe(+b.dataset.probe));$('#hall').onclick=()=>[0,1,2].forEach(probe);[0,1,2].forEach(probe)};
/* project page: repository verification + GitHub event adapter cards */
function repoCards(p){const isM=user&&p.maint.includes(user.address);
 return card('GitHub repository',`<ul class="feed">${[['Exists',p.rs==='FOUND'?'<span class="pill p-ok">Found</span>':p.rs==='NOT_FOUND'?'<span class="pill p-bad">Not found</span>':'<span class="pill p-warn">GitHub unavailable</span>',p.rs==='FOUND'?`GitHub id ${p.ghid} · default branch ${p.branch}${p.ghArch?' · archived':''}`:p.rs==='NOT_FOUND'?'GitHub answers 404 for a missing repository and for a private one the server cannot read.':'Network error or rate limit. Never reported as missing.'],['Accessible',p.priv===null?'<span class="muted">Unknown</span>':p.priv?'<span class="pill p-info">Private, readable</span>':'<span class="pill p-ok">Public</span>','Private repositories are read with the server\'s GitHub token.'],['Controlled',p.own==='VERIFIED'?'<span class="pill p-ok">Control verified</span>':'<span class="pill p-warn">Not proved</span>',p.own==='VERIFIED'?(p.om==='REPOSITORY_FILE'?'Proved by a committed .nexora-verify file (write access).':'Proved by a signed webhook delivery (admin access).'):'Commit the proof file, or install the webhook below.']].map(([k,v,s])=>`<li><div><b>${k}</b><br><small>${s}</small></div>${v}</li>`).join('')}</ul>
 ${p.own!=='VERIFIED'?`<div class="note" style="margin-top:10px">Commit <span class="mono">.nexora-verify</span> to the root of <span class="mono">${esc(p.branch)}</span> containing:<pre class="mono" style="margin:6px 0 0;white-space:pre-wrap">nexora-project=${esc(p.id)}</pre></div>`:''}
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="rchk">Check again</button>${p.own!=='VERIFIED'?'<button class="btn sm pri" id="ovfy">Verify control</button>':''}<small class="muted" style="align-self:center">Last checked ${fd(p.checked)}</small></div>
 <p class="help">"Control verified" means someone with write or admin access acted for this project. It is not legal ownership.</p>`)+
 card('GitHub event adapter',`${kv([['Payload URL','<span class="mono">https://nexora.app/api/webhooks/github</span>'],['Content type','<span class="mono">application/json</span>'],['Events','Releases, Repository advisories'],['Secret',isM?`<span class="mono" id="sec">${'•'.repeat(18)}</span> <button class="btn sm" id="rev">Show</button>`:'<span class="muted">Shown to maintainers only</span>'],['Secret version','v'+p.sv]])}
 ${isM?'<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" id="cpy">Copy secret</button><button class="btn sm" id="rot">Rotate secret</button></div>':''}
 <div class="jk" style="margin-top:14px">Last deliveries</div>${p.dl.length?`<ul class="feed">${p.dl.slice(0,20).map(d=>`<li><div><span class="mono" style="font-size:12px">${esc(d.ev)}</span> · <small>${esc(d.detail)}</small><br><small class="mono muted">${esc(d.id)} · ${d.att} attempt${d.att>1?'s':''} · ${fd(d.at)}</small></div>${pill(d.st)}</li>`).join('')}</ul>`:'<p class="muted" style="font-size:13px">No deliveries yet. A ping from GitHub also proves control.</p>'}`)}
function repoAfter(p){
 $('#rchk').onclick=()=>{if(needAuth())return;const b=$('#rchk');b.disabled=true;b.textContent='Asking GitHub…';setTimeout(()=>{p.checked=NOW;toast(p.rs==='UNAVAILABLE'?'GitHub is still unavailable (rate limited). Try again later.':p.rs==='FOUND'?'Repository found; identity unchanged':'GitHub still answers 404');render()},900)};
 $('#ovfy')&&($('#ovfy').onclick=()=>{if(needAuth())return;const b=$('#ovfy');b.disabled=true;b.textContent='Reading .nexora-verify…';setTimeout(()=>{if(p.rs!=='FOUND'){toast('GitHub cannot read the repository yet, so control cannot be proved');render();return}p.own='VERIFIED';p.om='REPOSITORY_FILE';AU.unshift(['PROJECT_OWNERSHIP_VERIFIED','project',p.id,user.address,NOW]);toast('Control verified from .nexora-verify');render()},1100)});
 $('#rev')&&($('#rev').onclick=()=>{const s=$('#sec');const on=s.textContent.startsWith('•');s.textContent=on?secretOf(p):'•'.repeat(18);$('#rev').textContent=on?'Hide':'Show'});
 $('#cpy')&&($('#cpy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(secretOf(p)).catch(()=>{});toast('Secret copied')});
 $('#rot')&&($('#rot').onclick=()=>{modal(`<h2 id="mt">Rotate webhook secret?</h2><p class="muted">Deliveries signed with v${p.sv} are rejected from now on. Paste the new secret into the repository's webhook settings. No other project is affected.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="rotok">Rotate to v${p.sv+1}</button></div>`);$('#rotok').onclick=()=>{p.sv++;AU.unshift(['PROJECT_WEBHOOK_SECRET_ROTATED','project',p.id,user.address,NOW]);closeModal();toast('New secret issued: v'+p.sv);render()}})}
/* execution retry rules (POST /executions/:id/retry) */
function retryRules(x){const c=C.find(e=>e.id===x.c);const other=X.find(o=>o!==x&&o.c===x.c&&o.ms===x.ms&&['PENDING','SUBMITTED','CONFIRMED'].includes(o.status));
 return[['The release transaction reverted, so nothing was paid',!!x.reverted],['The commitment is approved',c.status==='APPROVED'],['The milestone is still open',!!(c.ms[x.ms]&&c.ms[x.ms].status==='OPEN')],[other?`No other attempt is pending (${other.id.slice(0,8).toUpperCase()} is ${human(other.status).toLowerCase()})`:'No other attempt for this milestone is pending',!other],['This failure has not been retried yet (one retry allowed)',!x.retriedAs]]}
function retryCard(x){if(x.status!=='FAILED'||!x.reverted)return'';const R=retryRules(x),ok=R.every(r=>r[1]);
 return card('Retry release',`<p class="muted" style="font-size:13px;margin-bottom:8px">Upstream or sponsor maintainers can start one new release attempt after a reverted transaction. The failed row is kept.</p><ul class="feed">${R.map(r=>`<li><span>${esc(r[0])}</span>${r[1]?'<span class="pill p-ok">Yes</span>':'<span class="pill p-bad">No</span>'}</li>`).join('')}</ul><button class="btn ${ok?'pri':''}" id="retry" ${ok?'':'disabled'} style="margin-top:10px">Retry release</button>${x.retriedAs?`<p class="help">Retried as <a href="#execution-${x.retriedAs}">${x.retriedAs.toUpperCase()}</a>.</p>`:''}`)}

function modal(h){$('#modalBox').innerHTML=h;$('#modal').classList.add('open');$$('#modalBox [data-close]').forEach(b=>b.onclick=closeModal);const f=$('#modalBox input,#modalBox select,#modalBox button');f&&f.focus()}
function closeModal(){$('#modal').classList.remove('open')}
function openSignIn(){modal(`<h2 id="mt">Sign in with wallet</h2><p class="muted">NEXORA asks your wallet to sign a one-time message. It is not a transaction and costs no gas.</p><ol class="tl" id="sist"><li class="cur"><b>Get a one-time message</b><br><small>from the NEXORA server</small></li><li class="todo"><b>Sign it in MetaMask</b></li><li class="todo"><b>Server checks the signature</b><br><small>and starts your session</small></li></ol><div class="note">If MetaMask is on another network, you'll be asked to switch to Polygon Amoy (80002).</div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="mm">Connect MetaMask</button></div>`);
 $('#mm').onclick=()=>{const li=$$('#sist li');$('#mm').disabled=true;$('#mm').textContent='Waiting for MetaMask…';
  setTimeout(()=>{li[0].className='done';li[1].className='cur'},400);setTimeout(()=>{li[1].className='done';li[2].className='cur'},1000);
  setTimeout(()=>{user={address:'0x4b2e…9f1a',role:'USER',name:'Anish'};closeModal();toast('Signed in as 0x4b2e…9f1a');render()},1500)}}
function syncUser(){const b=$('#walletBtn');b.textContent=user?user.address:'Sign in with wallet';b.classList.toggle('mono',!!user);const u=N.filter(n=>!n.read).length;$('#ncount').textContent=u?u:''}
function bindRows(){$$('#view tr[data-go]').forEach(r=>{r.tabIndex=0;r.onclick=e=>{if(!e.target.closest('a,button'))location.hash=r.dataset.go};r.onkeydown=e=>{if(e.key==='Enter')location.hash=r.dataset.go}})}
function render(){
 const h=location.hash.slice(1)||'home';syncUser();
 if(h==='home'||h==='how'){document.body.classList.add('is-land');armReveal($('#land'));$$('#hstats [data-count]').forEach(countUp);lastF=-1;onScroll();if(h==='how')$('#how').scrollIntoView();return}
 document.body.classList.remove('is-land');
 let k=h.split('?')[0],arg='';const m=k.match(/^(project|commitment|event|migration|execution|risk|journey|onchain)-([\w-]+)$/);if(m&&h!=='commitment-new'){k=m[1];arg=m[2]}
 if(k==='risk'&&arg){riskSel=arg}
 if(!V[k])k='dashboard';
 if(k!=='commitment-new')editId=null;
 const act=PARENT[k]||k;
 $('#nav').innerHTML=NAV.map(([t,items])=>`<div class="nsec">${t}</div>`+items.map(([id,l])=>{const cnt=id==='reviews'?PR.filter(x=>x.review==='PENDING_REVIEW'||x.review==='CHANGES_REQUESTED').length:id==='notifications'?N.filter(n=>!n.read).length:0;return`<a href="#${id}" class="${act===id?'on':''}" ${act===id?'aria-current="page"':''}>${ic(id)}${l}${cnt?`<span class="cnt">${cnt}</span>`:''}</a>`}).join('')).join('');
 ro.disconnect();draws=[];
 const pg=window.__pg||V[k];window.__pg=null;let html;try{html=pg(arg)}catch(err){console.error(err);html=errBox(err)}$('#view').innerHTML=html;
 try{pg.after&&pg.after(arg)}catch(err){console.error(err);toast(err.message)}
 bindRows();armReveal($('#view'));
 $('#side').classList.remove('open');
 window.scrollTo(0,0);onScroll();
 document.title=($('#view h1')?.textContent||'NEXORA').slice(0,40)+' · NEXORA';
}
const baseImpact=impactTable;
/* ================= LIVE BACKEND =================
   Everything below replaces the sample data with the NEXORA REST API
   (docs/api.md). Pages keep their markup; data is loaded per route and
   every action calls the API, then reloads. */
const API=(window.NEXORA_API_URL||(['5173','8765'].includes(location.port)?`${location.protocol}//${location.hostname}:4000/api`:'/api')).replace(/\/+$/,'');
let AUTH=localStorage.getItem('nexora.token');
/* wallet state (frontend/wallet.js): the browser wallet's account and network, and the server's chain config */
const WS={available:false,status:'idle',account:null,known:false,chainId:null,expected:null,err:null};let WSTOP=()=>{},CHAINCFG=null;
/* The API serves this app with style-src 'self', which ignores inline style="" attributes.
   Re-applying them through the CSSOM (element.style) is allowed, so markup keeps its layout. */
const applyStyles=n=>{if(n.nodeType!==1)return;const one=el=>{const s=el.getAttribute('style');if(s&&el.__sty!==s){el.style.cssText=s;el.__sty=el.getAttribute('style')}};if(n.hasAttribute('style'))one(n);n.querySelectorAll('[style]').forEach(one)};
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(applyStyles))).observe(document.documentElement,{childList:true,subtree:true});applyStyles(document.body);
class ApiErr extends Error{constructor(st,b){const m=b&&b.message;super(Array.isArray(m)?m.join('; '):m||(st===401?'Your session has expired. Sign in again.':st===403?'You are not allowed to do this.':st===429?'Too many requests. Wait a minute and try again.':`Request failed (${st}).`));this.status=st;this.body=b||{}}}
async function api(method,path,body,query){
 const u=new URL(API+path,location.href);Object.entries(query||{}).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='')u.searchParams.set(k,String(v))});
 const h={Accept:'application/json'};if(body!==undefined)h['Content-Type']='application/json';if(AUTH)h.Authorization='Bearer '+AUTH;
 let r;try{r=await fetch(u,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)})}catch(e){throw new ApiErr(0,{message:`The NEXORA API could not be reached at ${API}. Check that the backend is running.`})}
 const t=await r.text();let d=null;if(t){try{d=JSON.parse(t)}catch{d={message:t}}}
 if(!r.ok){if(r.status===401&&AUTH&&!path.startsWith('/auth/')){dropSession();toast('Your session expired. Sign in again.')}throw new ApiErr(r.status,d)}
 return d}
const GET=(p,q)=>api('GET',p,undefined,q),POST=(p,b={})=>api('POST',p,b),PATCH=(p,b={})=>api('PATCH',p,b),DEL=p=>api('DELETE',p);
async function all(p,q={}){let out=[],skip=0;for(let i=0;i<50;i++){const r=await GET(p,{...q,skip,take:100});out=out.concat(r.items);skip+=r.items.length;if(!r.items.length||skip>=r.total)break}return out}
const sa=a=>a?a.slice(0,6)+'…'+a.slice(-4):'—';
const D8=s=>s?new Date(s):null,num=s=>s==null||s===''?0:Number(s);
const errBox=e=>`<div class="card empty rv"><p style="margin-bottom:10px"><b>${e&&e.status===404?'Not found.':'Something went wrong.'}</b></p><p class="muted">${esc(e&&e.message||e)}</p></div>`;
/* run an API action from a button: disables it, shows the error, reloads on success */
async function act(btn,fn,ok,{label='Working…',after}={}){const b=typeof btn==='string'?$(btn):btn;const t=b&&b.textContent;if(b){b.disabled=true;b.textContent=label}
 try{const r=await fn();dirty=true;if(ok)toast(typeof ok==='function'?ok(r):ok);if(after)after(r);else render();return r}
 catch(e){toast(e.message);if(b&&b.isConnected){b.disabled=false;b.textContent=t}return null}}
const formErr=(sel,e)=>{const x=$(sel);if(x)x.textContent=e.message};

/* ---------- session ---------- */
function dropSession(){AUTH=null;user=null;localStorage.removeItem('nexora.token')}
async function loadMe(){const me=await GET('/auth/me');user={id:me.id,full:me.walletAddress,address:sa(me.walletAddress),role:me.role,name:me.displayName||'',gh:me.githubUsername||'',email:me.email||'',maint:Object.fromEntries((me.maintainerships||[]).map(m=>[m.project.id,m.role])),projects:me.maintainerships||[]};return user}
const isMaint=pid=>!!(user&&user.maint[pid]);
const isLocal=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const devKeys=()=>{try{return JSON.parse(localStorage.getItem('nexora.devWallets')||'[]')}catch{return[]}};
openSignIn=function(){const keys=devKeys();const eth=NexoraWallet.getProvider(window);
 modal(`<h2 id="mt">Sign in with wallet</h2><p class="muted">NEXORA asks your wallet to sign a one-time message. It is not a transaction and costs no gas.</p><ol class="tl" id="sist"><li class="cur"><b>Get a one-time message</b><br><small>POST /auth/nonce</small></li><li class="todo"><b>Sign it with your wallet</b><br><small>EIP-191 signature</small></li><li class="todo"><b>Server checks the signature</b><br><small>POST /auth/verify starts your session</small></li></ol>
 ${isLocal?`<div class="note" style="margin-bottom:12px"><b>Local test wallets.</b> On localhost you can sign in with a throwaway wallet kept in this browser. Use a second one to act as another maintainer (for example to approve a migration someone else submitted).<div style="margin-top:8px">${sel_('dwsel',[...keys.map((k,i)=>[String(i),'Test wallet '+(i+1)+' · '+sa(k.a)]),['new','New test wallet']],keys.length?'0':'new','Test wallet')}</div></div>`:''}
 <div id="sierr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn" data-close>Cancel</button>${isLocal?'<button class="btn '+(eth?'':'pri')+'" id="dw">Sign in with test wallet</button>':''}${eth?'<button class="btn pri" id="mm">Connect MetaMask</button>':''}</div>${!eth&&!isLocal?'<p class="help">No browser wallet found. Install MetaMask to sign in.</p>':''}`);
 const li=$$('#sist li');const step=i=>li.forEach((l,j)=>l.className=j<i?'done':j===i?'cur':'todo');
 const flow=async(btn,getAddr,sign)=>{$('#sierr').textContent='';btn.disabled=true;const t=btn.textContent;btn.textContent='Signing in…';
  try{const addr=await getAddr();step(0);const n=await POST('/auth/nonce',{walletAddress:addr});step(1);const sig=await sign(n.message,addr);step(2);
   const v=await POST('/auth/verify',{walletAddress:addr,nonce:n.nonce,signature:sig});AUTH=v.accessToken;localStorage.setItem('nexora.token',AUTH);await loadMe();WS.status='idle';step(3);closeModal();toast('Signed in as '+user.address);dirty=true;render()}
  catch(e){const m=ocMsg(e).message;$('#sierr').textContent=m;if(WS.status==='connecting'){WS.status='failed';WS.err=m;syncUser()}btn.disabled=false;btn.textContent=t}};
 $('#mm')&&($('#mm').onclick=()=>flow($('#mm'),async()=>{WS.status='connecting';WS.err=null;syncUser();const a=await NexoraWallet.connect(eth);WS.account=a;WS.known=true;WS.chainId=await NexoraWallet.readChainId(eth).catch(()=>null);return a},(m,a)=>eth.request({method:'personal_sign',params:[m,a]}).catch(e=>{throw NexoraWallet.toWalletError(e)})));
 $('#dw')&&($('#dw').onclick=()=>flow($('#dw'),async()=>{if(!window.ethers)throw new Error('The wallet library (vendor/ethers.umd.min.js) did not load.');let ks=devKeys(),v=$('#dwsel').value;
   if(v==='new'){const w=ethers.Wallet.createRandom();ks.push({k:w.privateKey,a:w.address});localStorage.setItem('nexora.devWallets',JSON.stringify(ks));v=String(ks.length-1)}
   flow.w=new ethers.Wallet(ks[+v].k);return flow.w.address},m=>flow.w.signMessage(m)))};

/* ---------- mapping API records to the page model ---------- */
const RISKS={};
risk=id=>RISKS[id]||{s:0,f:[0,0,0,0,0],lvl:'LOW',none:true};
const setRisk=(id,a)=>{RISKS[id]={s:a.score,lvl:a.level,f:a.factors?RW.map(([k,w])=>{const f=a.factors.find(x=>x.key===k);return f?Math.max(0,Math.min(1,f.contribution/w)):0}):(RISKS[id]?.f||[0,0,0,0,0]),factors:a.factors||RISKS[id]?.factors,ctx:a.context||RISKS[id]?.ctx}};
const mapP=p=>({id:p.id,name:p.name,gh:p.githubFullName,eco:p.ecosystem,layer:0,desc:p.description||'',maint:[],maintIds:[],status:p.status,payout:p.payoutAddress,url:p.repositoryUrl,pkg:p.packageName,home:p.homepageUrl,
 rs:p.repositoryStatus||'NOT_CHECKED',priv:p.repositoryPrivate??null,own:p.ownershipStatus||'UNVERIFIED',om:p.ownershipMethod||null,ghid:p.githubRepoId||null,branch:p.defaultBranch||'main',ghArch:!!p.repositoryArchived,checked:D8(p.repositoryCheckedAt),rdetail:p.repositoryDetail||null,odetail:p.ownershipDetail||null,sv:1,dl:[],counts:p._count||{},ownerId:p.ownerId});
const mapD=d=>({id:d.id,up:d.upstreamProjectId,down:d.downstreamProjectId,type:d.dependencyType,range:d.versionRange||'*'});
const mapMs=m=>({index:m.index,title:m.title,amount:num(m.amount),status:m.status,approvals:m.requiredApprovals,deadline:D8(m.deadlineAt),rel:num(m.releasedAmount),ref:num(m.refundedAmount),rem:m.remainingAmount!=null?num(m.remainingAmount):null});
const mapC=c=>({id:c.id,tokAddr:c.tokenAddress||'',title:c.title,desc:c.description||'',sponsor:c.sponsorProjectId,up:c.upstreamProjectId,down:c.downstreamProjectId,dep:c.dependencyId,status:c.status,trig:c.triggerEventType,sev:c.minSeverity,major:c.requireMajorVersionBump,appr:c.requiredApprovals,days:c.deadlineDays,full:c.requireFullFunding,
 amt:num(c.amount),funded:num(c.fundedAmount),fs:c.fundingStatus,onchain:c.onchainStatus,oid:c.onchainId,tx:c.onchainRegisteredTxHash,created:D8(c.createdAt),tok:c.tokenSymbol,recip:c.recipientAddress,rootEv:c.triggeredByEventId,deadline:D8(c.deadlineAt),onParent:c.onchainParentId,onParentMs:c.onchainParentMilestone,parent:null,tbp:null,
 times:[c.createdAt,c.activatedAt,c.triggeredAt,null,c.approvedAt,null,c.executedAt].map(D8),ms:(c.milestones||[]).map(mapMs)});
const mapE=e=>({id:e.id,proj:e.projectId,type:e.type,sev:e.severity,src:e.source,status:e.status,title:e.title,desc:e.description||'',ver:e.version,prev:e.previousVersion,url:e.sourceUrl,ext:e.externalId,range:e.affectedRange,
 vs:['SIMULATED','CHAIN_REACTION'].includes(e.source)?null:e.verificationStatus,vdetail:e.verificationDetail,at:D8(e.occurredAt||e.createdAt),err:e.processingError||(e.verificationStatus==='FAILED'?e.verificationDetail:null),
 via:e.source==='CHAIN_REACTION'?'ENGINE':e.source==='GITHUB'&&!e.registeredById?'WEBHOOK':'FORM',impact:e.impactSummary||null,srcExec:e.sourceExecutionId});
const mapM=m=>({id:m.id,c:m.commitmentId,proj:m.projectId,num:m.prNumber,url:m.prUrl,title:m.title||m.metadata?.title||'Pull request #'+m.prNumber,notes:m.notes,review:m.reviewStatus,meta:m.metadataStatus,metaErr:m.metadataError,state:m.prState,merged:m.merged,author:m.githubAuthor,ms:m.milestoneIndex,at:D8(m.createdAt),repo:m.repositoryFullName,submitter:m.submittedById,
 ap:(m.approvals||[]).map(a=>[a.approver?sa(a.approver.walletAddress):sa(a.approverId),a.approverProjectId,a.decision,a.comment||'',a.approverId]),n:m._count?.approvals});
const mapX=x=>({id:x.id,c:x.commitmentId,pr:x.migrationPrId,ms:x.milestoneIndex,status:x.status,amt:num(x.amount),tok:x.tokenSymbol,tx:x.txHash,block:x.blockNumber?Number(x.blockNumber):null,at:D8(x.confirmedAt||x.submittedAt||x.createdAt),created:D8(x.createdAt),err:x.failureReason,recip:x.recipientAddress,reverted:x.status==='FAILED'&&!!x.txHash,react:null,retriedAs:null});
const mapR=r=>({id:r.id,c:r.commitmentId,type:r.type,status:r.status,amt:num(r.amount),at:D8(r.confirmedAt||r.createdAt),tx:r.txHash,block:r.blockNumber?Number(r.blockNumber):null,from:r.fromAddress,ms:r.milestoneIndex});
const ENT={Commitment:'commitment',MigrationPR:'migration',Event:'event',Execution:'execution',Project:'project'};
const mapN=n=>({id:n.id,type:n.type,title:n.title,body:n.body,ent:ENT[n.entityType]&&n.entityId?ENT[n.entityType]+'-'+n.entityId:'notifications',at:D8(n.createdAt),read:!!n.readAt});
const fill=(arr,items)=>{arr.length=0;arr.push(...items)};
function layers(){const memo={},L=id=>{if(memo[id]!=null)return memo[id];memo[id]=0;const ups=D.filter(d=>d.down===id&&d.up!==id);return memo[id]=ups.length?Math.min(4,1+Math.max(...ups.map(d=>L(d.up)))):0};P.forEach(p=>p.layer=L(p.id))}

/* ---------- loading ---------- */
let TOKSYM='mUSDC',OV=null,dirty=true,lastLoad=0,CHAIN=null,JOURNEY=null,RVW={},DETAIL={};
async function loadCore(){
 if(!dirty&&Date.now()-lastLoad<8000)return;
 const [ps,ds,cs,es,ms,xs,rs,ns,ov]=await Promise.all([all('/projects'),all('/dependencies'),all('/commitments'),all('/events'),all('/migrations'),all('/executions'),all('/escrow'),all('/notifications'),GET('/overview')]);
 const md=await Promise.all(ms.map(m=>GET('/migrations/'+m.id).catch(()=>m)));
 fill(P,ps.map(mapP));fill(D,ds.map(mapD));fill(C,cs.map(mapC));fill(E,es.map(mapE));fill(PR,md.map(mapM));fill(X,xs.map(mapX));fill(ES,rs.map(mapR));fill(N,ns.map(mapN));OV=ov;
 layers();
 C.forEach(c=>{if(c.onParent){const p=C.find(x=>x.oid===c.onParent);if(p)c.parent=[p.id,c.onParentMs||0]}
  const prs=PR.filter(m=>m.c===c.id).sort((a,b)=>a.at-b.at),xs2=X.filter(x=>x.c===c.id&&x.at).sort((a,b)=>a.at-b.at);c.times[3]=prs[0]?.at||null;c.times[5]=xs2[0]?.at||null});
 X.forEach(x=>{const later=X.filter(o=>o!==x&&o.c===x.c&&o.ms===x.ms&&o.created>x.created).sort((a,b)=>a.created-b.created)[0];if(x.status==='FAILED'&&later)x.retriedAs=later.id;const r=E.find(e=>e.srcExec===x.id);if(r)x.react=r.id});
 for(const k in RISKS)if(!P.some(p=>p.id===k))delete RISKS[k];
 for(let i=0;i<P.length;i+=50){const b=await GET('/risk/projects',{ids:P.slice(i,i+50).map(p=>p.id).join(',')});b.items.forEach(r=>setRisk(r.projectId,r))}
 TOKSYM=OV?.escrow?.[0]?.tokenSymbol||C[0]?.tok||TOKSYM;dirty=false;lastLoad=Date.now()}
async function loadFor(k,arg){
 await loadCore();
 if(k==='project'&&arg){const [d,r]=await Promise.all([GET('/projects/'+arg),GET('/projects/'+arg+'/risk')]);setRisk(arg,r);const p=P.find(x=>x.id===arg)||(P.push(mapP(d)),P[P.length-1]);
  const ms=[...d.maintainers].sort((a,b)=>(a.role==='OWNER'?0:1)-(b.role==='OWNER'?0:1));p.maint=ms.map(m=>sa(m.user.walletAddress));p.maintIds=ms.map(m=>m.userId);p.maintFull=ms.map(m=>m.user.walletAddress);p.counts=d._count;
  p.repo=null;p.hook=null;if(isMaint(arg)){const [rp,hk]=await Promise.all([GET('/projects/'+arg+'/repository').catch(e=>({error:e.message})),GET('/projects/'+arg+'/webhook').catch(e=>({error:e.message,status:e.status}))]);p.repo=rp;p.hook=hk}}
 if(k==='commitment'&&arg){const [d,fu]=await Promise.all([GET('/commitments/'+arg),GET('/commitments/'+arg+'/funding')]);DETAIL.f=fu;const c=C.find(x=>x.id===arg);if(c){c.ms=d.milestones.map(mapMs);c.summary=d.summary;c.trigEv=d.triggeredByEvent}DETAIL.c=d}
 if(k==='event'&&arg){DETAIL.e=await GET('/events/'+arg)}
 if(k==='execution'&&arg){const d=await GET('/executions/'+arg);DETAIL.x=d;const x=X.find(o=>o.id===arg);if(x&&d.reactionEvents?.length)x.react=d.reactionEvents[0].id}
 if(k==='risk'){await Promise.all(P.map(p=>GET('/projects/'+p.id+'/risk').then(r=>setRisk(p.id,r))))}
 if(k==='chain'){const [cf,st]=await Promise.all([GET('/chain/config'),GET('/chain/status').catch(e=>({error:e.message}))]);CHAIN={cf,st}}
 if(k==='journey'&&arg){JOURNEY=await GET('/commitments/'+arg+'/journey');applyJ(JOURNEY)}
 if(k==='demo'){const cid=demoCid();const [j,cf]=await Promise.all([cid?GET('/commitments/'+cid+'/journey'):null,GET('/chain/config').catch(()=>null)]);DEMOCF=cf;if(j)applyJ(j)}
 if(k==='reviews'){const q=PR.filter(m=>m.review==='PENDING_REVIEW'||m.review==='CHANGES_REQUESTED');RVW={};await Promise.all(q.map(m=>GET('/migrations/'+m.id+'/approvals/eligibility').then(r=>RVW[m.id]=r).catch(e=>RVW[m.id]={canReview:false,reason:e.message})))}
 if(k==='profile'||k==='project'||k==='reviews'||k==='users'){await loadMe()}
 if(k==='users'){await loadUsers()}
 if(k==='onchain'&&arg){await loadOnchain(arg)}}

/* ---------- shell: async render with loading, sign-in gate and errors ---------- */
const baseRender=render;let seq=0;
V.signin=()=>head('Sign in to NEXORA','Every page reads live records from the NEXORA API, which needs a signed-in wallet. Health checks stay public.')+`<div class="card empty rv"><p style="margin-bottom:14px">Sign in with your wallet to load projects, commitments and escrow.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn pri" id="gin">Sign in with wallet</button><a class="btn" href="#health">Check API health</a></div><p class="help" style="margin-top:12px">API: <span class="mono">${esc(API)}</span></p></div>`;
V.signin.after=()=>{$('#gin').onclick=openSignIn};
V.loading=()=>`<div class="head"><div><h1 style="opacity:.5">Loading…</h1><p>Reading records from the NEXORA API.</p></div></div>`;
V.failed=()=>head('Could not load this page','')+errBox(V.failed.e)+`<div style="margin-top:12px;display:flex;gap:8px"><button class="btn" id="retryLoad">Try again</button><a class="btn" href="#health">Check API health</a></div>`;
V.failed.after=()=>{$('#retryLoad').onclick=()=>{dirty=true;render()}};
V.empty=()=>head(V.empty.t,'')+`<div class="card empty rv"><p style="margin-bottom:14px">${V.empty.m}</p>${V.empty.a||''}</div>`;
const paint=(pg)=>{window.__pg=pg;baseRender()};
render=async function(){
 const h=location.hash.slice(1)||'home';
 if(h==='home'||h==='how'){baseRender();if(AUTH&&!user)loadMe().then(syncUser).catch(()=>{});return}
 let k=h.split('?')[0],arg='';const m=k.match(/^(project|commitment|event|migration|execution|risk|journey|onchain)-([\w-]+)$/);if(m&&h!=='commitment-new'){k=m[1];arg=m[2]}
 if(!V[k])k='dashboard';const my=++seq;
 if(AUTH&&!user){try{await loadMe()}catch(e){if(e.status===401)dropSession()}}
 if(my!==seq)return;
 if(k==='health'){paint(V.health);return}
 if(!user){paint(V.signin);return}
 if(!lastLoad||dirty)paint(V.loading);
 try{await loadFor(k,arg)}catch(e){if(my!==seq)return;console.error(e);if(e.status===401){paint(V.signin);return}V.failed.e=e;paint(V.failed);return}
 if(my!==seq)return;
 const need=(cond,t,msg,a)=>{if(cond){V.empty.t=t;V.empty.m=msg;V.empty.a=a;paint(V.empty);return true}};
 const reg='<button class="btn pri" id="emReg">Register a project</button>';
 if(['graph','risk','simulator'].includes(k)&&need(!P.length,{graph:'Dependency graph',risk:'Risk radar',simulator:'What-if simulator'}[k],'No projects are registered yet.',`<a class="btn pri" href="#projects">Register a project</a>`))return;
 if(k==='commitment-new'&&need(!D.length,'New commitment','A commitment funds a migration along a dependency. Add a dependency between two projects first.',`<a class="btn pri" href="#graph">Add a dependency</a>`))return;
 if(k==='demo'&&need(!setOff().length,'Guided demo','The guided demo replays a recorded chain of consequences. None exists yet: a commitment has to be triggered by an upstream event first.',`<a class="btn pri" href="#commitments">Open the commitment studio</a>`))return;
 if(['project','commitment','event','migration','execution','journey','onchain'].includes(k)){const src={project:P,commitment:C,event:E,migration:PR,execution:X,journey:C,onchain:C}[k];if(!src.find(x=>x.id===arg)){V.failed.e={status:404,message:'This record does not exist, or it was removed.'};paint(V.failed);return}}
 if(!P.find(p=>p.id===gsel))gsel=P[0]?.id;if(!P.find(p=>p.id===riskSel))riskSel=P[0]?.id;if(!P.find(p=>p.id===simP))simP=P[0]?.id;
 paint(null)};

/* ---------- dashboard ---------- */
const wkStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return+x};
const weeks=()=>{const now=wkStart(Date.now());return Array.from({length:12},(_,i)=>now-(11-i)*7*day)};
V.dashboard=()=>{const ov=OV||{projects:{},dependencies:{},commitments:{byStatus:{},byFundingStatus:{}},executions:{byStatus:{}},escrow:[]};
 const tok=ov.escrow[0]?.tokenSymbol||'mUSDC',sum=k=>ov.escrow.reduce((a,t)=>a+num(t[k]),0);const open=Object.entries(ov.commitments.byStatus).filter(([s])=>!['EXECUTED','EXPIRED','CANCELLED','DRAFT'].includes(s)).reduce((a,[,n])=>a+n,0);
 const tbl=(t,o)=>{const r=Object.entries(o||{}).filter(([,n])=>n);return card(t,r.length?`<ul class="feed">${r.map(([k,n])=>`<li><span>${pill(k)}</span><b>${n}</b></li>`).join('')}</ul>`:'<p class="muted">None yet.</p>')};
 return head(`${fmt(sum('locked'))} ${esc(tok)} is locked for ${open} open commitment${open===1?'':'s'}`,'Every figure is a count or sum of stored records. Escrow totals only change when an on-chain deposit is confirmed.',`<a class="btn pri" href="#commitment-new">New commitment</a>`)+
 `<div class="grid k4">${[['Active projects',ov.projects.active||0,'',`${ov.projects.archived||0} archived · ${ov.projects.maintainedByMe||0} maintained by you`],['Dependencies',ov.dependencies.total||0,'','between '+P.length+' projects'],['Locked in escrow',sum('locked'),' '+tok,`${fmt(sum('pending'))} pending confirmation`],['Released',sum('released'),' '+tok,'paid out to migrations']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" data-count="${Math.round(k[1])}" data-suf="${esc(k[2])}">0</div><div class="d">${k[3]}</div></div>`).join('')}</div>
 <div class="grid c2" style="margin-top:16px">${card('Escrow over 12 weeks',`<div class="fig"><svg id="ch1" role="img" aria-label="Line chart of deposits and releases"></svg></div><div class="legend"><span><i></i>Deposits recorded, running total (incl. pending)</span><span><i style="border-top-style:dashed"></i>Released, running total</span></div>`)}
 ${card('Recent events',E.length?`<ul class="feed">${E.slice().sort((a,b)=>b.at-a.at).slice(0,5).map(e=>`<li><div><a href="#event-${e.id}">${esc(e.title)}</a><br><small>${human(e.type)} · ${fd(e.at)}</small></div>${pill(e.status)}</li>`).join('')}</ul>`:'<p class="muted">No events yet. <a href="#events">Register one</a>.</p>')}</div>
 <div class="grid k3" style="margin-top:16px">${tbl('Commitments by status',ov.commitments.byStatus)}${tbl('Funding status',ov.commitments.byFundingStatus)}${tbl('Executions',ov.executions.byStatus)}</div>
 <div style="margin-top:16px">${card('Events per week',`<div class="fig" style="min-height:200px"><svg id="ch2" role="img" aria-label="Line chart of events per week"></svg></div><div class="legend"><span><i></i>Received</span><span><i style="border-top-style:dotted"></i>Triggered a commitment</span></div>`)}</div>`};
V.dashboard.after=()=>{const W=weeks(),lab=W.map(w=>fd(new Date(w)));const end=i=>W[i]+7*day;
 const cum=t=>W.map((_,i)=>ES.filter(r=>r.type===t&&r.status!=='FAILED'&&r.at&&+r.at<end(i)).reduce((a,r)=>a+r.amt,0));
 const per=f=>W.map((w,i)=>E.filter(e=>e.at&&+e.at>=w&&+e.at<end(i)&&f(e)).length);
 chart('ch1',[{d:cum('DEPOSIT')},{d:cum('RELEASE'),dash:'6 5'}],lab);
 chart('ch2',[{d:per(()=>true),w:1.6},{d:per(e=>e.impact?.triggeredCommitmentIds?.length>0),w:1.6,dash:'2 4'}],lab)};

/* ---------- projects ---------- */
V.projects.after=()=>{const f=()=>{const e=$('#fe').value,s=$('#fst').value,q=$('#q').value.toLowerCase();
  const L=P.filter(p=>(!e||p.eco===e)&&(!s||p.status===s)&&(!q||(p.name+p.gh).toLowerCase().includes(q)));
  $('#plist').innerHTML=P.length?table([['Project'],['Repository'],['Ecosystem'],['Depends on',1],['Used by',1],['Risk'],['Status']],L.map(p=>({o:p,c:[`<b>${esc(p.name)}</b>`,`<span class="mono">${esc(p.gh)}</span>`,p.eco,D.filter(d=>d.down===p.id).length,D.filter(d=>d.up===p.id).length,pill(risk(p.id).lvl),pill(p.status)]})),p=>'project-'+p.id):'<div class="card empty rv">No projects yet. Register the first one.</div>';bindRows();armReveal($('#plist'))};
 f();$('#fe').onchange=f;$('#fst').onchange=f;$('#q').oninput=f;
 $('#newProj').onclick=()=>{if(needAuth())return;modal(`<h2 id="mt">Register project</h2>${field('GitHub repository',`<input id="npg" placeholder="owner/repo or https://github.com/owner/repo">`,'The backend looks the repository up on GitHub. You become its owner.')}${field('Display name','<input id="npn" placeholder="Defaults to the repository name">')}${field('Ecosystem',sel_('npe',['NPM','PYPI','MAVEN','CARGO','GO','RUBYGEMS','NUGET','OTHER'],'NPM'))}${field('Package name','<input id="npk" class="mono" placeholder="Optional">')}${field('Payout address',`<input id="npa" class="mono" placeholder="0x… (optional)">`,'Where released migration funds are sent.')}<div id="nperr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="npok">Register</button></div>`);
  $('#npok').onclick=async()=>{let g=$('#npg').value.trim().replace(/\.git$/,'').replace(/\/+$/,'');const mm=g.match(/^(?:https?:\/\/github\.com\/)?([\w.-]+\/[\w.-]+)$/);if(!mm){$('#nperr').textContent='Enter the repository as owner/repo.';return}
   const b={repositoryUrl:'https://github.com/'+mm[1],ecosystem:$('#npe').value};const n=$('#npn').value.trim(),k=$('#npk').value.trim(),a=$('#npa').value.trim();if(n)b.name=n;if(k)b.packageName=k;if(a)b.payoutAddress=a;
   const btn=$('#npok');btn.disabled=true;btn.textContent='Checking GitHub…';
   try{const p=await POST('/projects',b);dirty=true;closeModal();toast(`Project registered · repository ${human(p.repositoryStatus||'NOT_CHECKED').toLowerCase()}`);await loadMe();location.hash='project-'+p.id}
   catch(e){formErr('#nperr',e);btn.disabled=false;btn.textContent='Register'}}}};
V.project.after=id=>{const p=P.find(x=>x.id===id);repoAfter(p);
 const arch=$('#arch');if(p.status==='ARCHIVED'){arch.remove()}else arch.onclick=()=>{if(needAuth())return;modal(`<h2 id="mt">Archive ${esc(p.name)}?</h2><p class="muted">Archived projects stay in the registry but cannot get new commitments. This cannot be undone from the app. The backend refuses while commitments are in progress.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="arok">Archive</button></div>`);$('#arok').onclick=()=>act('#arok',()=>DEL('/projects/'+p.id),'Project archived',{after:()=>{closeModal();render()}})};
 $('#gfocus').onclick=()=>{gsel=p.id};
 $('#addm').onclick=()=>{if(needAuth())return;const v=$('#nm').value.trim();if(!/^0x[0-9a-fA-F]{40}$/.test(v)){toast('Enter a full wallet address (0x + 40 hex characters). The user must have signed in once.');return}act('#addm',()=>POST('/projects/'+p.id+'/maintainers',{walletAddress:v}),'Maintainer added')};
 $$('[data-rmm]').forEach(b=>b.onclick=()=>{if(needAuth())return;act(b,()=>DEL('/projects/'+p.id+'/maintainers/'+p.maintIds[+b.dataset.rmm]),'Maintainer removed')});
 $$('[data-deldep]').forEach(b=>b.onclick=()=>{if(needAuth())return;act(b,()=>DEL('/dependencies/'+b.dataset.deldep),'Dependency removed')});
 $('#adddep').onclick=()=>addDepModal(p.id)};
addDepModal=function(down){if(needAuth())return;if(P.length<2){toast('Register at least two projects first');return}
 modal(`<h2 id="mt">Add dependency</h2>${field('Upstream project (is used)',sel_('adu',P.map(x=>[x.id,x.name]),P.find(x=>x.id!==down)?.id))}${field('Downstream project (uses it)',sel_('add',P.map(x=>[x.id,x.name]),down||P[1].id),'You must maintain the downstream project.')}${field('Type',sel_('adt',['RUNTIME','DEVELOPMENT','PEER','BUILD'],'RUNTIME'))}${field('Version range','<input id="adr" class="mono" value="^1.0">','The semver range the downstream project declares, used for version-aware impact.')}<div id="aderr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="adok">Add</button></div>`);
 $('#adok').onclick=async()=>{const u=$('#adu').value,d=$('#add').value;if(u===d){$('#aderr').textContent='A project cannot depend on itself.';return}const b={upstreamProjectId:u,downstreamProjectId:d,dependencyType:$('#adt').value};const r=$('#adr').value.trim();if(r)b.versionRange=r;
  $('#adok').disabled=true;try{await POST('/dependencies',b);dirty=true;closeModal();toast('Dependency added');render()}catch(e){formErr('#aderr',e);$('#adok').disabled=false}}};

/* repository verification + webhook cards, from GET /projects/:id/repository and /webhook */
repoCards=function(p){const isM=isMaint(p.id),r=p.repo&&!p.repo.error?p.repo:null,rep=r?r.repository:{status:p.rs,githubRepoId:p.ghid,private:p.priv,archived:p.ghArch,defaultBranch:p.branch,checkedAt:p.checked,detail:p.rdetail},own=r?r.ownership:{status:p.own,method:p.om,detail:p.odetail},hk=p.hook&&!p.hook.error&&p.hook.enabled!==false?p.hook:null;
 const exists=rep.status==='FOUND'?'<span class="pill p-ok">Found</span>':rep.status==='NOT_FOUND'?'<span class="pill p-bad">Not found</span>':rep.status==='UNAVAILABLE'?'<span class="pill p-warn">GitHub unavailable</span>':'<span class="pill p-n">Not checked</span>';
 const sub=rep.status==='FOUND'?`GitHub id ${esc(rep.githubRepoId)} · default branch ${esc(rep.defaultBranch||'—')}${rep.archived?' · archived':''}`:rep.status==='NOT_FOUND'?'GitHub answers 404 for a missing repository and for a private one the server cannot read.':rep.status==='UNAVAILABLE'?'Network error or rate limit. Never reported as missing.'+(rep.detail?' '+esc(rep.detail):''):'The repository has not been looked up yet.';
 return card('GitHub repository',`<ul class="feed">${[['Exists',exists,sub],['Accessible',rep.private==null?'<span class="muted">Unknown</span>':rep.private?'<span class="pill p-info">Private, readable</span>':'<span class="pill p-ok">Public</span>','Private repositories are read with the server\'s GitHub token.'],['Controlled',own.status==='VERIFIED'?'<span class="pill p-ok">Control verified</span>':'<span class="pill p-warn">Not proved</span>',own.status==='VERIFIED'?(own.method==='REPOSITORY_FILE'?'Proved by a committed .nexora-verify file (write access).':'Proved by a signed webhook delivery (admin access).'):esc(own.detail||'Commit the proof file, or install the webhook below.')]].map(([k,v,s])=>`<li><div><b>${k}</b><br><small>${s}</small></div>${v}</li>`).join('')}</ul>
 ${isM&&own.status!=='VERIFIED'&&r&&r.instructions?`<div class="note" style="margin-top:10px">Commit <span class="mono">${esc(r.instructions.file)}</span> to the root of <span class="mono">${esc(r.instructions.branch||rep.defaultBranch||'the default branch')}</span> containing:<pre class="mono" style="margin:6px 0 0;white-space:pre-wrap">${esc(r.instructions.line)}</pre></div>`:''}
 ${isM?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="rchk">Check again</button>${own.status!=='VERIFIED'?'<button class="btn sm pri" id="ovfy">Verify control</button>':''}<small class="muted" style="align-self:center">Last checked ${fd(D8(rep.checkedAt))}</small></div>`:'<p class="help">Maintainers of this project can re-check the repository and prove control.</p>'}
 <p class="help">"Control verified" means someone with write or admin access acted for this project. It is not legal ownership.</p>`)+
 card('GitHub event adapter',!isM?'<p class="muted">Webhook settings and deliveries are shown to this project\'s maintainers only.</p>':!hk?`<p class="muted">${esc(p.hook?.status===503||p.hook?.enabled===false?'GitHub webhooks are not configured on this server (GITHUB_WEBHOOK_SECRET is not set).':p.hook?.error||'Not available.')}</p>`:
 `${kv([['Payload URL',`<span class="mono">${esc(new URL(API+'/webhooks/github',location.href).href)}</span>`],['Content type',`<span class="mono">${esc(hk.contentType)}</span>`],['Events',esc((hk.events||[]).map(human).join(', '))],['Secret',`<span class="mono" id="sec">${'•'.repeat(18)}</span> <button class="btn sm" id="rev">Show</button>`],['Secret version','v'+hk.secretVersion]])}
 <div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" id="cpy">Copy secret</button><button class="btn sm" id="rot">Rotate secret</button></div>
 <div class="jk" style="margin-top:14px">Last deliveries</div>${hk.deliveries.length?`<ul class="feed">${hk.deliveries.slice(0,20).map(d=>`<li><div><span class="mono" style="font-size:12px">${esc(d.eventName)}${d.action?'.'+esc(d.action):''}</span> · <small>${esc(d.detail||'')}</small><br><small class="mono muted">${esc(d.deliveryId)} · ${d.attempts} attempt${d.attempts>1?'s':''} · ${fd(D8(d.receivedAt))}</small></div>${pill(d.status)}</li>`).join('')}</ul>`:'<p class="muted" style="font-size:13px">No deliveries yet. A ping from GitHub also proves control.</p>'}`)};
repoAfter=function(p){const hk=p.hook&&!p.hook.error&&p.hook.enabled!==false?p.hook:null;
 $('#rchk')&&($('#rchk').onclick=()=>act('#rchk',()=>POST('/projects/'+p.id+'/repository/check'),r=>'Repository '+human(r.repository.status).toLowerCase(),{label:'Asking GitHub…'}));
 $('#ovfy')&&($('#ovfy').onclick=()=>act('#ovfy',()=>POST('/projects/'+p.id+'/ownership/verify'),'Control verified from .nexora-verify',{label:'Reading .nexora-verify…'}));
 $('#rev')&&($('#rev').onclick=()=>{const s=$('#sec');const on=s.textContent.startsWith('•');s.textContent=on?(hk.secret||'(not shown)'):'•'.repeat(18);$('#rev').textContent=on?'Hide':'Show'});
 $('#cpy')&&($('#cpy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(hk.secret||'').then(()=>toast('Secret copied'),()=>toast('Copy failed: use Show and copy it by hand'))});
 $('#rot')&&($('#rot').onclick=()=>{modal(`<h2 id="mt">Rotate webhook secret?</h2><p class="muted">Deliveries signed with v${hk.secretVersion} are rejected from now on. Paste the new secret into the repository's webhook settings. No other project is affected.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="rotok">Rotate to v${hk.secretVersion+1}</button></div>`);$('#rotok').onclick=()=>act('#rotok',()=>POST('/projects/'+p.id+'/webhook/rotate-secret'),r=>'New secret issued: v'+r.secretVersion,{after:()=>{closeModal();render()}})})};

/* ---------- commitments ---------- */
V.commitments.after=()=>{const f=()=>{const s=$('#cs').value,fs=$('#cf').value,q=$('#q').value.toLowerCase();const L=C.filter(c=>(!s||c.status===s)&&(!fs||c.fs===fs)&&(!q||(c.title+pn(c.up)+pn(c.down)).toLowerCase().includes(q)));
 $('#clist').innerHTML=C.length?table([['Commitment'],['When'],['Amount',1],['Funding'],['Status']],L.map(c=>({o:c,c:[`<b>${esc(c.title)}</b><br><small class="muted">${esc(pn(c.down))} ← ${esc(pn(c.up))}</small>`,`${human(c.trig)}${c.sev?' · '+human(c.sev)+' or worse':''}`,money(c.amt,c.tok),pill(c.fs),pill(c.status)]})),c=>'commitment-'+c.id):'<div class="card empty rv">No commitments yet. Write the first one.</div>';bindRows();armReveal($('#clist'))};
 f();$('#cs').onchange=f;$('#cf').onchange=f;$('#q').oninput=f;
 $('#expire').onclick=()=>{if(needAuth())return;if(user.role!=='ADMIN'){toast('Admin only. Admins are the wallets in ADMIN_WALLET_ADDRESSES on the server.');return}act('#expire',()=>POST('/commitments/expire-overdue'),r=>`Expired ${r&&r.expired!=null?r.expired:0} overdue commitment(s)`)}};
function lifeAt(c,i){return c.times&&c.times[i]||null}
V.commitment.after=id=>{const c=C.find(x=>x.id===id);
 $$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));$$('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab);armReveal($('#view'));if(b.dataset.tab==='4')chainPane(c);if(b.dataset.tab==='5')auditPane(c)});
 if(DETAIL.c&&DETAIL.c.id===c.id&&DETAIL.c.summary){const s=document.createElement('div');s.className='note rv';s.style.marginBottom='16px';s.innerHTML=`<b>Summary.</b> ${esc(DETAIL.c.summary)}`;$('.tabs').before(s)}
 $('#editc')&&($('#editc').onclick=()=>{editId=c.id});
 $$('[data-act]').forEach(b=>b.onclick=()=>{if(needAuth())return;const a=b.dataset.act;
  if(a==='activate')act(b,()=>POST('/commitments/'+c.id+'/activate'),'Commitment activated');
  if(a==='cancel'){modal(`<h2 id="mt">Cancel this commitment?</h2><p class="muted">A cancelled commitment cannot be reactivated. Confirmed escrow is refunded on-chain to the sponsor.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Keep it</button><button class="btn pri" id="cnok">Cancel commitment</button></div>`);$('#cnok').onclick=()=>act('#cnok',()=>POST('/commitments/'+c.id+'/cancel'),'Commitment cancelled',{after:()=>{closeModal();render()}})}
  if(a==='fund'){const need=Math.max(0,c.amt-c.funded);modal(`<h2 id="mt">Record an escrow deposit</h2><p class="muted">Deposit the tokens into EscrowManager from your wallet, then record the transaction here. It stays <b>pending</b> until the chain listener sees the final Deposited log; only then does it count as funding.</p>${field('Amount ('+esc(c.tok)+')',`<input id="dep" inputmode="decimal" value="${need}">`,`${fmt(need)} still needed.`)}${field('Deposit transaction hash',`<input id="deptx" class="mono" placeholder="0x… (64 hex characters)">`)}${field('From address',`<input id="depfrom" class="mono" value="${esc(user.full)}">`)}<div id="deperr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="depok">Record deposit</button></div>`);
   $('#depok').onclick=async()=>{const amt=$('#dep').value.trim();if(!(+amt>0)){$('#deperr').textContent='Enter an amount above 0.';return}$('#depok').disabled=true;
    try{await POST('/escrow/deposits',{commitmentId:c.id,amount:amt,txHash:$('#deptx').value.trim(),fromAddress:$('#depfrom').value.trim()});dirty=true;closeModal();toast('Deposit recorded; waiting for on-chain confirmation');render()}catch(e){formErr('#deperr',e);$('#depok').disabled=false}}}
  if(a==='submit'){const open=c.ms.filter(m=>m.status==='OPEN');modal(`<h2 id="mt">Submit migration PR</h2>${field('Pull request URL','<input id="pru" placeholder="https://github.com/owner/repo/pull/123">',`A pull request in the downstream repository (${esc(P.find(p=>p.id===c.down)?.gh||'')}).`)}${field('Milestone',sel_('prm',(open.length?open:c.ms).map(m=>[String(m.index),(m.index+1)+'. '+m.title]),String((open[0]||c.ms[0]).index)))}${field('Title','<input id="prt" placeholder="Optional">')}${field('Notes','<textarea id="prn"></textarea>')}<div id="prerr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="prok">Submit</button></div>`);
   $('#prok').onclick=async()=>{const u=$('#pru').value.trim();if(!/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/.test(u)){$('#prerr').textContent='Enter a GitHub pull request URL.';return}const b={prUrl:u,milestoneIndex:+$('#prm').value};const t=$('#prt').value.trim(),n=$('#prn').value.trim();if(t)b.title=t;if(n)b.notes=n;
    $('#prok').disabled=true;$('#prok').textContent='Reading the PR on GitHub…';try{const m=await POST('/commitments/'+c.id+'/migrations',b);dirty=true;closeModal();toast('Migration submitted for review');location.hash='migration-'+m.id}catch(e){formErr('#prerr',e);$('#prok').disabled=false;$('#prok').textContent='Submit'}}}})};
async function chainPane(c){const el=$('[data-pane="4"]');if(!el||el.dataset.ld)return;el.dataset.ld=1;el.innerHTML='<div class="card rv in"><p class="muted">Loading on-chain activity…</p></div>';
 try{const a=await GET('/chain/commitments/'+c.id+'/activity');el.innerHTML=`<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><a class="btn pri" href="#onchain-${c.id}">${a.linked?'Manage on-chain escrow':a.enabled?'Register on-chain':'On-chain escrow'}</a></div><div class="grid h2c">${card('Registration',kv([['Blockchain support',a.enabled?pill('ACTIVE'):'<span class="pill p-warn">Off on this server</span>'],['Linked on-chain',a.linked?'Yes':'No'],['On-chain id',esc(a.onchain.id??'Not registered')],['On-chain status',pill(a.onchain.status)],['Register tx',hash(a.onchain.registeredTxHash)],['Approvers',a.onchain.approvers.length?a.onchain.approvers.map(x=>`<span class="mono">${esc(sa(x))}</span>`).join(', '):'—'],['Chain id',a.chainId]]))}
 ${card('Contract activity',(a.logs.length?`<ul class="feed">${a.logs.map(l=>`<li><div><b class="mono">${esc(l.eventName)}</b><br><small>${hash(l.txHash)} · block ${esc(l.blockNumber)}</small></div>${pill(l.outcome==='APPLIED'?'CONFIRMED':l.outcome==='REJECTED'?'REJECTED':'PENDING')}</li>`).join('')}</ul>`:'<p class="muted">No contract logs recorded for this commitment.</p>')+(a.transactions.length?`<div class="jk" style="margin-top:12px">Backend transactions</div><ul class="feed">${a.transactions.map(t=>`<li><div><span class="mono">${esc(t.kind)}</span><br>${hash(t.txHash)}</div>${pill(t.status)}</li>`).join('')}</ul>`:''))}</div>`;armReveal(el)}
 catch(e){el.innerHTML=errBox(e);armReveal(el)}}
async function auditPane(c){const el=$('[data-pane="5"]');if(!el||el.dataset.ld)return;el.dataset.ld=1;el.innerHTML='<div class="card rv in"><p class="muted">Loading audit trail…</p></div>';
 try{const a=await GET('/commitments/'+c.id+'/audit');el.innerHTML=auditTable(a);bindRows();armReveal(el)}catch(e){el.innerHTML=errBox(e);armReveal(el)}}
const auditTable=a=>table([['Action'],['Actor'],['Details'],['When']],a.slice().reverse().map(x=>({o:x,c:[`<span class="mono">${esc(x.action)}</span>`,x.actor?`<span class="mono">${esc(x.actor.displayName||sa(x.actor.walletAddress))}</span>`:'<span class="muted">system</span>',x.metadata?`<small class="mono" style="overflow-wrap:anywhere">${esc(JSON.stringify(x.metadata).slice(0,140))}</small>`:'—',fd(D8(x.createdAt))+' '+(D8(x.createdAt)?.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})||'')]})));

/* commitment form: the backend's own validator runs the checks */
V['commitment-new'].after=()=>{const c=editId?C.find(x=>x.id===editId):null;msDraft=c?c.ms.map(m=>({title:m.title,amount:m.amount})):[{title:'Migration merged',amount:2000}];
 if(c){$('#sp').disabled=true;$('#dp').disabled=true}
 const mineSp=P.filter(p=>isMaint(p.id));if(!c&&mineSp.length&&!isMaint($('#sp').value))$('#sp').value=mineSp[0].id;
 const msr=()=>{$('#msl').innerHTML=msDraft.map((m,i)=>`<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:8px;margin-bottom:8px;align-items:end"><div><label for="mt${i}">Milestone ${i+1}</label><input id="mt${i}" value="${esc(m.title)}" data-mi="${i}" data-k="title"></div><div><label for="ma${i}">Amount</label><input id="ma${i}" value="${m.amount}" data-mi="${i}" data-k="amount"></div><button type="button" class="btn sm" data-rm="${i}" ${msDraft.length<2?'disabled':''} aria-label="Remove milestone ${i+1}">Remove</button></div>`).join('');
  $$('[data-mi]').forEach(x=>x.oninput=()=>{msDraft[x.dataset.mi][x.dataset.k]=x.value});$$('[data-rm]').forEach(b=>b.onclick=()=>{msDraft.splice(+b.dataset.rm,1);msr()})};
 msr();$('#addms').onclick=()=>{if(msDraft.length>=10){toast('At most 10 milestones');return}msDraft.push({title:'',amount:0});msr()};
 $('#am').oninput=()=>{if(msDraft.length===1){msDraft[0].amount=$('#am').value;msr()}};
 const body=()=>{const d=D.find(x=>x.id===$('#dp').value);const ap=+$('#ap').value,dl=+$('#dl').value;
  return{title:$('#t').value.trim(),sponsorProjectId:$('#sp').value,upstreamProjectId:d.up,downstreamProjectId:d.down,trigger:{eventType:$('#tr').value},conditions:{minSeverity:$('#sv').value||null,requireMajorVersionBump:$('#mj').checked,requireFullFunding:$('#ff').checked,requiredApprovals:ap,deadlineDays:dl},action:{type:'FUND_MIGRATION',amount:String($('#am').value).trim(),tokenSymbol:$('#tk').value,...($('#tka')&&$('#tka').value.trim()?{tokenAddress:$('#tka').value.trim()}:{})},milestones:msDraft.map(m=>({title:String(m.title).trim(),amount:String(m.amount).trim(),deadlineDays:dl,requiredApprovals:ap}))}};
 const show=r=>{$('#chk').innerHTML=(r.errors||[]).map(t=>`<li><span class="x">✕</span>${esc(t)}</li>`).join('')+(r.warnings||[]).map(t=>`<li><span class="x" style="color:var(--warn)">!</span>${esc(t)}</li>`).join('')+(r.valid?`<li><span class="y">✓</span>${esc(r.summary||'All checks passed')}</li>`:'')};
 $('#val').onclick=()=>act('#val',()=>POST('/commitments/validate',body()),null,{label:'Validating…',after:show});
 $('#cf2').onsubmit=async e=>{e.preventDefault();if(needAuth())return;const btn=$('#cf2 button.pri');btn.disabled=true;
  try{let r;if(c){const b=body();delete b.sponsorProjectId;delete b.upstreamProjectId;delete b.downstreamProjectId;r=await PATCH('/commitments/'+c.id,b)}else{const v=await POST('/commitments/validate',body());show(v);if(!v.valid){toast('Fix the failed checks first');btn.disabled=false;return}r=await POST('/commitments',body())}
   dirty=true;editId=null;toast(c?'Changes saved':'Draft saved');location.hash='commitment-'+r.id}catch(err){show({errors:[err.message]});toast(err.message);btn.disabled=false}}};

/* ---------- simulator: POST /simulations/incidents (read-only on the server) ---------- */
V.simulator.after=()=>{const run=async()=>{simP=$('#sp2').value;simT=$('#st2').value;simS=$('#ss2').value;const out=$('#simout');out.innerHTML='<div class="card rv in"><p class="muted">Running the simulation on the backend…</p></div>';
  let R;try{R=await POST('/simulations/incidents',{projectId:simP,eventType:simT,severity:simS,includeCascade:true})}catch(e){out.innerHTML=errBox(e);armReveal(out);return}
  const hops=[[simP]];R.affectedProjects.forEach(a=>{(hops[a.depth]=hops[a.depth]||[]).push(a.projectId)});for(let i=0;i<hops.length;i++)hops[i]=hops[i]||[];
  const W=Math.max(640,hops.length*190),H=Math.max(1,...hops.map(h=>h.length))*54+40;const pos={};hops.forEach((h,i)=>h.forEach((id,j)=>{pos[id]={x:20+i*190,y:30+j*54+(H-40-h.length*54)/2}}));
  let g='';hops.forEach((h,i)=>{if(!i)return;h.forEach(id=>D.filter(d=>d.down===id&&pos[d.up]&&(hops[i-1]||[]).includes(d.up)).forEach(d=>{const a=pos[d.up],b=pos[id];g+=`<path class="ln" d="M${a.x+140} ${a.y}C${a.x+165} ${a.y},${b.x-25} ${b.y},${b.x} ${b.y}" fill="none" stroke="#06222e" stroke-width="1.5"/>`}))});
  Object.entries(pos).forEach(([id,q])=>{const s=id===simP,cov=R.affectedProjects.find(a=>a.projectId===id)?.covered;g+=`<rect x="${q.x}" y="${q.y-15}" width="140" height="30" rx="15" fill="${s?'#ff2e7e':'#fff'}" stroke="${s?'#ff2e7e':cov?'#11795a':'#06222e'}"/><text x="${q.x+14}" y="${q.y+4}" font-size="12" font-weight="500" fill="${s?'#fff':'#06222e'}">${esc(pn(id).slice(0,18))}</text>`});
  const el=R.commitments.filter(c=>c.eligible),st1=el.filter(c=>c.stage<=1),casc=el.filter(c=>c.stage>1),S=R.summary;const fb=S.fundingByToken;
  out.innerHTML=`<div class="grid k4">${[['Projects reached',S.affectedProjectCount,''],['Furthest hop',hops.length-1,''],['Commitments that would trigger',S.eligibleCommitmentCount,''],['Funding gap',fb.reduce((a,t)=>a+num(t.fundingGap),0),' '+(fb[0]?.tokenSymbol||TOKSYM)]].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" data-count="${Math.round(k[1])}" data-suf="${esc(k[2])}">0</div></div>`).join('')}</div>
  <div class="card rv" style="margin-top:16px"><h2>Cascade <small>each column is one hop further downstream · green outline = covered by a commitment</small></h2><div class="scroll"><svg id="simsvg" width="${W}" height="${H}" role="img" aria-label="Incident cascade">${g}</svg></div></div>
  <div class="grid h2c" style="margin-top:16px">${card('Stage 1: commitments on '+esc(pn(simP)),st1.length?`<ul class="feed">${st1.map(c=>`<li><div><a href="#commitment-${c.commitmentId}">${esc(c.title)}</a><br><small>${money(num(c.fundedAmount),c.tokenSymbol)} funded · gap ${money(num(c.fundingGap),c.tokenSymbol)}</small></div>${pill('TRIGGERED')}</li>`).join('')}</ul>`:`<p class="muted">No active commitment on ${esc(pn(simP))} matches a ${human(simT).toLowerCase()} at ${human(simS).toLowerCase()} severity.</p>`)}
  ${card('Cascade: after each migration settles',casc.length?`<ul class="feed">${casc.map(c=>`<li><div><a href="#commitment-${c.commitmentId}">${esc(c.title)}</a><br><small>stage ${c.stage} · ${money(num(c.amount),c.tokenSymbol)}</small></div>${pill('TRIGGERED')}</li>`).join('')}</ul>`:`<p class="muted" style="margin-bottom:8px">No chain-reaction commitment would follow.</p><ul class="feed">${R.affectedProjects.map(a=>`<li><div>${plink(a.projectId)}</div><small>hop ${a.depth}${a.covered?' · covered':' · not covered'}</small></li>`).join('')||'<li class="muted">No downstream projects.</li>'}</ul>`)}</div>
  <p class="help" style="margin-top:10px">Simulated on the server in a read-only transaction: ${R.persisted?'saved':'nothing was saved'}. ${S.evaluatedCommitmentCount} commitment(s) evaluated.</p>`;
  armReveal(out);const s=$('#simsvg');if(!reduce)s.querySelectorAll('.ln').forEach((p,i)=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transition=`stroke-dashoffset .8s ${i*.1}s ease`;requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.strokeDashoffset=0}))})};
 $('#run').onclick=run;run()};

/* ---------- events ---------- */
V.events.after=()=>{const f=()=>{const t=$('#et').value,s=$('#es').value;const L=E.filter(e=>(!t||e.type===t)&&(!s||e.status===s)).sort((a,b)=>b.at-a.at);
 $('#elist').innerHTML=E.length?table([['Event'],['Project'],['Type'],['Severity'],['Source'],['Verified'],['Status'],['Date']],L.map(e=>({o:e,c:[`<b>${esc(e.title)}</b>`,esc(pn(e.proj)),human(e.type),pill(e.sev),pb(prov(e)),e.vs?pill(e.vs):'—',pill(e.status),fd(e.at)]})),e=>'event-'+e.id):'<div class="card empty rv">No events yet.</div>';bindRows();armReveal($('#elist'))};
 f();$('#et').onchange=f;$('#es').onchange=f;
 $('#newEv').onclick=()=>{if(needAuth())return;const mine=P.filter(p=>isMaint(p.id));if(!mine.length){toast('Only maintainers can register events. Register or join a project first.');return}
  modal(`<h2 id="mt">Register event</h2>${field('Project',sel_('nep',mine.map(p=>[p.id,p.name]),mine[0].id),'Projects you maintain.')}${field('Type',sel_('net',['RELEASE','BREAKING_CHANGE','SECURITY_ADVISORY','DEPRECATION','MAINTAINER_ABANDONMENT'],'RELEASE'))}${field('Severity',sel_('nes',['LOW','MEDIUM','HIGH','CRITICAL'],'MEDIUM'))}${field('Title','<input id="neti">')}<div class="grid h2c">${field('Version','<input id="nev" class="mono" placeholder="2.0.0">')}${field('Previous version','<input id="nepv" class="mono" placeholder="1.9.0">')}</div>${field('How it arrived',sel_('nesrc',[['GITHUB','GitHub release (verify against GitHub)'],['MANUAL','Manual entry'],['SIMULATED','Simulated demonstration event']],'MANUAL','How it arrived'),'Simulated events are labelled everywhere and never settle on-chain.')}${field('Source URL','<input id="neu" placeholder="https://github.com/…/releases/tag/…">','The same event twice is rejected by its fingerprint.')}<label class="chk"><input type="checkbox" id="nepr">Process it immediately</label><div id="neerr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="neok">Register</button></div>`);
  $('#neok').onclick=async()=>{const t=$('#neti').value.trim();if(t.length<3){$('#neerr').textContent='Give the event a title.';return}
   const b={projectId:$('#nep').value,type:$('#net').value,severity:$('#nes').value,title:t,source:$('#nesrc').value,process:$('#nepr').checked};[['version','#nev'],['previousVersion','#nepv'],['sourceUrl','#neu']].forEach(([k,s])=>{const v=$(s).value.trim();if(v)b[k]=v});
   $('#neok').disabled=true;try{const ev=await POST('/events',b);dirty=true;closeModal();toast('Event registered');location.hash='event-'+ev.id}catch(e){formErr('#neerr',e);$('#neok').disabled=false}}}};
impactTable=e=>{const im=e.impact;if(!im)return`<p class="help" style="margin:0 0 8px">Preview from declared ranges. The backend computes the stored verdicts when the event is processed.</p>${baseImpact(e)}`;
 const rows=[...(im.affectedProjects||[]),...(im.unaffectedProjects||[])];return rows.length?`<div class="tw"><table class="stack"><thead><tr><th>Project</th><th>Verdict</th><th>Range or path</th><th>Reason</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${plink(x.projectId)}</td><td>${verdict(x.verdict||'AFFECTED')}</td><td class="mono">${x.versionRange?esc(x.versionRange):x.viaProjectId?'via '+esc(pn(x.viaProjectId)):'—'}</td><td style="font-size:13px">${esc(x.reason||(x.depth>1?'Transitive dependent':''))}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No project depends on this one.</p>'};
V.event=id=>{const e=E.find(x=>x.id===id);const d=DETAIL.e&&DETAIL.e.id===id?DETAIL.e:null;const tc=d?d.triggeredCommitments:[];const ev=(e.impact?.evaluatedCommitments)||[];
 return head(esc(e.title),`${human(e.type)} on ${plink(e.proj)}${e.ver?`, ${esc(e.prev||'?')} → ${esc(e.ver)}`:''}.`,`${e.vs&&e.vs!=='VERIFIED'?'<button class="btn" id="verify">Verify on GitHub</button>':''}${e.status==='RECEIVED'||e.status==='FAILED'?'<button class="btn pri" id="proc">Process event</button>':''}`,`<a href="#events">Event monitor</a> / ${esc(e.title)}`)+
 `<div class="grid c2"><div class="grid" style="align-content:start">${card('Version-aware impact',`<p class="muted" style="font-size:13px;margin-bottom:10px">Each dependent's declared range is checked against ${esc(e.prev||'?')} → ${esc(e.ver||'?')}. Only affected projects are notified, and a commitment on an unaffected project fails its versionImpact check.</p>${impactTable(e)}`)}
 ${card('Triggered commitments',tc.length?`<ul class="feed">${tc.map(c=>`<li><a href="#commitment-${c.id}">${esc(c.title)}</a>${pill(c.status)}</li>`).join('')}</ul>`:`<p class="muted">${e.status==='PROCESSED'?'None: no active commitment met every condition.':'None yet. Processing checks every active commitment.'}</p>`)}
 ${ev.length?card('Condition checks',ev.map(x=>`<details><summary>${esc(C.find(c=>c.id===x.commitmentId)?.title||x.commitmentId)} · ${x.eligible?'eligible':'not eligible'}</summary><ul class="checks">${x.checks.map(k=>`<li><span class="${k.passed?'y':'x'}">${k.passed?'✓':'✕'}</span><b>${esc(k.condition)}</b>&nbsp;${esc(k.detail)}</li>`).join('')}</ul></details>`).join('')):''}
 ${e.err?`<div class="warn rv">${esc(e.err)}</div>`:''}</div>
 ${card('Details',kv([['Status',pill(e.status)],['Severity',pill(e.sev)],['Provenance',pb(prov(e))],['Arrived via',VIA[e.via]||'—'],['Verification',e.vs?pill(e.vs):'Not applicable'],['Verification detail',e.vdetail?esc(e.vdetail):'—'],['Occurred',fd(e.at)],['Source URL',e.url?`<a href="${esc(e.url)}" rel="noopener" target="_blank">${esc(e.url.replace(/^https?:\/\//,'').slice(0,48))}</a>`:'—'],['External id',e.ext?`<span class="mono">${esc(e.ext)}</span>`:'—'],['Affected range',e.range?`<span class="mono">${esc(e.range)}</span>`:'—']]),'style="align-self:start"')}</div>`};
V.event.after=id=>{const e=E.find(x=>x.id===id);
 $('#verify')&&($('#verify').onclick=()=>act('#verify',()=>POST('/chain/events/'+e.id+'/verify'),r=>'Verification: '+human(r.status)+(r.detail?' · '+r.detail:''),{label:'Checking GitHub…'}));
 $('#proc')&&($('#proc').onclick=()=>act('#proc',()=>POST('/events/'+e.id+'/process'),r=>{const n=r.impactSummary?.triggeredCommitmentIds?.length||0;return`Event processed; ${n} commitment${n===1?'':'s'} triggered`},{label:'Processing…'}))};

/* ---------- migrations and reviews ---------- */
V.migration.after=id=>{const m=PR.find(x=>x.id===id);
 $('#refresh').onclick=()=>act('#refresh',()=>POST('/migrations/'+m.id+'/refresh-metadata'),r=>'Metadata '+human(r.metadataStatus).toLowerCase(),{label:'Fetching…'});
 $('#sign')&&($('#sign').onclick=()=>act('#sign',async()=>{const info=await GET('/chain/migrations/'+m.id+'/release-approval');if(!window.ethereum)throw new Error('Signing a release needs MetaMask with a registered approver wallet.');const [a]=await ethereum.request({method:'eth_requestAccounts'});const td=info.typedData;
   const sig=await ethereum.request({method:'eth_signTypedData_v4',params:[a,JSON.stringify({domain:td.domain,types:{EIP712Domain:[{name:'name',type:'string'},{name:'version',type:'string'},{name:'chainId',type:'uint256'},{name:'verifyingContract',type:'address'}],...td.types},primaryType:td.primaryType,message:td.message})]});return POST('/chain/migrations/'+m.id+'/release-signature',{signature:sig})},'Release signature stored',{label:'Waiting for signature…'}))};
V.reviews=()=>{const q=PR.filter(m=>m.review==='PENDING_REVIEW'||m.review==='CHANGES_REQUESTED');
 return head('Maintainer review','Migrations waiting for an upstream or sponsor maintainer. The backend decides who may review: not the submitter, and not the downstream project\'s maintainers.')+(q.length?`<div class="grid">${q.map(m=>{const c=C.find(x=>x.id===m.c);const el=RVW[m.id]||{};const ok=m.ap.filter(a=>a[2]==='APPROVE').length;const need=c.ms[m.ms]?.approvals||c.appr;return`<div class="card rv"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h2><a href="#migration-${m.id}">#${m.num} ${esc(m.title)}</a></h2><p class="muted" style="margin-top:4px">${esc(pn(c.down))} migrating off ${esc(pn(c.up))} · ${money(c.ms[m.ms]?.amount??c.amt,c.tok)} on approval · ${ok} of ${need} approvals</p></div>${pill(m.review)}</div>
 ${el.canReview?`<div style="margin-top:12px">${field('Comment',`<textarea id="cm-${m.id}" placeholder="Optional"></textarea>`)}</div>${el.requiresReleaseSignature?'<p class="help">This commitment is registered on-chain: approving also needs your EIP-712 release signature (MetaMask).</p>':''}<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-rev="APPROVE" data-m="${m.id}">Approve</button><button class="btn" data-rev="REQUEST_CHANGES" data-m="${m.id}">Request changes</button><button class="btn" data-rev="REJECT" data-m="${m.id}">Reject</button></div>`:`<p class="help" style="margin-top:10px">You can't review this one: ${esc(el.reason||'not eligible')}.</p>`}</div>`}).join('')}</div>`:'<div class="card empty rv">No migrations are waiting for review.</div>')};
V.reviews.after=()=>$$('[data-rev]').forEach(b=>b.onclick=()=>{if(needAuth())return;const id=b.dataset.m,d=b.dataset.rev,cm=$('#cm-'+id).value.trim();const body={decision:d};if(cm)body.comment=cm;act(b,()=>POST('/migrations/'+id+'/approvals',body),'Review recorded: '+human(d))});

/* ---------- executions ---------- */
V.execution.after=id=>{const x=X.find(e=>e.id===id);
 $('#retry')&&($('#retry').onclick=()=>act('#retry',()=>POST('/executions/'+x.id+'/retry'),'New release attempt created',{after:r=>{location.hash='execution-'+r.id}}));
 $('#pkg').onclick=async()=>{modal('<h2 id="mt">Release package</h2><p class="muted">Loading…</p>');try{const r=await GET('/chain/executions/'+x.id+'/release-package');modal(`<h2 id="mt">Release package</h2><p class="muted">${r.ready?'Ready: what the relayer submits to EscrowManager to release this milestone.':'Not ready yet.'}</p>${r.blockers?.length?`<ul class="checks">${r.blockers.map(b=>`<li><span class="x">✕</span>${esc(b)}</li>`).join('')}</ul>`:''}<pre class="mono note" style="white-space:pre-wrap;margin:0 0 12px;max-height:300px;overflow:auto">${esc(JSON.stringify(r.call||{signatures:r.signatures},null,2))}</pre><button class="btn" data-close>Close</button>`)}catch(e){modal(`<h2 id="mt">Release package</h2><p class="muted">${esc(e.message)}</p><button class="btn" data-close>Close</button>`)}}};

/* ---------- notifications ---------- */
V.notifications=()=>head('Notifications',`${N.filter(n=>!n.read).length} unread.`,`<button class="btn" id="readall">Mark all read</button>`)+
 (N.length?`<div class="card rv"><ul class="feed">${N.map(n=>`<li style="${n.read?'':'font-weight:500'}"><div><a href="#${n.ent}" data-nid="${n.id}">${esc(n.title)}</a><br><small>${esc(n.body)} · ${fd(n.at)}</small></div>${n.read?'<span class="muted" style="font-size:12px">Read</span>':`<button class="btn sm" data-read="${n.id}">Mark read</button>`}</li>`).join('')}</ul></div>`:'<div class="card empty rv">No notifications yet.</div>');
V.notifications.after=()=>{$('#readall').onclick=()=>act('#readall',()=>POST('/notifications/read-all'),r=>`${r.updated} marked read`);$$('[data-read]').forEach(b=>b.onclick=()=>act(b,()=>PATCH('/notifications/'+b.dataset.read+'/read'),null));$$('[data-nid]').forEach(a=>a.onclick=()=>{const n=N.find(x=>x.id===a.dataset.nid);if(!n.read){n.read=true;dirty=true;PATCH('/notifications/'+n.id+'/read').catch(()=>{})}})};

/* ---------- chain ---------- */
V.chain=()=>{const {cf,st}=CHAIN||{};const h=st&&!st.error?st:null;const on=cf&&cf.enabled;
 return head('Chain status','Contracts, the event listener and the relayer. On-chain features only run when the backend has blockchain support switched on.')+
 (on?'':`<div class="notice rv"><b>Blockchain support is off.</b><span>This server runs with BLOCKCHAIN_ENABLED=false, so deposits stay pending, releases are not sent and the faucet is closed. Everything off-chain works.</span></div>`)+
 `<div class="grid k4">${[['Network',esc(cf?.chainName||'—'),'chain id '+(cf?.chainId??'—')],['Health',h?(h.health.healthy?'Healthy':on?'Problems':'Off'):'—',h?h.health.problems.slice(0,1).map(esc).join('')||'all checks pass':esc(st?.error||'')],['Listener',h&&h.lastProcessedBlock!=null?'Block '+fmt(h.lastProcessedBlock):'Idle',h?`${fmt(h.processedLogs.APPLIED||0)} applied · ${fmt(h.processedLogs.IGNORED||0)} ignored · ${fmt(h.processedLogs.REJECTED||0)} rejected`:''],['Relayer queue',h?h.openTransactions:'—','open backend transactions']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" style="font-size:22px">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}</div>
 <div class="grid h2c" style="margin-top:16px">${user?card('Your wallet','<div id="cwal" aria-live="polite"><p class="muted">Checking your wallet…</p></div>'):''}${card('Contracts',cf?.contracts?`<ul class="feed">${[['CommitmentRegistry',cf.contracts.CommitmentRegistry],['EscrowManager',cf.contracts.EscrowManager],['Test token',cf.testToken?.address]].filter(x=>x[1]).map(([n,a])=>`<li><div><b>${n}</b><br>${hash(a)}</div></li>`).join('')}</ul>`:'<p class="muted">No contract addresses configured.</p>'+`<p class="help">Finality: ${esc(String(cf?.finality??'—'))} · RPC ${esc(cf?.publicRpcUrl||'—')}</p>`+'<button class="btn sm" id="vfy" style="margin-top:10px">Re-run network checks</button>')}
 ${card('Test token faucet',`<p class="muted" style="margin-bottom:12px">${cf?.faucet?.available?`Mints ${fmt(cf.faucet.amount)} test tokens to your wallet, once every ${Math.round(cf.faucet.cooldownSeconds/60)} minutes.`:'The faucet is not available on this server.'}</p><button class="btn pri" id="faucet" ${cf?.faucet?.available?'':'disabled'}>Request ${fmt(cf?.faucet?.amount||0)} test tokens</button>`)}</div>
 <h2 style="margin:24px 0 12px">Recent rejected logs</h2>${h&&h.recentRejections.length?table([['Event'],['Commitment'],['Tx'],['Reason']],h.recentRejections.map(r=>({o:r,c:[`<span class="mono">${esc(r.eventName)}</span>`,r.commitmentId?esc(C.find(c=>c.id===r.commitmentId)?.title||r.commitmentId):'—',hash(r.txHash),esc(r.detail||'')]}))):'<div class="card empty rv">No rejected logs.</div>'}`};
V.chain.after=()=>{if(user)walletSummaryInto('#cwal');$('#faucet').onclick=()=>act('#faucet',()=>POST('/chain/faucet'),r=>'Faucet sent · '+sa(r.txHash),{label:'Sending…'});
 $('#vfy')&&($('#vfy').onclick=()=>{if(user.role!=='ADMIN'){toast('Admin only. Admins are the wallets in ADMIN_WALLET_ADDRESSES on the server.');return}act('#vfy',()=>POST('/chain/status/verify'),'Network checks re-run')})};

/* ---------- audit: GET /audit?entityType&entityId ---------- */
let audT='Commitment',audId='';
const AUDS={Commitment:()=>C.map(c=>[c.id,c.title]),Project:()=>P.map(p=>[p.id,p.name]),Event:()=>E.map(e=>[e.id,e.title]),MigrationPR:()=>PR.map(m=>[m.id,'#'+m.num+' '+m.title]),Execution:()=>X.map(x=>[x.id,x.id.slice(0,8).toUpperCase()+' · '+(C.find(c=>c.id===x.c)?.title||'')]),Dependency:()=>D.map(d=>[d.id,pn(d.up)+' → '+pn(d.down)]),EscrowRecord:()=>ES.map(r=>[r.id,human(r.type)+' · '+fmt(r.amt)+' · '+(C.find(c=>c.id===r.c)?.title||'')])};
V.audit=()=>{const opts=AUDS[audT]();if(!opts.some(o=>o[0]===audId))audId=opts[0]?.[0]||'';
 return head('Audit log','Every change made through the API, and who made it. Pick a record to read its trail.')+`<div class="filters">${sel_('aty',Object.keys(AUDS).map(k=>[k,{MigrationPR:'Migration PR',EscrowRecord:'Escrow record'}[k]||k]),audT,'Record type')}${opts.length?sel_('aid',opts.map(([v,t])=>[v,String(t).slice(0,70)]),audId,'Record'):''}</div><div id="alist">${opts.length?'<div class="card rv"><p class="muted">Loading…</p></div>':'<div class="card empty rv">No records of this type yet.</div>'}</div>`};
V.audit.after=async()=>{$('#aty').onchange=()=>{audT=$('#aty').value;audId='';render()};if(!audId)return;$('#aid').onchange=()=>{audId=$('#aid').value;render()};
 try{const a=await GET('/audit',{entityType:audT,entityId:audId});$('#alist').innerHTML=a.length?auditTable(a):'<div class="card empty rv">No audit entries for this record.</div>'}catch(e){$('#alist').innerHTML=errBox(e)}armReveal($('#alist'))};

/* ---------- profile ---------- */
V.profile=()=>head('Profile','Your wallet identity, role and the projects you maintain.')+`<div class="grid h2c">${card('Account',kv([['Wallet',`<span class="mono" style="overflow-wrap:anywhere">${esc(user.full)}</span>`],['Role',pill(user.role)],['Signed in with','Wallet signature (EIP-4361 message)']])+`<div class="grid" style="margin-top:14px;gap:10px">${field('Display name',`<input id="dn" value="${esc(user.name)}">`)}${field('GitHub username',`<input id="dgh" value="${esc(user.gh)}">`)}${field('Email',`<input id="dem" type="email" value="${esc(user.email)}">`,'Only you see this.')}</div><div id="perr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm pri" id="savep">Save</button><button class="btn sm" id="out">Sign out</button></div><p class="help">Signing out ends your NEXORA session. It does not disconnect MetaMask: to remove this site's access, use MetaMask → Connected sites.</p>`)}
 <div class="grid" style="align-content:start">${card('Wallet','<div id="pwal" aria-live="polite"><p class="muted">Checking your wallet…</p></div>')}${card('Role',`<p class="muted">${user.role==='ADMIN'?'You are an admin: you can expire overdue commitments, re-run chain checks and change other users\' roles.':'Admins are the wallets listed in ADMIN_WALLET_ADDRESSES on the server. They can expire overdue commitments, re-run chain checks and change roles.'}</p>`)}
 ${card('Projects you maintain',`<ul class="feed">${user.projects.map(m=>`<li>${plink(m.project.id)}<small>${human(m.role)}</small></li>`).join('')||'<li class="muted">None</li>'}</ul>`)}</div></div>`;
V.profile.after=()=>{$('#savep').onclick=async()=>{const b={displayName:$('#dn').value.trim()||null,githubUsername:$('#dgh').value.trim()||null,email:$('#dem').value.trim()||null};$('#savep').disabled=true;try{await PATCH('/users/me',b);await loadMe();toast('Profile saved');render()}catch(e){formErr('#perr',e);$('#savep').disabled=false}};
 $('#out').onclick=()=>{dropSession();dirty=true;toast('Signed out');location.hash='home'};walletSummaryInto('#pwal')};

/* ---------- journey: GET /commitments/:id/journey ---------- */
const pref=p=>p?`<a href="#project-${p.id}">${esc(p.name)}</a>`:'—';
const provK=k=>PROV[k]?pb(k):`<span class="pill p-n">${esc(human(k))}</span>`;
function jEvent(ev,label){return`<div class="jn ev"><div class="card rv"><div class="jk">${label}</div><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0"><a href="#event-${ev.id}">${esc(ev.title)}</a></h3>${provK(ev.provenance)}</div>
 <div class="grid h2c" style="margin-top:10px">${kv([['Project',pref(ev.project)],['Version',ev.version?`<span class="mono">${esc(ev.previousVersion||'?')} → ${esc(ev.version)}</span>`:'—'],['Type',human(ev.type)],['Severity',pill(ev.severity)]])}${kv([['Registered by',ev.automated?'Automated':ev.registeredBy?esc(ev.registeredBy.displayName||sa(ev.registeredBy.walletAddress)):'—'],['Verification',['SIMULATED','CHAIN_REACTION'].includes(ev.source)?'<span class="muted">Not applicable</span>':pill(ev.verificationStatus)],['Recorded',fd(D8(ev.occurredAt||ev.createdAt))],['Affected',ev.impact?(ev.impact.affectedProjects||[]).length+' of '+((ev.impact.affectedProjects||[]).length+(ev.impact.unaffectedProjects||[]).length)+' dependents':'Not processed']])}</div>
 ${ev.impact?`<details style="margin-top:10px"><summary>Version-aware impact</summary>${impactTable({impact:ev.impact})}</details>`:''}</div>${(ev.commitments||[]).map(jc).join('')||'<p class="muted" style="margin:0 0 12px 26px;font-size:13px">No commitment was triggered by this event.</p>'}</div>`}
function jc(c){const b=c.funding.balances,focus=JOURNEY.focusCommitmentId===c.id;
 return`<div class="jn${focus?' focus':''}"><div class="card rv"><div class="jk">${c.onchain.parentCommitment?'Commitment set off by a parent payment':'Commitment triggered by the event'}${focus?' · this commitment':''}</div>
 <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0"><a href="#commitment-${c.id}">${esc(c.title)}</a></h3><span style="display:flex;gap:6px;flex-wrap:wrap">${pill(c.status)}${c.network?`<span class="pill p-n">${esc(c.network.name)} · ${c.network.chainId}</span>`:'<span class="pill p-n">Off-chain</span>'}</span></div>
 <p class="muted" style="font-size:13px;margin:4px 0 0">${pref(c.sponsor)} pays ${pref(c.downstream)} to migrate off ${pref(c.upstream)} · ${money(num(c.amount),c.tokenSymbol)} in ${c.milestones.length} milestone${c.milestones.length>1?'s':''}</p>
 ${stat4({d:num(b.deposited),rl:num(b.released),rf:num(b.refunded),h:num(b.held)})}
 <div class="grid h2c"><div><div class="jk">Milestones</div><ul class="feed">${c.milestones.map(m=>`<li><span>${m.index+1}. ${esc(m.title)}</span><span style="display:flex;gap:6px;align-items:center">${money(num(m.amount),c.tokenSymbol)} ${pill(m.status)}</span></li>`).join('')}</ul></div>
 <div><div class="jk">Migration and approvals</div>${c.migrations.length?`<ul class="feed">${c.migrations.map(m=>{const ok=m.approvals.filter(a=>a.decision==='APPROVE').length,sg=m.approvals.filter(a=>a.signed).length;return`<li><div><a href="#migration-${m.id}">${esc(m.prUrl.split('/').slice(-3).join(' ').replace(' pull ',' #'))}</a> ${m.merged?'<span class="pill p-ok">Merged (GitHub)</span>':''}<br><small>${ok} of ${c.requiredApprovals} approvals${sg?' · '+sg+' EIP-712 signed':''}</small></div>${pill(m.reviewStatus)}</li>`}).join('')}</ul>`:'<p class="muted" style="font-size:13px">No PR submitted yet.</p>'}</div></div>
 <div class="jk" style="margin-top:12px">Transactions</div><ul class="feed">${[...(c.onchain.registeredTxHash?[['REGISTER',c.onchain.registeredTxHash,null]]:[]),...c.escrowRecords.filter(r=>r.txHash).map(r=>[r.type+' · '+r.status.toLowerCase().replace(/_/g,' '),r.txHash,r.createdAt]),...c.transactions.filter(t=>t.txHash).map(t=>[t.kind+' · '+t.status.toLowerCase(),t.txHash,null])].map(t=>`<li><div><span class="mono" style="font-size:12px">${esc(t[0])}</span><br>${hash(t[1])}</div><small>${t[2]?fd(D8(t[2])):''}</small></li>`).join('')||'<li class="muted">None</li>'}</ul>
 ${c.executions.length?`<div class="jk" style="margin-top:12px">Payments</div><ul class="feed">${c.executions.map(x=>`<li><div><a href="#execution-${x.id}">Milestone ${x.milestoneIndex+1}</a> · ${money(num(x.amount),x.tokenSymbol)}<br>${hash(x.txHash)}${x.failureReason?`<br><small>${esc(x.failureReason)}</small>`:''}</div>${pill(x.status)}</li>`).join('')}</ul>`:''}</div>
 ${c.executions.flatMap(x=>(x.reactions||[]).map(r=>jEvent(r,`Reaction event · milestone ${x.milestoneIndex+1} payment confirmed`))).join('')}</div>`}
V.journey=id=>{const J=JOURNEY;const c=C.find(x=>x.id===id);
 return head('Chain of consequences','Everything this commitment belongs to, from the upstream event to the commitments its payments set off. Read-only, from stored records (GET /commitments/:id/journey).',setOff().some(x=>x.id===id)?`<a class="btn" href="#demo?c=${id}">Open as guided demo</a>`:'',`<a href="#commitments">Commitment studio</a> / <a href="#commitment-${id}">${esc(c.title)}</a> / Journey`)+
 `<div class="jflow">${J.root?jEvent(J.root,'Upstream event · root of the chain'):`<div class="note rv" style="margin-bottom:12px">No upstream event has triggered this commitment yet.</div>${J.commitments.map(jc).join('')}`}</div>`};

/* ---------- system health: live probes ---------- */
const PROBE=[['/health','Overall status. Always answers 200: ok or degraded.'],['/health/live','Liveness. Answers while the process runs; never touches the database.'],['/health/ready','Readiness. 200 when PostgreSQL answers, else 503. Cloud Run uses it as the startup probe.']];
V.health=()=>head('System health','Live answers from the API\'s health routes. They are public and show no host names in production.',`<button class="btn" id="hall">Probe all</button>`)+
 `<div class="grid k4">${[['API','<span id="kapi">…</span>',`<span class="mono" style="font-size:12px">${esc(API)}</span>`],['Database','<span id="kdb">…</span>','PostgreSQL via Prisma'],['Uptime','<span id="kup">…</span>','since the last restart'],['Signed in',user?'Yes':'No',user?esc(user.address):'health needs no sign-in']].map(k=>`<div class="card kpi rv"><div class="l">${k[0]}</div><div class="v" style="font-size:22px">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:16px">${PROBE.map((p,i)=>card(`<span class="mono">GET ${p[0]}</span>`,`<p class="muted" style="font-size:13px;margin-bottom:10px">${p[1]}</p><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span id="hs${i}"><span class="pill p-n">Not probed</span></span><small class="muted" id="hl${i}">—</small></div><pre class="mono note" id="hb${i}" style="white-space:pre-wrap;margin:0 0 10px;font-size:12px">—</pre><button class="btn sm" data-probe="${i}">Probe</button>`)).join('')}</div>
 <div style="margin-top:16px">${card('Protections','<ul class="feed">'+[['CORS','Only the exact origins in CORS_ORIGINS; methods GET POST PATCH DELETE.'],['Security headers','Content-Security-Policy, no-sniff, frame denial on every response; HSTS over HTTPS.'],['Rate limits','API_RATE_LIMIT_PER_MINUTE per IP for the whole API; AUTH_RATE_LIMIT_PER_MINUTE on sign-in.'],['Webhook signatures','HMAC-SHA256 with each project\'s own secret, compared in constant time.'],['Sign-in','One-time EIP-4361 messages bound to AUTH_DOMAIN, at most 5 open per wallet.'],['Logging','Structured JSON for Cloud Logging, without request bodies.']].map(([k,v])=>`<li><div><b>${k}</b><br><small>${v}</small></div>${pill('ACTIVE')}</li>`).join('')+'</ul>')}</div>`;
V.health.after=()=>{const probe=async i=>{const s=$('#hs'+i);s.innerHTML='<span class="pill p-n">Probing…</span>';const t=performance.now();let st=0,body;
  try{const r=await fetch(API+PROBE[i][0],{headers:{Accept:'application/json'}});st=r.status;body=await r.json().catch(()=>({}))}catch(e){body={error:'API unreachable at '+API}}
  if(!$('#hb'+i))return;$('#hb'+i).textContent=JSON.stringify(body,null,2);s.innerHTML=st>=200&&st<300?pill('OK'):`<span class="pill p-bad">${st||'Down'}</span>`;$('#hl'+i).textContent=(st||'no answer')+' · '+Math.round(performance.now()-t)+' ms';
  if(i===0){$('#kapi').textContent=st?human(body.status||'ok'):'Down';$('#kdb').textContent=body.database?(body.database.reachable?'Reachable':body.database.configured?'Unreachable':'Not configured'):'—';const u=body.uptimeSeconds;$('#kup').textContent=u==null?'—':u<3600?Math.round(u/60)+' min':(u/3600).toFixed(1)+' h'}};
 $$('[data-probe]').forEach(b=>b.onclick=()=>probe(+b.dataset.probe));$('#hall').onclick=()=>[0,1,2].forEach(probe);[0,1,2].forEach(probe)};

syncUser=function(){const b=$('#walletBtn'),s=NexoraWallet.buttonState({available:WS.available,status:WS.status,account:WS.account,accountsKnown:WS.known,chainId:WS.chainId,expectedChainId:WS.expected,sessionAddress:user?.full,localWallet:!!(user&&devKeyFor(user.full))});b.textContent=s.label;b.title=s.title||(s.kind==='failed'&&WS.err?WS.err:'');b.dataset.state=s.kind;b.classList.toggle('mono',s.kind==='connected');const u=N.filter(n=>!n.read).length;$('#ncount').textContent=user&&u?u:''};
/* start empty: the sample records above are replaced by API data on the first load */
[P,D,C,E,PR,X,ES,N,AU].forEach(a=>a.length=0);Object.keys(RISK).forEach(k=>delete RISK[k]);

/* ---------- project metadata (PATCH /projects/:id) and escrow balances (GET /commitments/:id/funding) ---------- */
const projAfter0=V.project.after;
V.project.after=id=>{projAfter0(id);const p=P.find(x=>x.id===id);if(!isMaint(p.id)||p.status==='ARCHIVED')return;
 const b=document.createElement('button');b.className='btn';b.id='editp';b.textContent='Edit';$('#arch')?$('#arch').before(b):$('#gfocus').before(b);
 b.onclick=()=>{modal(`<h2 id="mt">Edit ${esc(p.name)}</h2>${field('Display name',`<input id="epn" value="${esc(p.name)}">`)}${field('Description',`<textarea id="epd">${esc(p.desc)}</textarea>`)}<div class="grid h2c">${field('Ecosystem',sel_('epe',['NPM','PYPI','MAVEN','CARGO','GO','RUBYGEMS','NUGET','OTHER'],p.eco))}${field('Package name',`<input id="epk" class="mono" value="${esc(p.pkg||'')}">`)}</div>${field('Homepage',`<input id="eph" value="${esc(p.home||'')}" placeholder="https://…">`)}${field('Payout address',`<input id="epa" class="mono" value="${esc(p.payout||'')}" placeholder="0x…">`,'Where released migration funds are sent.')}<div id="eperr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="epok">Save</button></div>`);
  $('#epok').onclick=async()=>{const v=s=>$(s).value.trim()||null;const body={name:$('#epn').value.trim(),description:v('#epd'),ecosystem:$('#epe').value,packageName:v('#epk'),homepageUrl:v('#eph'),payoutAddress:v('#epa')};$('#epok').disabled=true;
   try{await PATCH('/projects/'+p.id,body);dirty=true;closeModal();toast('Project updated');render()}catch(e){formErr('#eperr',e);$('#epok').disabled=false}}}};
const comAfter0=V.commitment.after;
V.commitment.after=id=>{comAfter0(id);const f=DETAIL.f;const c=C.find(x=>x.id===id);if(!f||f.commitmentId!==id)return;const b=f.balances,t=c.tok;
 const el=document.createElement('div');el.className='grid h2c';el.style.marginBottom='16px';
 el.innerHTML=card('Escrow balances',`${stat4({d:num(b.deposited),rl:num(b.released),rf:num(b.refunded),h:num(b.held)})}${kv([['Committed',money(num(f.amount),t)],['Confirmed',money(num(f.confirmedAmount),t)],['Pending confirmation',money(num(f.pendingAmount),t)],['Still needed',money(num(f.fundingGap),t)],['Locked for open milestones',money(num(b.locked),t)],['Books balance',b.invariantHolds?'<span class="pill p-ok">Yes</span>':'<span class="pill p-bad">No: check the ledger</span>']])}`)+
  card('Per milestone',`<ul class="feed">${b.milestones.map(m=>`<li><div>${m.index+1}. ${esc(m.title)}<br><small>released ${fmt(num(m.releasedAmount))} · refunded ${fmt(num(m.refundedAmount))} · remaining ${fmt(num(m.remainingAmount))}</small></div>${pill(m.status)}</li>`).join('')}</ul>`);
 $('[data-pane="2"]').prepend(el)};

/* ---------- Users & roles: GET /users/:id, PATCH /users/:id/role (admin) ---------- */
I.users='<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0121.5 19"/>';
NAV[NAV.length-1][1].splice(3,0,['users','Users & roles']);
let USERS=[],USERQ='',USERROLE='';
async function loadUsers(){
 const ms=(await Promise.all(P.map(p=>GET('/projects/'+p.id+'/maintainers').catch(()=>[])))).flat();
 const by={};const add=(id,extra)=>{if(!id)return;by[id]=by[id]||{id,projects:[]};if(extra)by[id].projects.push(extra)};
 ms.forEach(m=>add(m.userId,{pid:m.projectId,role:m.role}));PR.forEach(m=>{add(m.submitter);m.ap.forEach(a=>add(a[4]))});add(user.id);
 const rows=await Promise.all(Object.values(by).map(u=>GET('/users/'+u.id).then(d=>({...d,projects:u.projects})).catch(()=>null)));
 USERS=rows.filter(Boolean).sort((a,b)=>(a.role===b.role?0:a.role==='ADMIN'?-1:1)||String(a.displayName||a.walletAddress).localeCompare(String(b.displayName||b.walletAddress)))}
const uname=u=>u.displayName?esc(u.displayName):`<span class="mono">${esc(sa(u.walletAddress))}</span>`;
V.users=()=>{const admin=user.role==='ADMIN',q=USERQ.toLowerCase();const L=USERS.filter(u=>(!USERROLE||u.role===USERROLE)&&(!q||[u.displayName,u.walletAddress,u.githubUsername].join(' ').toLowerCase().includes(q)));
 const kpi=(l,v,d,isNum)=>`<div class="card kpi rv"><div class="l">${l}</div><div class="v" ${isNum?`data-count="${v}"`:'style="font-size:22px"'}>${isNum?0:v}</div><div class="d">${d}</div></div>`;
 return head('Users & roles','Everyone who appears on a project, a migration or a review. Admins can change roles; every change is written to the audit log.',`<button class="btn" id="ulook">Look up by id</button>`)+
 (admin?'':`<div class="notice rv"><b>Read-only.</b><span>Only admins can change roles. Admins are the wallets in ADMIN_WALLET_ADDRESSES on the server, or users an admin promoted here.</span></div>`)+
 `<div class="grid k4">${kpi('Users',USERS.length,'known from projects and reviews',1)}${kpi('Admins',USERS.filter(u=>u.role==='ADMIN').length,'can expire commitments and change roles',1)}${kpi('Maintainers',USERS.filter(u=>u.projects.length).length,'maintain at least one project',1)}${kpi('You',admin?'Admin':'User',esc(user.address),0)}</div>
 <div class="filters" style="margin-top:16px"><input id="uq" placeholder="Search name, wallet or GitHub" aria-label="Search users" value="${esc(USERQ)}">${sel_('ur',[['','All roles'],['ADMIN','Admins'],['USER','Users']],USERROLE,'Role')}</div>`+
 table([['User'],['Wallet'],['GitHub'],['Projects'],['Joined'],['Role']],L.map(u=>({o:u,c:[`<b>${uname(u)}</b>${u.id===user.id?' <small class="muted">· you</small>':''}`,`<span class="mono" style="font-size:12px">${esc(sa(u.walletAddress))}</span>`,u.githubUsername?esc(u.githubUsername):'—',u.projects.map(x=>`${plink(x.pid)} <small class="muted">${human(x.role)}</small>`).join('<br>')||'<span class="muted">—</span>',fd(D8(u.createdAt)),
  admin?`<span style="display:flex;gap:6px;align-items:center">${sel_('role-'+u.id,['USER','ADMIN'],u.role,'Role of '+(u.displayName||u.walletAddress))}<button class="btn sm" data-setrole="${u.id}">Save</button></span>`:pill(u.role)]})),u=>'users?u='+u.id)};
function userModal(id){modal(`<h2 id="mt">User</h2><p class="muted">Loading…</p>`);
 Promise.all([GET('/users/'+id),GET('/audit',{entityType:'User',entityId:id}).catch(()=>[])]).then(([u,a])=>{const k=USERS.find(x=>x.id===id);
  modal(`<h2 id="mt">${uname(u)}</h2>${kv([['Wallet',`<span class="mono" style="overflow-wrap:anywhere">${esc(u.walletAddress)}</span>`],['Role',pill(u.role)],['GitHub',u.githubUsername?esc(u.githubUsername):'—'],['Joined',fd(D8(u.createdAt))],['User id',`<span class="mono" style="font-size:12px">${esc(u.id)}</span>`],['Projects',k&&k.projects.length?k.projects.map(x=>`${plink(x.pid)} (${human(x.role).toLowerCase()})`).join(', '):'—']])}
  <div class="jk" style="margin-top:14px">Account history</div>${a.length?`<ul class="feed">${a.slice().reverse().map(x=>`<li><div><span class="mono" style="font-size:12px">${esc(x.action)}</span><br><small>${x.action==='user.role_changed'&&x.metadata?esc(`${human(x.metadata.from||'?')} → ${human(x.metadata.to||'?')}`)+' · ':''}by ${x.actor?esc(x.actor.displayName||sa(x.actor.walletAddress)):'system'}</small></div><small>${fd(D8(x.createdAt))}</small></li>`).join('')}</ul>`:'<p class="muted" style="font-size:13px">No account changes recorded.</p>'}<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Close</button></div>`)}).catch(e=>modal(`<h2 id="mt">User</h2><p class="muted">${esc(e.message)}</p><button class="btn" data-close>Close</button>`))}
V.users.after=()=>{const q=(location.hash.match(/u=([\w-]+)/)||[])[1];if(q){history.replaceState(null,'','#users');userModal(q)}
 const filt=()=>{$$('#view tbody tr').forEach(tr=>{const u=USERS.find(x=>'users?u='+x.id===tr.dataset.go);const s=USERQ.toLowerCase();tr.hidden=!!u&&((USERROLE&&u.role!==USERROLE)||(s&&![u.displayName,u.walletAddress,u.githubUsername].join(' ').toLowerCase().includes(s)))})};
 $('#uq').oninput=e=>{USERQ=e.target.value;filt()};
 $('#ur').onchange=e=>{USERROLE=e.target.value;filt()};
 $('#ulook').onclick=()=>{modal(`<h2 id="mt">Look up a user</h2>${field('User id',`<input id="luid" class="mono" placeholder="00000000-0000-0000-0000-000000000000">`,'The id appears in audit entries and API responses.')}<div id="luerr" class="help" style="color:var(--bad)"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="luok">Open</button></div>`);$('#luok').onclick=()=>{const v=$('#luid').value.trim();if(!/^[0-9a-f-]{36}$/i.test(v)){$('#luerr').textContent='Enter a user id (a UUID).';return}userModal(v)}};
 $$('[data-setrole]').forEach(b=>b.onclick=()=>{const id=b.dataset.setrole,u=USERS.find(x=>x.id===id),to=$('#role-'+id).value;if(to===u.role){toast('No change');return}
  const self=id===user.id;modal(`<h2 id="mt">Make ${uname(u)} ${to==='ADMIN'?'an admin':'a regular user'}?</h2><p class="muted">${to==='ADMIN'?'Admins can expire overdue commitments, re-run chain checks and change anyone\'s role.':'They lose admin rights at once.'}${self?' <b>This is your own account:</b> you lose admin rights until another admin restores them, or until you sign in again if your wallet is in ADMIN_WALLET_ADDRESSES.':''} The change is written to the audit log.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="rlok">Change role</button></div>`);
  $('#rlok').onclick=()=>act('#rlok',()=>PATCH('/users/'+id+'/role',{role:to}),`Role changed to ${human(to)}`,{after:async()=>{closeModal();if(self)await loadMe();render()}})})};

/* ---------- On-chain escrow: GET /chain/commitments/:id/registration + wallet transactions ---------- */
// The sponsor's wallet registers the commitment in CommitmentRegistry and funds it in
// EscrowManager. NEXORA's listener links it only after checking every term in a final block.
let OC={},OCPAR='',OCPM=0,OCLOG=[],OCAMT='';const ABI={};
const abi=async n=>ABI[n]||(ABI[n]=await fetch('vendor/abi/'+n+'.json').then(r=>{if(!r.ok)throw new Error('Missing contract ABI '+n);return r.json()}));
const ocMsg=e=>e instanceof ApiErr?e:NexoraWallet.toWalletError(e);
const devKeyFor=a=>devKeys().find(x=>String(x.a).toLowerCase()===String(a).toLowerCase());
const TERMINAL=['EXECUTED','EXPIRED','CANCELLED'];
function ocRpc(cf=OC.cfg){if(!cf.publicRpcUrl)throw new Error('The server offers no public RPC URL for this chain (CHAIN_PUBLIC_RPC_URL).');return new ethers.JsonRpcProvider(cf.publicRpcUrl,cf.chainId,{staticNetwork:true})}
const ocReader=()=>{const eth=NexoraWallet.getProvider(window);return devKeyFor(user.full)||!eth?ocRpc():new ethers.BrowserProvider(eth)};
const walletNet=(cf,dk)=>dk?esc(cf.chainName)+' · '+cf.chainId+' <small class="muted">(through the server\'s public RPC)</small>':WS.chainId==null?'<span class="muted">Unknown: wallet not connected</span>':WS.chainId===cf.chainId?esc(cf.chainName)+' · '+cf.chainId:`<span class="pill p-warn">Chain ${WS.chainId}: switch to ${esc(cf.chainName)}</span>`;
async function ocSigner(){const cf=OC.cfg,dk=devKeyFor(user.full);NexoraWallet.requireAddress(cf.contracts?.CommitmentRegistry,'CommitmentRegistry');NexoraWallet.requireAddress(cf.contracts?.EscrowManager,'EscrowManager');
 if(dk)return{signer:new ethers.Wallet(dk.k,ocRpc()),kind:'Local test wallet'};
 const eth=NexoraWallet.getProvider(window);
 if(!eth)throw new NexoraWallet.WalletError('unavailable','Signing needs MetaMask (or another injected wallet) holding the signed-in wallet '+user.address+'.');
 const acc=await NexoraWallet.connect(eth);WS.account=acc;
 if(!NexoraWallet.sameAddress(acc,user.full))throw new NexoraWallet.WalletError('mismatch',`MetaMask is on ${sa(acc)}. Switch it to the signed-in wallet ${user.address}.`);
 WS.chainId=await NexoraWallet.ensureChain(eth,cf);syncUser();
 return{signer:await new ethers.BrowserProvider(eth).getSigner(acc),kind:'MetaMask'}}
async function ocReads(){const cf=OC.cfg,c=OC.c,a=OC.a,p=ocReader();
 if(p instanceof ethers.BrowserProvider){const n=await p.getNetwork();if(Number(n.chainId)!==cf.chainId)throw new Error(`Your wallet is on chain ${n.chainId}. Switch it to ${cf.chainName} (${cf.chainId}) to read balances.`)}
 const me=user.full,tok=c.tokenAddress||cf.testToken?.address,out={eth:await p.getBalance(me)};
 if(tok){const t=new ethers.Contract(tok,await abi('MockERC20'),p);const [d,s,b,al]=await Promise.all([t.decimals(),t.symbol(),t.balanceOf(me),t.allowance(me,cf.contracts.EscrowManager)]);Object.assign(out,{tok,dec:Number(d),sym:s,bal:b,allow:al})}
 if(a.linked&&a.onchain.id){const e=new ethers.Contract(cf.contracts.EscrowManager,await abi('EscrowManager'),p);out.held=await e.heldBalance(BigInt(a.onchain.id))}
 return out}
async function loadOnchain(id){const [c,a,cf]=await Promise.all([GET('/commitments/'+id),GET('/chain/commitments/'+id+'/activity'),GET('/chain/config')]);
 if(OC.id!==id){OCPAR='';OCPM=0;OCLOG=[];OCAMT=''}
 OC={id,c,a,cfg:cf,plan:null,planErr:null,r:null,rErr:null};if(!cf.enabled)return;
 const jobs=[ocReads().then(r=>OC.r=r,e=>OC.rErr=ocMsg(e))];
 if(!a.linked&&!TERMINAL.includes(c.status))jobs.push(GET('/chain/commitments/'+id+'/registration',{parentCommitmentId:OCPAR,parentMilestone:OCPM||''}).then(p=>OC.plan=p,e=>OC.planErr=e));
 await Promise.all(jobs)}
// Sends one wallet transaction through NexoraWallet's lifecycle (checks, gas estimate, signature, pending,
// receipt with status 1; one at a time per action), then watches for the listener to record it.
const TXR=NexoraWallet.createTxRunner();
const txc=(c,name,...args)=>({estimate:()=>c.getFunction(name).estimateGas(...args),send:()=>c.getFunction(name)(...args)});
function ocSend(btn,label,fn){return act(btn,async()=>{let w,e=null;try{w=await ocSigner();const q=await fn(w);
  return await TXR.run(label+':'+OC.id,{...q,onState:(s,i)=>{if(s==='pending'){e={label,h:i.hash,st:'SUBMITTED',by:w.kind};OCLOG.unshift(e);toast(label+' submitted · '+sa(i.hash))}
   else if(s==='confirmed'){e.st='MINED';e.block=i.blockNumber;e.conf=i.confirmations}else if(s==='failed'&&e){e.st='FAILED';e.err=i.message}}})}catch(err){if(e)render();throw ocMsg(err)}},
 label+' confirmed on-chain. NEXORA records it once the block is final.',{label:'Confirm in wallet…',after:ocWatch})}
function ocWatch(){const id=OC.id,sig=a=>JSON.stringify([a.linked,a.onchain.status,a.logs.length,a.transactions.length]),before=sig(OC.a);render();let n=0;
 const t=setInterval(async()=>{if(++n>20||location.hash!=='#onchain-'+id){clearInterval(t);return}try{const a=await GET('/chain/commitments/'+id+'/activity');if(sig(a)!==before){clearInterval(t);OCLOG.forEach(e=>{if(e.st==='MINED')e.st='RECORDED'});dirty=true;render()}}catch{}},3000)}
function ocCalc(){const {c,a,r}=OC,o=a.onchain,now=Date.now(),total=o.amount?BigInt(o.amount):0n;let remaining=null,refund=0n;
 if(r&&r.held!=null&&r.dec!=null){const U=v=>{try{return ethers.parseUnits(String(v??0),r.dec)}catch{return 0n}};
  const open=c.milestones.filter(m=>m.status==='PENDING'||m.status==='OPEN').reduce((s,m)=>s+U(m.amount),0n);const want=(c.milestones.length?open:total)-r.held,cap=total-r.held;remaining=want<cap?(want>0n?want:0n):cap;
  const free=c.milestones.filter(m=>m.status==='EXPIRED'||(m.status==='OPEN'&&m.deadlineAt&&now>Date.parse(m.deadlineAt))).reduce((s,m)=>s+U(m.remainingAmount),0n);
  refund=o.status==='CANCELLED'?r.held:(free<r.held?free:r.held)}
 const owner=!!o.owner&&o.owner.toLowerCase()===user.full.toLowerCase(),windowOpen=!o.settlementExpiresAt||now<=Date.parse(o.settlementExpiresAt);
 return{owner,total,remaining,refund,canDep:owner&&(o.status==='REGISTERED'||o.status==='ACTIVE'||(o.status==='TRIGGERED'&&windowOpen))&&remaining!==null&&remaining>0n,
  canRef:owner&&refund>0n&&['CANCELLED','EXPIRED','EXECUTED','TRIGGERED'].includes(o.status)}}
V.onchain=id=>{const {c,a,cfg:cf,plan:p,planErr,r,rErr}=OC;
 const hd=head('On-chain escrow',`<a href="#commitment-${id}">${esc(c.title)}</a>. Registration in the CommitmentRegistry and funding in the EscrowManager, signed by the sponsor's wallet. NEXORA links a registration only after checking every term against this commitment in a final block.`,
  `<a class="btn" href="#commitment-${id}">Back to commitment</a><button class="btn" id="ocref">Refresh</button>`,`<a href="#commitments">Commitments</a> / <a href="#commitment-${id}">${esc(c.title)}</a> / On-chain`);
 if(!cf.enabled)return hd+card('Blockchain support is off on this server','<p class="muted">Commitments can be funded only as records here, which stay pending. To use on-chain escrow, set <span class="mono">BLOCKCHAIN_ENABLED=true</span>, the chain id, RPC URL and contract addresses in the backend environment (backend/.env.example, “Blockchain”), then restart the API.</p>');
 const fu=(v,d=r?.dec??18)=>ethers.formatUnits(v,d),sym=esc(r?.sym||c.tokenSymbol),dk=devKeyFor(user.full);
 const wallet=card('Your wallet',kv([['Address',`<span class="mono" style="overflow-wrap:anywhere">${esc(user.full)}</span>`],['Signs with',dk?'Local test wallet (kept in this browser)':window.ethereum?'MetaMask':'<span class="muted">No wallet found: install MetaMask</span>'],
  ['Network',walletNet(cf,dk)],['Native balance (gas)',r?`${(+ethers.formatEther(r.eth)).toFixed(4)} ${esc(cf.nativeCurrency?.symbol||'ETH')}`:`<span class="muted">${esc(rErr?.message||'—')}</span>`],['Token balance',r&&r.tok?`${fu(r.bal)} ${sym}`:'—'],['Escrow allowance',r&&r.tok?`${fu(r.allow)} ${sym}`:'—']])+
  `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${cf.faucet?.available?`<button class="btn sm" id="ocfaucet">Get ${esc(cf.faucet.amount)} test tokens</button>`:''}${cf.chainId===31337&&dk?'<button class="btn sm" id="ocgas">Top up gas to 10 test ETH</button>':''}</div>`);
 const net=card('Network',kv([['Chain',`${esc(cf.chainName)} · ${cf.chainId}`],['CommitmentRegistry',hash(cf.contracts.CommitmentRegistry)],['EscrowManager',hash(cf.contracts.EscrowManager)],['Token',hash(c.tokenAddress||null)],['Finality',cf.finality==='finalized'?'Finalized blocks':esc(cf.finality)+' confirmation(s)']]));
 let main;
 if(!a.linked){const rej=a.logs.filter(l=>l.eventName==='CommitmentRegistered'&&l.outcome==='REJECTED').pop();let b;
  if(TERMINAL.includes(c.status))b=`<p class="muted">This commitment is ${human(c.status).toLowerCase()}; it can no longer be registered.</p>`;
  else if(planErr)b=errBox(planErr)+(planErr.status===403?'<p class="muted" style="font-size:13px;margin-top:8px">Only maintainers of the sponsor project (or an admin) can register it.</p>':'');
  else{const pc=p.parentCandidates.find(x=>x.id===OCPAR),noTok=p.blockers.some(x=>/token contract/i.test(x)),noRcpt=p.blockers.some(x=>/recipient/i.test(x));
   b=`${rej?`<div class="warn" style="margin-bottom:10px">An earlier registration was rejected: ${esc(rej.detail||'')}</div>`:''}
   ${p.parentCandidates.length&&c.triggerEventType==='MIGRATION_COMPLETED'?field('Chain-reaction parent',sel_('ocpar',[['','No parent'],...p.parentCandidates.map(x=>[x.id,'#'+x.onchainId+' · '+x.title])],OCPAR,'Parent commitment'),'Trigger this commitment on-chain when the parent is executed.'):''}
   ${pc&&pc.milestones.length>1?field('Activate after',sel_('ocpm',[['0','The whole parent is executed'],...pc.milestones.map(m=>[String(m.index+1),`Parent milestone ${m.index+1}: ${m.title}`])],String(OCPM),'Parent milestone')):''}
   ${p.blockers.length?`<div class="notice" style="margin:10px 0"><b>Cannot register yet.</b><span>${p.blockers.map(x=>esc(x)).join('<br>')}</span></div>`:''}
   ${noTok?(c.status==='DRAFT'&&cf.testToken?`<p style="margin:10px 0"><button class="btn sm" id="ocsettok">Use the test token ${esc(sa(cf.testToken.address))}</button> <small class="muted">Saves it as this draft's token contract.</small></p>`:'<p class="muted" style="font-size:13px">The token contract can be set only while the commitment is a draft.</p>'):''}
   ${noRcpt?`<p style="margin:10px 0"><a class="btn sm" href="#project-${c.downstreamProjectId}">Set the payout address on ${esc(c.downstreamProject?.name||'the downstream project')}</a></p>`:''}
   ${p.params&&p.token?kv([['Call',`<span class="mono">CommitmentRegistry.${p.function}</span>`],['Amount',`${ethers.formatUnits(p.params.amount,p.token.decimals)} ${esc(p.token.symbol)}`],['Recipient',hash(p.params.recipient)],
    ['Approvers',`${p.params.requiredApprovals} of ${p.params.approvers.length}: ${p.params.approvers.map(x=>`<span class="mono">${esc(sa(x))}</span>`).join(', ')}`],['Settlement window',`${Number(p.params.settlementWindow)/86400} day(s)`],['Parent',p.params.parentId==='0'?'None':'#'+esc(p.params.parentId)+(p.parentMilestone?` · milestone ${p.parentMilestone}`:'')],['Owner (your wallet)',hash(p.owner)]]):''}
   ${p.milestones&&p.milestones.length>1&&p.token?`<div class="jk" style="margin-top:12px">Milestones</div><ul class="feed">${p.milestones.map((m,i)=>`<li><div>${i+1}. ${esc(m.title)}</div><small>${ethers.formatUnits(m.amount,p.token.decimals)} ${esc(p.token.symbol)} · ${Number(m.settlementWindow)/86400} d · ${m.requiredApprovals} approval(s)</small></li>`).join('')}</ul>`:''}
   <div style="display:flex;gap:8px;margin-top:14px"><button class="btn pri" id="ocreg" ${p.ready&&p.params?'':'disabled'}>Sign registration</button></div>`}
  main=card('Register on-chain',`<p class="muted" style="margin-bottom:10px">Not registered yet. Registering creates this commitment in the CommitmentRegistry under your wallet; your wallet then owns it on-chain and is the only one that can fund, activate, cancel or refund it.</p>`+b)}
 else{const o=a.onchain,k=ocCalc();OC.k=k;
  main=card('Escrow',`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="pill p-n">On-chain #${esc(o.id)}</span>${pill(o.status)}${o.parentId?`<span class="pill p-n">Parent #${esc(o.parentId)}</span>`:''}</div>`+
   kv([['Owner',hash(o.owner)],['Held in escrow',r&&r.held!=null?`${fu(r.held)} of ${fu(k.total)} ${sym} <small class="muted">(contract read)</small>`:`<span class="muted">${esc(rErr?.message||'—')}</span>`],
    ['Approvers',`${c.requiredApprovals} of ${o.approvers.length}: ${o.approvers.map(x=>`<span class="mono">${esc(sa(x))}</span>`).join(', ')}`],['Settlement window ends',o.settlementExpiresAt?fd(D8(o.settlementExpiresAt)):'—'],['Registration tx',hash(o.registeredTxHash)],['Linked',o.linkedAt?fd(D8(o.linkedAt)):'—']])+
   (k.owner?`<div class="jk" style="margin-top:14px">Owner actions · your wallet signs these</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">${o.status==='REGISTERED'?'<button class="btn sm pri" id="ocact">Activate on-chain</button>':''}${o.status==='REGISTERED'||o.status==='ACTIVE'?'<button class="btn sm" id="occan">Cancel on-chain</button>':''}${k.canRef?`<button class="btn sm" id="ocrefund">Refund ${fu(k.refund)} ${sym}</button>`:''}${o.status==='REGISTERED'||o.status==='ACTIVE'||k.canRef||k.canDep?'':'<span class="muted" style="font-size:13px">Nothing left for the owner to do on-chain.</span>'}</div>`+
    (k.canDep?`<div class="grid" style="grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:end;margin-top:6px"><div><label for="ocamt">Deposit amount (${sym})</label><input id="ocamt" inputmode="decimal" value="${esc(OCAMT||fu(r.bal>0n&&r.bal<k.remaining?r.bal:k.remaining))}"></div><button class="btn sm" id="ocappr">1. Approve</button><button class="btn sm pri" id="ocdep">2. Deposit</button></div><div class="help" id="ocamterr" style="color:var(--bad)"></div><div class="help">Still needed by unsettled milestones: ${fu(k.remaining)} ${sym}. Wallet ${fu(r.bal)} · allowance ${fu(r.allow)}.</div>`:'')
   :`<p class="muted" style="font-size:13px;margin-top:10px">Only the registering wallet (${esc(sa(o.owner))}) can deposit, activate, cancel or refund.</p>`))}
 const rows=[...a.logs.map(l=>({at:l.processedAt,label:l.eventName.replace(/^Commitment/,'').replace(/([a-z])([A-Z])/g,'$1 $2'),h:l.txHash,st:l.outcome==='APPLIED'?'CONFIRMED':l.outcome==='REJECTED'?'REJECTED':l.outcome==='IGNORED'?'IGNORED':'PENDING',d:'block '+l.blockNumber+(l.detail&&l.outcome!=='APPLIED'?' · '+l.detail:'')})),
  ...a.transactions.map(t=>({at:t.createdAt,label:'NEXORA '+human(t.kind).toLowerCase()+' transaction',h:t.txHash,st:t.status,d:t.error||(t.blockNumber?'block '+t.blockNumber:'')}))].sort((x,y)=>String(x.at).localeCompare(String(y.at)));
 const activity=card('Recorded activity',(OCLOG.length?`<div class="jk">From this browser</div><ul class="feed">${OCLOG.map(e=>`<li><div><b>${esc(e.label)}</b><br><small>${hash(e.h)}${e.block?' · block '+e.block:''}${e.conf?' · '+e.conf+' confirmation'+(e.conf===1?'':'s'):''} · ${esc(e.by)}${e.err?' · '+esc(e.err):''}</small></div>${e.st==='RECORDED'?pill('CONFIRMED'):e.st==='FAILED'?pill('FAILED'):'<span class="pill p-warn">'+(e.st==='MINED'?'Mined · recording':'Pending')+'</span>'}</li>`).join('')}</ul><div class="jk" style="margin-top:12px">Final blocks (NEXORA listener)</div>`:'')+
  (rows.length?`<ul class="feed">${rows.map(x=>`<li><div><b>${esc(x.label)}</b><br><small>${hash(x.h)} ${esc(x.d)}</small></div>${pill(x.st)}</li>`).join('')}</ul>`:'<p class="muted">No on-chain activity recorded yet.</p>'));
 return hd+`<div class="grid h2c">${main}<div>${wallet}<div style="height:16px"></div>${net}</div></div><div style="height:16px"></div>`+activity};
V.onchain.after=id=>{$('#ocref').onclick=()=>{dirty=true;render()};if(!OC.cfg?.enabled)return;const cf=OC.cfg,re=()=>{dirty=true;render()};
 $('#ocpar')&&($('#ocpar').onchange=e=>{OCPAR=e.target.value;OCPM=0;re()});
 $('#ocpm')&&($('#ocpm').onchange=e=>{OCPM=+e.target.value;re()});
 $('#ocfaucet')&&($('#ocfaucet').onclick=()=>act('#ocfaucet',()=>POST('/chain/faucet'),x=>'Test tokens sent'+(x&&x.txHash?' · '+sa(x.txHash):''),{label:'Minting…',after:()=>setTimeout(re,1500)}));
 $('#ocgas')&&($('#ocgas').onclick=()=>act('#ocgas',()=>ocRpc().send('hardhat_setBalance',[user.full,'0x8AC7230489E80000']).catch(e=>{throw ocMsg(e)}),'Gas balance set to 10 test ETH',{after:re}));
 $('#ocsettok')&&($('#ocsettok').onclick=()=>act('#ocsettok',()=>PATCH('/commitments/'+id,{action:{type:'FUND_MIGRATION',amount:String(OC.c.amount),tokenSymbol:OC.r?.tok===cf.testToken.address&&OC.r.sym?OC.r.sym:OC.c.tokenSymbol,tokenAddress:cf.testToken.address}}),'Token contract saved',{after:re}));
 $('#ocreg')&&($('#ocreg').onclick=()=>ocSend('#ocreg','Registration',async w=>{const p=OC.plan,q=p.params,reg=new ethers.Contract(cf.contracts.CommitmentRegistry,await abi('CommitmentRegistry'),w.signer);
  const base={...q,amount:BigInt(q.amount),settlementWindow:BigInt(q.settlementWindow),parentId:BigInt(q.parentId)};
  if(p.function==='register'||!p.milestones)return txc(reg,'register',base);
  return txc(reg,'registerWithMilestones',{...base,settlementWindow:0n,requiredApprovals:0},p.milestones.map(m=>({amount:BigInt(m.amount),settlementWindow:BigInt(m.settlementWindow),requiredApprovals:m.requiredApprovals})),BigInt(p.parentMilestone))}));
 if(!OC.a.linked)return;const oid=BigInt(OC.a.onchain.id),reg=async w=>new ethers.Contract(cf.contracts.CommitmentRegistry,await abi('CommitmentRegistry'),w.signer),esm=async w=>new ethers.Contract(cf.contracts.EscrowManager,await abi('EscrowManager'),w.signer);
 $('#ocact')&&($('#ocact').onclick=()=>ocSend('#ocact','Activation',async w=>txc(await reg(w),'activate',oid)));
 $('#occan')&&($('#occan').onclick=()=>{modal(`<h2 id="mt">Cancel on-chain commitment #${esc(OC.a.onchain.id)}?</h2><p class="muted">The commitment can no longer be triggered. Anything already deposited can then be refunded to your wallet. This cannot be undone.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Keep it</button><button class="btn pri" id="occanok">Cancel on-chain</button></div>`);
  $('#occanok').onclick=()=>{closeModal();ocSend('#occan','Cancellation',async w=>txc(await reg(w),'cancel',oid))}});
 $('#ocrefund')&&($('#ocrefund').onclick=()=>ocSend('#ocrefund','Refund',async w=>txc(await esm(w),'refund',oid)));
 if(!$('#ocamt'))return;const r=OC.r,k=OC.k;
 const amt=()=>{let v;try{v=ethers.parseUnits($('#ocamt').value.trim()||'0',r.dec)}catch{v=null}
  const err=v===null||v<=0n?`Enter a positive amount with at most ${r.dec} decimals.`:v>k.remaining?`At most ${ethers.formatUnits(k.remaining,r.dec)} ${r.sym} is still needed.`:v>r.bal?`Your wallet holds ${ethers.formatUnits(r.bal,r.dec)} ${r.sym}.`:'';
  $('#ocamterr').textContent=err;const need=!err&&v>r.allow;$('#ocappr').disabled=!!err||!need;$('#ocdep').disabled=!!err||need;return err?null:v};
 $('#ocamt').oninput=()=>{OCAMT=$('#ocamt').value;amt()};amt();
 $('#ocappr').onclick=()=>{const v=amt();if(v!==null)ocSend('#ocappr','Token approval',async w=>txc(new ethers.Contract(NexoraWallet.requireAddress(r.tok,'Token contract'),await abi('MockERC20'),w.signer),'approve',cf.contracts.EscrowManager,v))};
 $('#ocdep').onclick=()=>{const v=amt();if(v!==null)ocSend('#ocdep','Deposit',async w=>{const q=txc(await esm(w),'deposit',oid,v);return{estimate:q.estimate,send:async()=>{const tx=await q.send();OCAMT='';return tx}}})}};
/* commitment form: optional token contract (prefilled with the chain's test token for new drafts) */
const _cnAfter=V['commitment-new'].after;
V['commitment-new'].after=a=>{_cnAfter(a);const tk=$('#tk');if(!tk)return;const c=editId?C.find(x=>x.id===editId):null;
 const box=document.createElement('div');box.innerHTML=field('Token contract (optional)','<input id="tka" class="mono" placeholder="0x… ERC-20 address">','Needed to register the commitment on-chain. It can be set only while the commitment is a draft.');tk.closest('div').after(box.firstElementChild);
 if(c&&c.tokAddr)$('#tka').value=c.tokAddr;else GET('/chain/config').then(cf=>{if(!c&&cf.enabled&&cf.testToken&&!$('#tka').value)$('#tka').value=cf.testToken.address}).catch(()=>{})};

/* top-bar network chip shows the server's chain, not a fixed name */
GET('/chain/config').then(cf=>{CHAINCFG=cf;WS.expected=cf.enabled?cf.chainId:null;const a=$('a.chip[href="#chain"]');if(a&&a.lastChild)a.lastChild.textContent=cf.enabled?cf.chainName:'Chain off';syncUser()}).catch(()=>{});
/* wallet panel (profile, chain status): connection, network and real balances read from the chain */
async function walletSummaryInto(sel){if(!$(sel)||!user)return;const dk=devKeyFor(user.full),eth=NexoraWallet.getProvider(window);
 const rows=[['Status',dk?'Local test wallet (kept in this browser)':!eth?'No browser wallet found. <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">Install MetaMask</a>':WS.account?(NexoraWallet.sameAddress(WS.account,user.full)?'MetaMask connected':`<span class="pill p-warn">MetaMask is on ${esc(sa(WS.account))}</span>`):'MetaMask locked or not connected to this site']];
 let cf=null;try{cf=CHAINCFG||(CHAINCFG=await GET('/chain/config'));
  if(!cf.enabled)rows.push(['Network','<span class="muted">Blockchain support is off on this server</span>']);
  else{rows.push(['Network',walletNet(cf,dk)]);let p=null;if(dk||!eth){if(cf.publicRpcUrl)p=ocRpc(cf)}else if(WS.chainId===cf.chainId)p=new ethers.BrowserProvider(eth);
   if(p){rows.push(['Native balance',`${(+ethers.formatEther(await p.getBalance(user.full))).toFixed(4)} ${esc(cf.nativeCurrency?.symbol||'ETH')}`]);const tok=cf.testToken?.address;
    if(tok){const t=new ethers.Contract(tok,await abi('MockERC20'),p);const [d,sy,b]=await Promise.all([t.decimals(),t.symbol(),t.balanceOf(user.full)]);rows.push([esc(sy)+' balance',`${esc(ethers.formatUnits(b,d))} ${esc(sy)}`])}}
   else rows.push(['Balances',`<span class="muted">Switch your wallet to ${esc(cf.chainName)} to read balances.</span>`])}}
 catch(e){rows.push(['Balances',`<span class="muted">${esc(ocMsg(e).message)}</span>`])}
 const box=$(sel);if(!box)return;box.innerHTML=kv(rows)+(eth&&!dk&&cf?.enabled&&WS.chainId!==cf.chainId?`<button class="btn sm" id="${sel.slice(1)}sw">Switch to ${esc(cf.chainName)}</button>`:'');
 const sw=$(sel+'sw');if(sw)sw.onclick=()=>act(sw,()=>NexoraWallet.ensureChain(eth,cf).then(id=>{WS.chainId=id;syncUser()}).catch(e=>{throw ocMsg(e)}),'Wallet switched to '+cf.chainName,{label:'Switching…'})}
/* wallet events: silent reconnect after a refresh (eth_accounts, no prompt), account and network switches, lock and disconnect */
const onWalletPage=()=>/^#(onchain-|profile$|chain$)/.test(location.hash);
function walletEvents(eth){WSTOP();WS.available=!!eth;syncUser();if(!eth)return;
 NexoraWallet.connect(eth,{prompt:false}).then(a=>{WS.account=a;WS.known=true;return NexoraWallet.readChainId(eth)},e=>{if(e&&e.kind==='locked'){WS.account=null;WS.known=true}throw e}).then(id=>{WS.chainId=id;syncUser()}).catch(()=>{});
 WSTOP=NexoraWallet.watch(eth,{
  onAccounts:a=>{WS.account=a[0]||null;WS.known=true;syncUser();if(!user||devKeyFor(user.full))return;
   if(!WS.account)toast('MetaMask is locked or no longer connected to NEXORA. You stay signed in; wallet actions need MetaMask again.');
   else if(!NexoraWallet.sameAddress(WS.account,user.full))toast(`MetaMask switched to ${sa(WS.account)}. Switch back to ${user.address}, or sign out and sign in with the new account.`);
   if(onWalletPage()){dirty=true;render()}},
  onChain:id=>{WS.chainId=id;syncUser();if(onWalletPage()){dirty=true;render()}},
  onDisconnect:()=>{WS.account=null;WS.known=true;syncUser()}})}
NexoraWallet.onProviderReady(window,walletEvents);
addEventListener('pagehide',()=>WSTOP());

buildLanding();
$('#walletBtn').onclick=()=>{if(!user)return openSignIn();const eth=NexoraWallet.getProvider(window);
 if($('#walletBtn').dataset.state==='wrong_network'&&eth&&CHAINCFG)return NexoraWallet.ensureChain(eth,CHAINCFG).then(id=>{WS.chainId=id;syncUser();if(onWalletPage()){dirty=true;render()}},e=>toast(ocMsg(e).message));
 if($('#walletBtn').dataset.state==='locked'&&eth)return NexoraWallet.connect(eth).then(a=>{WS.account=a;WS.known=true;syncUser();if(onWalletPage()){dirty=true;render()}},e=>toast(ocMsg(e).message));
 location.hash='profile'};
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#menuBtn').onclick=()=>$('#side').classList.toggle('open');
$('#howBtn').onclick=e=>{e.preventDefault();$('#how').scrollIntoView({behavior:reduce?'auto':'smooth'})};
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&!['projects','commitments'].includes(location.hash.slice(1)))location.hash='commitments'});
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
addEventListener('hashchange',render);
render();
}
