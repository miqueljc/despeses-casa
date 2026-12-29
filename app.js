// Despeses de casa. Les dades viuen xifrades a Firebase (vegeu db.js i xifra.js).
'use strict';
window.__dbReady=new Promise(r=>{window.__setDb=r});
{
const $=s=>document.querySelector(s);
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}return null};
const js=k=>{try{return JSON.parse(ls(k))}catch(_){return null}};
const norm=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const okc=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);

/* ---------- dates i imports ---------- */
const DIA=864e5,num=k=>{const[y,m,d]=String(k).split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/DIA)};
const clau=n=>new Date(n*DIA).toISOString().slice(0,10);
const avuiN=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DIA)};
const avui=()=>clau(avuiN()),mesAra=()=>avui().slice(0,7);
const okd=k=>/^\d{4}-\d\d-\d\d$/.test(k||'')&&clau(num(k))===k;
const mesMes=(m,i)=>{const[y,k]=m.split('-').map(Number);return new Date(Date.UTC(y,k-1+i,1)).toISOString().slice(0,7)};
// Suma mesos mantenint el dia (31 de gener + 1 mes = 28 o 29 de febrer).
const sumaM=(k,i)=>{const m=mesMes(k.slice(0,7),i),[y,q]=m.split('-').map(Number),u=new Date(Date.UTC(y,q,0)).getUTCDate();return m+'-'+String(Math.min(+k.slice(8),u)).padStart(2,'0')};
const MES=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
const nomM=m=>MES[+m.slice(5)-1],elM=m=>(/^[ao]/.test(nomM(m))?"l'":'el ')+nomM(m);
const F=o=>new Intl.DateTimeFormat('ca-ES',{timeZone:'UTC',...o}),F1=F({day:'numeric',month:'short'}),F2=F({day:'numeric',month:'short',year:'numeric'}),F3=F({weekday:'long',day:'numeric',month:'long'});
const fd=k=>(k.slice(0,4)===avui().slice(0,4)?F1:F2).format(new Date(num(k)*DIA));
const E2=new Intl.NumberFormat('ca-ES',{style:'currency',currency:'EUR',useGrouping:'always'}),E0=new Intl.NumberFormat('ca-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
const eur=v=>E2.format(v),eur0=v=>E0.format(v),pct=v=>Math.round(Math.abs(v)*100)+'%';
const dec=v=>String(v).replace('.',',');
const nombre=s=>{s=String(s??'').replace(/[^\d,.]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');const v=parseFloat(s);return isFinite(v)?v:NaN};
const cent=v=>Math.round(v*100)/100;
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
const suma=a=>a.reduce((s,x)=>s+x,0);

/* ---------- icones, categories i serveis ---------- */
const ICO={
 super:'<path d="M3 4h2l2.400 11h11L21 7H6"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/>',
 rest:'<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-2.500 1.500-3.500 4-3.500 7.500H17"/>',
 casa:'<path d="M3.500 11.500L12 4l8.500 7.500M6 10v10h12V10M10 20v-5h4v5"/>',
 trans:'<path d="M3.500 16.500v-4l2-1 2-4.500h9l2 4.500 2 1v4z"/><circle cx="7.500" cy="17" r="1.800"/><circle cx="16.500" cy="17" r="1.800"/>',
 salut:'<path d="M12 20S4 15 4 9.300A4.200 4.200 0 0112 7a4.200 4.200 0 018 2.300C20 15 12 20 12 20z"/>',
 oci:'<path d="M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 8v2M14 12.500v1.500M14 16.500V18"/>',
 roba:'<path d="M8.500 4L3 7.500 5 11l2-1v10h10V10l2 1 2-3.500L15.500 4a3.500 3.500 0 01-7 0z"/>',
 altres:'<circle cx="6" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="18" cy="12" r="1.300"/>',
 llum:'<path d="M13 3L5.500 13.500H12L11 21l7.500-10.500H12z"/>',
 gas:'<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2.500 1.500-4 2.500-5.500.5 1.500 1 2 2 2.500C11 8.500 11 6 12 3z"/>',
 aigua:'<path d="M12 3.500s6.500 6.800 6.500 11a6.500 6.500 0 01-13 0c0-4.200 6.500-11 6.500-11z"/><path d="M9 15a3 3 0 003 3"/>',
 net:'<path d="M3 9.500a13 13 0 0118 0M6 13a8.500 8.500 0 0112 0M9 16.500a4.200 4.200 0 016 0"/><circle cx="12" cy="19.500" r=".6"/>',
 mobil:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
 tel:'<path d="M5 4h4l1.500 5-2.300 1.500a11 11 0 005.300 5.300L15 13.500l5 1.500v4a1.500 1.500 0 01-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 015 4z"/>',
 tv:'<rect x="3" y="5" width="18" height="12" rx="2.500"/><path d="M8.500 20.500h7M12 17v3.500"/>',
 calef:'<path d="M5 6v12M9.700 6v12M14.300 6v12M19 6v12M3 9h18M3 15h18"/>',
 comu:'<path d="M4 20.500V5.500l8-2.500v17.500M12 8.500l8 2v10M2.500 20.500h19M7.500 9h1M7.500 13h1M7.500 17h1M15.500 13.500h1M15.500 17h1"/>',
 brossa:'<path d="M4.500 7h15M9.500 7V4h5v3M6.500 7l1 13.500h9l1-13.500M10.200 11v6M13.800 11v6"/>',
 rebut:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
 sub:'<path d="M4 11a8 8 0 0114-4.500L20 9M20 4v5h-5M20 13a8 8 0 01-14 4.500L4 15M4 20v-5h5"/>',
 fix:'<rect x="4" y="5" width="16" height="15.500" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'};
const ico=(i,k)=>`<svg class="dico" style="--k:${okc(k)?k:'#1f8a4c'}" viewBox="0 0 24 24" aria-hidden="true">${ICO[i==='hab'?'casa':i]||ICO.altres}</svg>`;
const CAT={super:['Supermercat','#1f8a4c'],rest:['Bars i restaurants','#e2492f'],casa:['Casa i llar','#7a5a3a'],trans:['Transport','#2f6fd6'],salut:['Salut','#d1457f'],oci:['Oci i viatges','#8a4fd1'],roba:['Roba','#139a9a'],altres:['Altres','#6d7a72']};
const TOTC={...CAT,rebut:['Rebuts de casa','#d99a0b'],sub:['Subscripcions','#5b63d3'],fix:['Altres despeses fixes','#7b8794'],hab:['Habitatge','#b0552f']};
const TP={sub:'sub',fix:'fix',hab:'hab'},cSub=x=>TP[x.tp]||'sub';
const PISTES=[['super','mercadona|bonpreu|esclat|caprabo|condis|consum|carrefour|lidl|aldi|dia|super|mercat|fruit|carnisser|peixater|forn|pa|ametller|compra'],['rest','restaurant|bar|cafe|sopar|dinar|esmorzar|pizz|glovo|just eat|sushi|hamburgues|vermut'],['trans','benzina|gasoil|gasolina|repsol|cepsa|tren|renfe|bus|metro|tmb|taxi|uber|cabify|parquing|parking|peatge|cotxe|moto|taller|itv'],['salut','farmac|metge|dentista|optica|ulleres|fisio|psicoleg'],['oci','cine|teatre|concert|llibre|joc|hotel|vol|vols|viatge|vacances|museu|entrad|airbnb|booking'],['roba','roba|sabat|zara|decathlon|mango|jaqueta|pantal|uniqlo'],['casa','ikea|leroy|ferreter|moble|electrodomest|bricol|lampist|neteja|jardi']];
// Parts que pot tenir un servei: nom, color i unitat de consum.
const PART={llum:['Llum','#d99a0b','kWh'],gas:['Gas','#e2492f','kWh'],aigua:['Aigua','#2f6fd6','m³'],net:['Internet','#8a4fd1',''],mobil:['Mòbil','#139a9a',''],tel:['Telèfon fix','#5b63d3',''],tv:['Televisió','#d1457f',''],calef:['Calefacció','#d0631d','kWh'],comu:['Comunitat','#7a5a3a',''],brossa:['Residus','#1f8a4c',''],rebut:['Altre','#6d7a72','']};
const DEFS=[{id:'llum',n:'Llum',pt:['llum']},{id:'gas',n:'Gas',pt:['gas']},{id:'aigua',n:'Aigua',pt:['aigua']},{id:'internet',n:'Internet',pt:['net']},{id:'mobil',n:'Mòbil',pt:['mobil']}];
const nomPt=pt=>{const a=pt.map((k,i)=>i?PART[k][0].toLowerCase():PART[k][0]);return a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' i '+a[a.length-1]};
// Un sector del cercle per servei, i a dins la icona sencera.
function icoP(pt){
  if(pt.length<2)return ico(pt[0]||'rebut',PART[pt[0]||'rebut'][1]);
  const n=pt.length,w=360/n,ini=n===3?-150:n===2?90:-180,R=24,g=n===2?20:n===3?17.5:15.5,dist=n===2?11.2:n===3?13:14.2,P=(a,l)=>[24+l*Math.cos(a*Math.PI/180),24+l*Math.sin(a*Math.PI/180)].map(x=>x.toFixed(2));
  return`<svg class="dico multi" viewBox="0 0 48 48" aria-hidden="true">${pt.map((k,i)=>{const a=ini+i*w,[x1,y1]=P(a,R),[x2,y2]=P(a+w,R),[cx,cy]=P(a+w/2,dist),c=PART[k][1];
    return`<g style="--k:${c}"><path d="M24 24L${x1} ${y1}A24 24 0 0 1 ${x2} ${y2}z" style="fill:color-mix(in srgb,var(--k) 22%,var(--bg));stroke:var(--card);stroke-width:2"/><g style="stroke:color-mix(in srgb,var(--k) 80%,var(--ink))" transform="translate(${cx-g/2} ${cy-g/2}) scale(${g/24})">${ICO[k]}</g></g>`}).join('')}</svg>`}
const icoS=s=>icoP(s.pt);
// Icones de les subscripcions: nom, dibuix i paraules que la fan proposar sola.
const ICS={
 sub:['General',ICO.sub,''],
 musica:['Música','<path d="M9 17.500V5.500l11-2v12"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17.500" cy="15.500" r="2.500"/>','spotify|music|tidal|deezer|soundcloud|musica'],
 video:['Vídeos','<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9.200v5.600l5-2.800z"/>','youtube|twitch|vimeo|video|nebula'],
 pel:['Pel·lícules i sèries','<path d="M4 10h16v9.500H4zM4 10l-.8-3.200L18.600 3l.8 3.200zM8.300 5.600l2.200 3.300M13 4.400l2.200 3.300"/>','netflix|hbo|max|disney|filmin|prime video|amazon prime|movistar plus|apple tv|skyshowtime|pel.?licul|serie|cine|crunchyroll|dazn'],
 tv:['Televisió','<rect x="3" y="7" width="18" height="12" rx="2.500"/><path d="M8 3l4 4 4-4"/>','televisio|tv|canal|futbol|esport'],
 ia:['Intel·ligència artificial','<path d="M11 4l1.700 5.300L18 11l-5.300 1.700L11 18l-1.700-5.300L4 11l5.300-1.700zM18.500 15.500v5M16 18h5"/>','claude|chatgpt|openai|gpt|gemini|copilot|midjourney|perplexity|mistral|ia|ai'],
 clau:['Contrasenyes','<circle cx="8" cy="15.500" r="4.500"/><path d="M11.300 12.200L20 3.500M16 7.500l3 3M13.500 10l2 2"/>','1password|bitwarden|lastpass|dashlane|nordpass|keeper|contraseny|password|contrasen'],
 seg:['Seguretat i VPN','<path d="M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15.200 10"/>','vpn|proton|antivirus|alarma|securitas|prosegur|seguretat'],
 menjar:['Menjar a domicili','<path d="M5 8h14l1 12.500H4zM8.500 8V7a3.500 3.500 0 017 0v1M9 12.500a3 3 0 006 0"/>','glovo|uber|just eat|deliveroo|delivery|menjar|hellofresh|sopar'],
 paquet:['Compres i enviaments','<path d="M12 3l8 4.200v9.600L12 21l-8-4.200V7.200zM4 7.200l8 4.300 8-4.300M12 11.500V21M8 5.100l8 4.300"/>','amazon|aliexpress|enviament|paquet|compr'],
 nuvol:['Núvol','<path d="M7 18.500a4.500 4.500 0 01-.5-9A6 6 0 0118 10.500a4 4 0 01-.5 8z"/>','icloud|drive|dropbox|google one|onedrive|nuvol|emmagatz|backup'],
 programa:['Programes','<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><path d="M3 9h18M8.500 12.500L6.500 14.500l2 2M13 12.500l2 2-2 2"/>','adobe|office|microsoft|notion|github|canva|figma|programa|software|app'],
 joc:['Jocs','<path d="M7.500 8h9a5 5 0 014.700 6.500c-.8 3-3.700 3.300-5.200 1.500H8c-1.500 1.800-4.400 1.500-5.200-1.500A5 5 0 017.500 8zM8 10.500v3M6.500 12h3M15.500 11h.1M17.500 13h.1"/>','xbox|playstation|psn|nintendo|steam|game|joc|geforce|riot'],
 gimnas:['Gimnàs i esport','<path d="M6.500 7v10M17.500 7v10M3.500 9.500v5M20.500 9.500v5M6.500 12h11"/>','gimn|gym|fit|piscina|strava|ioga|yoga|pilates|padel'],
 llibre:['Llibres','<path d="M12 6.500C10 4.800 7 4.500 3.500 5v13.500c3.500-.5 6.500-.2 8.500 1.500 2-1.700 5-2 8.500-1.500V5C17 4.500 14 4.800 12 6.500zM12 6.500V20"/>','kindle|audible|storytel|llibre|nextory|biblio'],
 diari:['Premsa','<path d="M4 5h13v14.500H6a2 2 0 01-2-2zM17 9h3v8.500a2 2 0 01-2 2M7.500 9h6M7.500 12.500h6M7.500 16h3.500"/>','diari|revista|premsa|news|el pais|vanguardia|ara|periodic'],
 curs:['Formació','<path d="M12 5L2.500 9.500 12 14l9.500-4.500zM6.500 11.500V16c1.500 1.700 3.300 2.500 5.500 2.500s4-.8 5.500-2.500v-4.500M21.500 9.500v5"/>','duolingo|curs|escola|udemy|coursera|academia|colegi|idiom|angles'],
 mobil:['Telèfon i internet',ICO.mobil,'mobil|telefon|fibra|internet|sim|orange|vodafone|movistar|digi'],
 asse:['Assegurances','<path d="M12 4v1.500M3.500 13a8.500 8.500 0 0117 0c-1-1.200-2-1.600-2.900-1.600S15.800 12 14.900 13c-.9-1-1.900-1.600-2.900-1.600S10 12 9.100 13c-.9-1-1.800-1.600-2.700-1.600S4.500 11.800 3.500 13zM12 11.500V18a2 2 0 01-4 0"/>','asseg|seguro|mapfre|mutua|dkv|adeslas|sanitas|axa|allianz'],
 casa:['Habitatge',ICO.casa,'lloguer|hipoteca|habitatge|comunitat|pis|casa|ibi'],
 cotxe:['Transport',ICO.trans,'cotxe|moto|bici|parquing|parking|tren|bus|metro|renting|bicing'],
 salut:['Salut',ICO.salut,'salut|metge|dentista|psico|farma|lentilles'],
 mascota:['Mascotes','<path d="M12 12c-2.500 0-5 2.700-5 5.200 0 3 3 2.200 5 2.200s5 .8 5-2.200c0-2.500-2.500-5.200-5-5.200z"/><circle cx="5.500" cy="11" r="1.600"/><circle cx="9.300" cy="6.500" r="1.700"/><circle cx="14.700" cy="6.500" r="1.700"/><circle cx="18.500" cy="11" r="1.600"/>','gat|gos|mascota|veterin|pinso'],
 banc:['Banc i targetes','<rect x="3" y="5.500" width="18" height="13" rx="3"/><path d="M3 10h18M7 14.500h4"/>','banc|targeta|revolut|n26|prestec|credit'],
 donacio:['Donacions','<path d="M12 11.500S7 8.700 7 5.900A2.600 2.600 0 0112 4.700a2.600 2.600 0 015 1.200c0 2.800-5 5.600-5 5.600zM3 15h4l4 1.500h3.500a1.500 1.500 0 010 3H10M7 21.500h7l6.500-4a1.500 1.500 0 00-2-2.200l-3.500 2"/>','donaci|ong|creu roja|unicef|patreon|quota|soci'],
 fix:['Despesa fixa',ICO.fix,'']};
const endevinaS=(n,tp)=>{const q=norm(n);return(Object.entries(ICS).find(([,v])=>v[2]&&new RegExp('\\b('+v[2]+')').test(q)&&(v[2].split('|').some(w=>w.length>3&&new RegExp('\\b'+w).test(q))||v[2].split('|').some(w=>w.length<=3&&new RegExp('\\b'+w+'\\b').test(q))))||[tp==='hab'?'casa':tp==='fix'?'fix':'sub'])[0]};
const icSub=s=>ICS[s.ic]?s.ic:s.tp==='hab'?'casa':endevinaS(s.n,s.tp);
const PK=['#5b63d3','#d1457f','#139a9a','#e2492f','#1f8a4c','#8a4fd1','#d99a0b','#2f6fd6'];
const icoSub=s=>`<svg class="dico" style="--k:${okc(s.k)?s.k:PK[0]}" viewBox="0 0 24 24" aria-hidden="true">${ICS[icSub(s)][1]}</svg>`;
const PERS=[[1,'Cada mes','al mes'],[2,'Cada 2 mesos','cada 2 mesos'],[3,'Cada 3 mesos','cada 3 mesos'],[6,'Cada 6 mesos','cada 6 mesos'],[12,'Cada any',"l'any"]];
const perT=p=>(PERS.find(x=>x[0]===+p)||PERS[0])[2];

/* ---------- dades: una col·lecció per tipus, un document per element ---------- */
const COLS=['despeses','rebuts','serveis','subs','conf','banc','factures'];
const buit=()=>({despeses:[],rebuts:[],serveis:[],subs:[],conf:[],banc:[],factures:[]});
let R=buit();
let demo=false,D=null,llest=COLS.some(k=>R[k].length);
const S=()=>demo?D:R;
const buida=o=>['despeses','rebuts','subs','banc','factures'].every(k=>!o[k].length);
let db=null,readOnly=false,qT=0;const Q=new Map(),busy=new Set();
const sync=t=>{$('#sync').textContent=t};
const cache=()=>{}; // les dades no es guarden mai sense xifrar
function put(k,o){const a=S()[k],i=a.findIndex(x=>x.id===o.id);if(i<0)a.push(o);else a[i]=o;if(demo)return;const{id,...r}=o;queue(k+'/'+id,JSON.parse(JSON.stringify(r)));cache()}
function del(k,id){const s=S();s[k]=s[k].filter(x=>x.id!==id);if(demo)return;queue(k+'/'+id,null);cache()}
function queue(p,d){Q.set(p,d);clearTimeout(qT);qT=setTimeout(flushQ,300)}
function flushQ(){
  if(!db||readOnly)return;
  for(const[p,d]of[...Q]){
    if(busy.has(p))continue;Q.delete(p);busy.add(p);const r=db.doc(p);
    (d===null?r.delete():r.set(d)).then(()=>{if(!readOnly)sync('')},x=>{const c=x&&x.code;
      if(c==='unavailable'||c==='resource_exhausted'){if(!Q.has(p))Q.set(p,d);setTimeout(flushQ,1500+Math.random()*1000)}
      else if(c==='invalid_argument'||c==='not_granted'){readOnly=true;sync('Només ho pots veure: demana permís per editar.')}
      else sync("No s'ha pogut desar al núvol. Torna-ho a provar d'aquí a una estona.")
    }).finally(()=>{busy.delete(p);if(Q.has(p))flushQ()});
  }
}
const llindar=()=>{const c=S().conf.find(x=>x.id==='app');return[10,15,25].includes(c&&c.ll)?c.ll:15};
const polit=x=>{let pt=(Array.isArray(x.pt)?x.pt:[x.ic]).filter(k=>PART[k]).slice(0,4);if(!pt.length)pt=['rebut'];
  const us=pt.filter(k=>PART[k][2]).map(k=>[k,PART[k][2],PART[k][0]]);if(!us.length&&x.u)us.push(['q',String(x.u),'']);return{...x,n:x.n||nomPt(pt),pt,us}};
const serveis=()=>{const m=new Map(DEFS.map(d=>[d.id,d]));S().serveis.forEach(x=>m.set(x.id,{...m.get(x.id),...x}));return[...m.values()].map(polit)};
const servei=id=>serveis().find(x=>x.id===id)||polit({id,n:'Servei'});
// Consum d'una part: un servei sol el desa a q; un de combinat, a qs.
const consum=(r,k,s)=>s.us.length===1?+(r.q||(r.qs||{})[k])||0:+(r.qs||{})[k]||0;

/* ---------- anàlisi ---------- */
const rebutsDe=id=>S().rebuts.filter(r=>r.s===id&&okd(r.de)&&okd(r.fins)&&okd(r.d)).sort((a,b)=>a.fins<b.fins?-1:a.fins>b.fins?1:0);
const dies=r=>Math.max(1,num(r.fins)-num(r.de)+1),perDia=r=>r.p/dies(r);
// Compara el cost per dia, perquè un rebut de 2 mesos no sembli una pujada.
// Primer busca el mateix període de fa un any; si no n'hi ha, els tres rebuts anteriors.
const estacional=id=>servei(id).pt.some(k=>k==='gas'||k==='calef');
function analitza(r){
  const T=rebutsDe(r.s).filter(x=>x.id!==r.id&&x.fins<r.fins);if(!T.length)return null;
  const mig=x=>(num(x.de)+num(x.fins))/2,o=mig(r)-365;
  const any=T.filter(x=>Math.abs(mig(x)-o)<=45).sort((a,b)=>Math.abs(mig(a)-o)-Math.abs(mig(b)-o))[0];
  if(!any&&estacional(r.s))return null; // el gas de l'hivern no es pot comparar amb el de la tardor
  const ref=any?[any]:T.slice(-3),dr=suma(ref.map(dies)),p0=suma(ref.map(x=>x.p))/dr;if(!p0)return null;
  const a={p0,v:perDia(r)/p0-1,dif:(perDia(r)-p0)*dies(r),any:!!any,txt:any?'fa un any':ref.length>1?'als rebuts anteriors':'al rebut anterior',causa:''};
  a.st=Math.abs(a.v)*100>=llindar()&&Math.abs(a.dif)>=3?(a.v>0?'up':'dn'):'';
  const sv=servei(r.s),f=(x,t)=>Math.abs(x)<.03?`${t} és gairebé igual`:`${t} ${x>0?'puja':'baixa'} un ${pct(x)}`;
  const C=sv.us.map(([k,u,n])=>{const q=consum(r,k,sv),q0=suma(ref.map(x=>consum(x,k,sv)));return q>0&&q0>0&&ref.every(x=>consum(x,k,sv)>0)?{u,n,c:(q/dies(r))/(q0/dr)-1,pr:(r.p/q)/(suma(ref.map(x=>x.p))/q0)-1}:null}).filter(Boolean);
  if(sv.us.length===1&&C.length)a.causa=`${f(C[0].c,'El consum')} i ${f(C[0].pr,'el preu mitjà per '+C[0].u)}.`;
  else if(C.length)a.causa=`Consum: ${C.map(x=>f(x.c,x.n.toLowerCase())).join('; ')}.`;
  return a;
}
const preuA=(s,k)=>{const h=[...(s.hp||[])].sort((a,b)=>a.d<b.d?-1:1);let p=h[0]?h[0].p:0;for(const x of h)if(x.d<=k)p=x.p;return p};
const activa=s=>!s.fi||s.fi>avui();
const mensual=s=>preuA(s,avui())/(+s.per||1);
function cobraments(s,de,fins){const o=[];if(!okd(s.d))return o;const p=Math.max(1,+s.per||1);for(let i=0;i<1200;i++){const k=sumaM(s.d,i*p);if(k>fins||(s.fi&&k>=s.fi))break;if(k>=de)o.push(k)}return o}
const proper=s=>cobraments({...s,fi:null},avui(),sumaM(avui(),+s.per+1)).find(k=>k>=avui())||s.d;
// Reparteix un import entre els mesos del període, segons els dies de cada mes.
function reparteix(p,de,fins){const o=[],n=num(fins)-num(de)+1;let resta=p;
  for(let m=de.slice(0,7);m<=fins.slice(0,7);m=mesMes(m,1)){const a=m===de.slice(0,7)?de:m+'-01',z=m===fins.slice(0,7)?fins:clau(num(mesMes(m,1)+'-01')-1);
    const q=z===fins?cent(resta):cent(p*(num(z)-num(a)+1)/n);resta-=q;o.push({m,a,z,p:q})}return o}
// Dies que encara no té cap rebut: s'estimen amb el cost per dia de fa un any o, si no hi és, amb l'últim rebut.
function estima(id){const T=rebutsDe(id),u=T[T.length-1],A=avui();if(!u||u.fins>=A||num(A)-num(u.fins)>dies(u)*2+30)return[];
  return reparteix(1,clau(num(u.fins)+1),A).map(x=>{const mig=(num(x.a)+num(x.z))/2-365,v=T.find(y=>num(y.de)<=mig&&num(y.fins)>=mig)||u;return{...x,p:cent(perDia(v)*(num(x.z)-num(x.a)+1))}})}
let memo=null;
function moviments(){ // el cost de cada mes, amb els rebuts i pagaments llargs ja repartits
  if(memo)return memo;const A=avui(),o=[],s=S();
  s.despeses.forEach(x=>{if(okd(x.d))o.push({t:'d',id:x.id,n:x.n,p:+x.p||0,d:x.d,c:CAT[x.c]?x.c:'altres'})});
  serveis().forEach(v=>{const b={t:'r',s:v.id,n:v.n,c:'rebut',rep:1};
    rebutsDe(v.id).forEach(x=>reparteix(+x.p||0,x.de,x.fins).forEach(y=>o.push({...b,id:x.id,p:y.p,d:y.a,z:y.z,x:reparteix(1,x.de,x.fins).length>1?`Part de ${eur(x.p)} · ${etP(x)}`:etP(x)})));
    estima(v.id).forEach(y=>o.push({...b,est:1,p:y.p,d:y.a,z:y.z,x:'Estimat: encara no hi ha el rebut'}))});
  s.subs.forEach(x=>{const n=Math.max(1,+x.per||1),b={t:'s',id:x.id,n:x.n,c:cSub(x)};cobraments(x,'0000',A).forEach(k=>{const q=preuA(x,k);
    if(n===1)o.push({...b,p:q,d:k});else for(let i=0;i<n;i++)o.push({...b,rep:1,p:i<n-1?cent(q/n):cent(q-cent(q/n)*(n-1)),d:sumaM(k,i).slice(0,7)+'-01',x:`Part de ${eur(q)} ${perT(n)}`})})});
  return memo=o.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
}
const delMes=m=>moviments().filter(x=>x.d.slice(0,7)===m),total=a=>suma(a.map(x=>x.p));
// Part d'un mes que correspon als primers dies, per comparar dos mesos a mig fer.
const finsDia=(a,dia)=>suma(a.map(x=>x.z?x.p*Math.max(0,Math.min(+dia,+x.z.slice(8))-+x.d.slice(8)+1)/(+x.z.slice(8)-+x.d.slice(8)+1):x.d.slice(8)<=dia?x.p:0));
function mitjanaCat(c,m){const M=moviments();const pr=M.filter(x=>x.t==='d').reduce((a,x)=>x.d<a?x.d:a,'9999').slice(0,7);
  const ms=[1,2,3].map(i=>mesMes(m,-i)).filter(x=>x>=pr);return ms.length<2?null:suma(ms.map(k=>total(M.filter(x=>x.c===c&&x.d.slice(0,7)===k))))/ms.length}
function avisos(m){
  const o=[],ara=m===mesAra(),l=llindar()/100;
  S().rebuts.filter(r=>String(r.d).slice(0,7)===m&&okd(r.de)&&okd(r.fins)).forEach(r=>{const a=analitza(r);if(!a||!a.st)return;
    o.push({st:a.st,w:Math.abs(a.dif),t:`${servei(r.s).n}: un ${pct(a.v)} ${a.v>0?'més':'menys'}`,x:`${eur(perDia(r))} al dia, contra ${eur(a.p0)} ${a.txt}. ${a.causa}`,a:`data-serv="${e(r.s)}"`,c:'rebut'})});
  S().subs.forEach(s=>{const h=[...(s.hp||[])].sort((a,b)=>a.d<b.d?-1:1);h.forEach((x,i)=>{if(!i||x.d.slice(0,7)!==m||x.p===h[i-1].p||h[i-1].e)return;const dif=x.p-h[i-1].p;
    o.push({st:dif>0?'up':'dn',w:Math.abs(dif)*12/(+s.per||1),t:`${s.n}: ${dif>0?'ha pujat':'ha baixat'} ${eur(Math.abs(dif))}`,x:`Ara ${eur(x.p)} ${perT(s.per)}. Són ${eur0(Math.abs(dif)*12/(+s.per||1))} ${dif>0?'més':'menys'} cada any.`,a:`data-subs="${e(s.id)}"`,c:cSub(s)})})});
  Object.keys(CAT).forEach(c=>{const q=mitjanaCat(c,m);if(q===null)return;const v=total(delMes(m).filter(x=>x.c===c)),d=v-q;
    if(Math.abs(d)<30||(q&&Math.abs(d)/q<Math.max(.25,l))||(d<0&&ara))return;
    o.push({st:d>0?'up':'dn',w:Math.abs(d),t:`${CAT[c][0]}: ${eur0(Math.abs(d))} ${d>0?'més':'menys'}`,x:`${eur0(v)}${ara?' fins avui':''}. La mitjana dels mesos anteriors és de ${eur0(q)}.`,a:`data-cat="${c}"`,c})});
  o.sort((a,b)=>b.w-a.w);
  const cb=ara&&S().conf.find(x=>x.id==='banc'),qd=cb&&Math.ceil((Date.parse(cb.fins)-Date.now())/DIA);
  if(cb&&qd<=14)o.unshift({st:'',w:0,t:qd>0?`El permís de Revolut caduca d'aquí a ${pl(qd,'dia','dies')}`:'El permís de Revolut ha caducat',x:'Renova\'l a GitHub: despeses-lector, Actions, «Autoritza Revolut».',a:'data-v="reb"'});
  if(ara)S().subs.filter(s=>activa(s)&&+s.per>=3).map(s=>[s,proper(s)]).filter(([,k])=>num(k)-avuiN()<=30).sort((a,b)=>a[1]<b[1]?-1:1)
    .forEach(([s,k])=>o.push({st:'',w:0,t:`${s.n} es renova ${k===avui()?'avui':'el '+fd(k)}`,x:`${eur(preuA(s,k))} ${perT(s.per)}.`,a:`data-subs="${e(s.id)}"`,c:cSub(s)}));
  return o;
}

/* ---------- pagaments del banc ---------- */
const textos=x=>norm(x).split(',').map(t=>t.trim()).filter(t=>t.length>2);
const candidats=b=>serveis().filter(s=>textos(s.mot).some(t=>norm(b.n).includes(t))||(Array.isArray(b.es)&&b.es.includes(s.id)));
const prop=(a,b)=>Math.abs(num(a)-num(b)),igual=(a,b)=>Math.abs(a-b)<.005;
const habs=()=>S().subs.filter(x=>x.tp==='hab'&&okd(x.d));
// Un cobrament és de l'habitatge si el lector ho diu o si conté el text que s'hi ha posat.
const esHab=b=>(Array.isArray(b.es)&&b.es.includes('habitatge'))||habs().some(h=>textos(h.mot).some(t=>norm(b.n).includes(t)));
// Mesos sense informació: s'omplen cap enrere amb un import suposat (conf/hab0), marcat amb e:1.
const hab0=()=>{const c=S().conf.find(x=>x.id==='hab0');return c&&okd(c.d)&&c.p>0?c:null};
function omple(h,c){if(!c||!okd(h.d)||h.d.slice(0,7)<=c.d.slice(0,7))return h;let i=0;while(sumaM(h.d,-i).slice(0,7)>c.d.slice(0,7))i++;
  const d=sumaM(h.d,-i),hp=[...h.hp].sort((a,b)=>a.d<b.d?-1:1);return{...h,d,hp:igual(hp[0].p,c.p)?[{...hp[0],d},...hp.slice(1)]:[{d,p:c.p,e:1},...hp]}}
let memoB=null;
// Cada pagament es compara amb el que ja hi ha a l'app. Un apunt només pot correspondre a un pagament.
function banc(){
  if(memoB)return memoB;const s=S(),us=new Set(),B=s.banc.filter(b=>!b.no&&okd(b.d)&&+b.p>0).sort((a,b)=>a.d<b.d?1:-1).map(b=>({b,p:+b.p,cs:candidats(b),hab:esHab(b),st:'nou',ref:null}));
  const posa=(x,st,k,ref)=>{us.add(k);x.st=st;x.ref=ref},reb=s.rebuts.filter(r=>okd(r.d));
  B.forEach(x=>{const r=x.b.l&&reb.find(y=>y.id===x.b.l);if(r)posa(x,'fet','r/'+r.id,r)});
  B.filter(x=>x.hab&&x.st==='nou').forEach(x=>{const L=habs().filter(h=>!textos(h.mot).length||textos(h.mot).some(t=>norm(x.b.n).includes(t))),H=L.length?L:habs();
    const y=H.flatMap(h=>cobraments(h,clau(num(x.b.d)-14),clau(num(x.b.d)+14)).map(k=>({k:'s/'+h.id+k,d:k,o:h}))).filter(y=>!us.has(y.k)).sort((a,b)=>igual(preuA(b.o,b.d),x.p)-igual(preuA(a.o,a.d),x.p)||prop(a.d,x.b.d)-prop(b.d,x.b.d))[0];
    if(y){posa(x,igual(preuA(y.o,y.d),x.p)?'fet':'canvi',y.k,y.o);x.k=y.d}else{const h=H.find(h=>x.b.d<h.d);if(h){x.st='abans';x.ref=h}}});
  const tria=(x,L)=>L.filter(y=>!us.has(y.k)).sort((a,b)=>prop(a.d,x.b.d)-prop(b.d,x.b.d))[0];
  const marge=r=>reb.some(y=>y.id!==r.id&&y.s===r.s&&igual(y.p,r.p))?12:45; // si l'import es repeteix cada mes, cal que el dia també quadri
  const seu=(x,r)=>!x.cs.length||x.cs.some(c=>c.id===r.s);
  B.filter(x=>x.st==='nou'&&!x.hab).forEach(x=>{
    const L=[...reb.filter(r=>seu(x,r)&&igual(r.p,x.p)&&prop(r.d,x.b.d)<=marge(r)).map(r=>({k:'r/'+r.id,d:r.d,o:r})),
      ...s.subs.flatMap(u=>cobraments(u,clau(num(x.b.d)-5),clau(num(x.b.d)+5)).filter(k=>igual(preuA(u,k),x.p)).map(k=>({k:'s/'+u.id+k,d:k,o:u}))),
      ...s.despeses.filter(d=>okd(d.d)&&igual(d.p,x.p)&&prop(d.d,x.b.d)<=5).map(d=>({k:'d/'+d.id,d:d.d,o:d}))],y=tria(x,L);
    if(y)posa(x,'fet',y.k,y.o)});
  // Mateix servei i dates properes però un altre import: pot ser el mateix rebut, i ho decideix la persona.
  B.filter(x=>x.st==='nou'&&!x.hab&&x.cs.length&&!x.b.dif).forEach(x=>{const y=tria(x,reb.filter(r=>seu(x,r)&&prop(r.d,x.b.d)<=10&&Math.abs(r.p-x.p)<=Math.max(2,x.p*.15)).map(r=>({k:'r/'+r.id,d:r.d,o:r})));if(y)posa(x,'dubte',y.k,y.o)});
  return memoB=B;
}
const perRevisar=()=>banc().filter(x=>x.st!=='fet');
// Factures rebudes per correu amb període i consum, però encara sense import.
const factPend=id=>S().factures.filter(f=>okd(f.de)&&okd(f.fins)&&(!id||f.s===id)&&!S().rebuts.some(r=>r.s===f.s&&prop(r.fins,f.fins)<=5)).sort((a,b)=>a.fins<b.fins?1:-1);
const mateixP=r=>rebutsDe(r.s).find(x=>x.id!==r.id&&Math.min(num(x.fins),num(r.fins))-Math.max(num(x.de),num(r.de))+1>Math.min(dies(x),dies(r))/2);
const txtQ=(r,s)=>s.us.map(([k,u,n])=>{const q=consum(r,k,s);return q?`${s.us.length>1?n+' ':''}${dec(q)} ${u}`:''}).filter(Boolean).join(', ');

/* ---------- pintar ---------- */
let view='res',mes=mesAra(),catF='',filR=new Set(); // filR: categories triades al resum; buit = totes; 'no' = tot menys l'habitatge
const okF=c=>!filR.size||(filR.has('no')?c!=='hab':filR.has(c));
const ORD=['hab','rebut','sub','fix',...Object.keys(CAT)];
const TT={res:'Despeses de casa',des:'Despeses',reb:'Rebuts',sub:'Subscripcions'};
function render(){
  memo=memoB=null;$('#demo').hidden=!demo;
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='v-'+view);
  document.querySelectorAll('nav button').forEach(b=>{const o=b.dataset.v===view;b.classList.toggle('on',o);b.setAttribute('aria-current',o?'page':'false')});
  $('#ttl').textContent=TT[view];
  if(!llest)return;
  const n=avisos(mesAra()).filter(a=>a.st==='up').length;$('#badge').hidden=!n;$('#badge').textContent=n;
  const nb=perRevisar().length;$('#badge2').hidden=!nb;$('#badge2').textContent=nb;
  ({res:rRes,des:rDes,reb:rReb,sub:rSub})[view]();
}
const capMes=()=>`<div class="mh"><h2>${nomM(mes)} ${mes.slice(0,4)}</h2><button class="ar" data-mes="${mesMes(mes,-1)}" aria-label="Mes anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="ar" data-mes="${mesMes(mes,1)}" aria-label="Mes següent" ${mes>=mesAra()?'disabled':''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>`;
function rRes(){
  const el=$('#v-res .wrap');
  if(buida(S())){el.innerHTML=`<div class="empty"><b>Comencem pels rebuts</b>Apunta l'últim rebut de la llum, el gas o l'aigua. Amb dos rebuts del mateix servei ja veuràs si puja o baixa.<br><button class="btn" data-nour="llum">Apunta un rebut</button> <button class="btn ghost" data-exemple>Mira un exemple</button> <button class="btn ghost" data-restaura>Restaura una còpia</button></div>`;return}
  const M=delMes(mes).filter(x=>okF(x.c)),tt=total(M),ara=mes===mesAra(),ant=mesMes(mes,-1),dia=avui().slice(8);
  const A0=delMes(ant).filter(x=>okF(x.c)),hiA=delMes(ant).length,dif=ara?finsDia(M,dia)-finsDia(A0,dia):tt-total(A0),est=total(M.filter(x=>x.est));
  const cmp=!hiA?`Encara no hi ha dades ${/^[ao]/.test(nomM(ant))?"de l'":'del '}${nomM(ant)} per comparar.`
    :Math.abs(dif)<1?`Igual que ${elM(ant)}${ara?' a aquestes altures':''}.`
    :`<b class="${dif>0?'up':'dn'}">${eur0(Math.abs(dif))} ${dif>0?'més':'menys'}</b> que ${elM(ant)}${ara?' a aquestes altures del mes':''}.`;
  const fi=mesAra(),ini=mesMes(fi,-11),base=mes<ini?mesMes(mes,0):ini,ms=[...Array(12)].map((_,i)=>mesMes(base,i));
  const hiC=new Set(ms.flatMap(k=>delMes(k).map(x=>x.c))),triades=[...filR].filter(c=>c!=='no');
  const FC=Object.keys(TOTC).filter(c=>hiC.has(c)||filR.has(c)).sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b));
  // De baix a dalt: habitatge, rebuts, subscripcions, altres fixes i dia a dia. Amb un filtre, una franja per categoria.
  const SEG=triades.length?FC.filter(c=>filR.has(c)).map(c=>[TOTC[c][0],TOTC[c][1],x=>x.c===c]):[['Habitatge',TOTC.hab[1],x=>x.c==='hab'],['Rebuts',TOTC.rebut[1],x=>x.c==='rebut'],['Subscripcions',TOTC.sub[1],x=>x.c==='sub'],['Altres fixes',TOTC.fix[1],x=>x.c==='fix'],['Dia a dia','var(--dia)',x=>x.t==='d']];
  const V=ms.map(k=>{const x=delMes(k).filter(y=>okF(y.c));return[k,SEG.map(q=>total(x.filter(q[2])))]}),mx=Math.max(1,...V.map(v=>suma(v[1]))),ara4=SEG.map(q=>total(M.filter(q[2])));
  const av=avisos(mes).filter(a=>!a.c||okF(a.c)),un=triades.length===1?triades[0]:'',g=Object.keys(TOTC).map(c=>[c,total(M.filter(x=>x.c===c))]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),gm=g.length?g[0][1]:1;
  const fx=($('#v-res .fila')||{}).scrollLeft||0,xip=(k,t,on)=>`<button data-fr="${k}" class="${on?'on':''}" aria-pressed="${!!on}">${t}</button>`;
  // Amb una sola categoria, el detall és de què es compon.
  const D1=new Map();if(un)M.forEach(x=>{const k=x.t==='d'?norm(x.n):x.t+(x.s||x.id),y=D1.get(k)||{x,p:0};y.p+=x.p;D1.set(k,y)});const L1=[...D1.values()].sort((a,b)=>b.p-a.p),m1=L1.length?L1[0].p:1;
  const f1=({x,p})=>{const s=x.t==='r'?servei(x.s):null,u=x.t==='s'?S().subs.find(y=>y.id===x.id):null,k=s?PART[s.pt[0]][1]:u&&okc(u.k)?u.k:TOTC[x.c][1];
    return`<button class="it" style="--k:${k}" ${s?`data-serv="${e(x.s)}"`:u?`data-subs="${e(x.id)}"`:`data-cat="${x.c}"`}>${s?icoS(s):u?icoSub(u):ico(x.c,k)}<span class="nm"><b>${e(x.n)}</b><span class="bar"><i style="width:${Math.max(1,p/m1*100)}%"></i></span></span><span class="v">${eur0(p)}<small>${Math.round(p/tt*100)}%</small></span></button>`};
  el.innerHTML=capMes()+(FC.length>1?`<div class="chips fila" role="group" aria-label="Filtra per categories">${xip('','Tot',!filR.size)}${hiC.has('hab')?xip('no','Sense habitatge',filR.has('no')):''}${FC.map(c=>xip(c,TOTC[c][0],filR.has(c))).join('')}</div>`:'')+`<section class="pc"><div class="tot"><div class="big">${eur(tt)}</div><p>${cmp}</p></div>
  <div class="anys">${V.map(([k,q])=>{const t=`${nomM(k)} ${k.slice(0,4)}: ${eur0(suma(q))}`+(suma(q)?` (${SEG.map((g,i)=>q[i]?`${g[0].toLowerCase()} ${eur0(q[i])}`:'').filter(Boolean).join(', ')})`:'');
    return`<button data-mes="${k}" class="${k===mes?'on':''}" ${k>fi?'disabled':''} aria-label="${t}" title="${t}">${SEG.map((g,i)=>q[i]?`<i style="height:${q[i]/mx*78}%;background:${g[1]}"></i>`:'').reverse().join('')}<span>${nomM(k)[0].toUpperCase()}</span></button>`}).join('')}</div>
  <div class="lleg">${SEG.map((g,i)=>['Altres fixes','Habitatge'].includes(g[0])&&!V.some(v=>v[1][i])?'':`<span><i style="background:${g[1]}"></i>${g[0]}: <b>${eur0(ara4[i])}</b></span>`).join('')}</div>
  <p class="note">${okF('rebut')?"Els rebuts de més d'un mes estan repartits entre els mesos que cobreixen.":''}${est>=.5?` Inclou ${eur0(est)} estimats de rebuts que encara no han arribat.`:''}</p></section>
  <section class="pc"><h3>Què ha canviat</h3>${ara&&!filR.size&&perRevisar().length?`<button class="it" data-v="reb"><span class="fl">!</span><span class="nm"><b>${pl(perRevisar().length,'pagament del banc per revisar','pagaments del banc per revisar')}</b><small>Comprova si ja hi són o apunta'ls.</small></span></button>`:''}${av.length?av.map(a=>`<button class="it" ${a.a}><span class="fl ${a.st}">${a.st==='up'?'↑':a.st==='dn'?'↓':'!'}</span><span class="nm"><b>${e(a.t)}</b><small>${e(a.x)}</small></span></button>`).join(''):`<p class="note">Cap canvi important aquest mes${filR.size?' en el que has triat':''}.</p>`}</section>
  ${g.length?`<section class="pc"><h3>${un?TOTC[un][0]:'On van els diners'}</h3>${un?L1.slice(0,30).map(f1).join(''):g.map(([c,v])=>`<button class="it" style="--k:${TOTC[c][1]}" data-cat="${c}">${ico(c,TOTC[c][1])}<span class="nm"><b>${TOTC[c][0]}</b><span class="bar"><i style="width:${Math.max(1,v/gm*100)}%"></i></span></span><span class="v">${eur0(v)}<small>${Math.round(v/tt*100)}%</small></span></button>`).join('')}</section>`:`<div class="empty">No hi ha res apuntat aquest mes${filR.size?' amb aquest filtre':''}.</div>`}`;
  if($('#v-res .fila'))$('#v-res .fila').scrollLeft=fx;
}
function fila(x){const s=x.t==='r'?servei(x.s):null,u=x.t==='s'?S().subs.find(y=>y.id===x.id):null;
  return`<button class="it" ${x.t==='d'?`data-desp="${e(x.id)}"`:x.est?`data-nour="${e(x.s)}"`:x.t==='r'?`data-ereb="${e(x.id)}"`:`data-subs="${e(x.id)}"`}>${s?icoS(s):u?icoSub(u):ico(x.c,TOTC[x.c][1])}<span class="nm"><b>${e(x.n)}</b><small>${e(x.x||TOTC[x.c][0])}</small></span><span class="v">${x.est?'≈ ':''}${eur(x.p)}</span></button>`}
function rDes(){
  const T=delMes(mes),M=catF?T.filter(x=>x.c===catF):T,g=new Map();const rp=M.filter(x=>x.rep).sort((a,b)=>a.c.localeCompare(b.c)||a.n.localeCompare(b.n,'ca')||(a.est||0)-(b.est||0));M.filter(x=>!x.rep).forEach(x=>{if(!g.has(x.d))g.set(x.d,[]);g.get(x.d).push(x)});
  const cs=Object.keys(TOTC).filter(c=>c===catF||T.some(x=>x.c===c));
  const fx=($('#des .fila')||{}).scrollLeft||0;$('#des').innerHTML=capMes()+(cs.length>1?`<div class="chips fila"><button data-f="" class="${catF?'':'on'}">Tot</button>${cs.map(c=>`<button data-f="${c}" class="${catF===c?'on':''}">${TOTC[c][0]}</button>`).join('')}</div>`:'')
  +(M.length?`<section class="pc"><h3>${catF?TOTC[catF][0]:'Tot el mes'}<span>${eur(total(M))}</span></h3>${rp.length?`<div class="sec"><span>Rebuts i pagaments repartits</span><span>${eur(total(rp))}</span></div>${rp.map(fila).join('')}`:''}${[...g].map(([d,a])=>`<div class="sec"><span>${e(F3.format(new Date(num(d)*DIA)))}</span><span>${eur(total(a))}</span></div>${a.map(fila).join('')}`).join('')}</section>`
  :`<div class="empty"><b>No hi ha res apuntat</b>Els rebuts i les subscripcions surten aquí tots sols.</div>`);
  if($('#des .fila'))$('#des .fila').scrollLeft=fx;
}
const etP=r=>`${r.de.slice(0,4)===r.fins.slice(0,4)?F1.format(new Date(num(r.de)*DIA)):fd(r.de)} – ${fd(r.fins)}`;
const barres=(T,n)=>{const V=T.slice(-n),mx=Math.max(...V.map(perDia));return`<div class="bars" role="img" aria-label="Cost mensual equivalent dels últims rebuts">${V.map(r=>`<div title="${e(etP(r))}: ${eur(r.p)}"><b>${Math.round(perDia(r)*365/12)}</b><i style="height:${perDia(r)/mx*62}%"></i>${e(nomM(clau(Math.floor((num(r.de)+num(r.fins))/2)).slice(0,7)).slice(0,3))}</div>`).join('')}</div>`};
let veuF=false;const obertR=new Set(); // rebuts amb la descripció oberta
function rReb(){
  const A=avui(),de=sumaM(A,-12),Y=S().rebuts.filter(r=>r.d>de&&r.d<=A),L=serveis().map(s=>[s,rebutsDe(s.id)]),ple=L.filter(x=>x[1].length),no=L.filter(x=>!x[1].length);
  const pr=perRevisar(),fet=banc().length-pr.length,fp=factPend(),cb=S().conf.find(x=>x.id==='banc');
  const fb=pr.length||fet?`<section class="pc"><h3>Pagaments del banc</h3>${pr.map(x=>`<button class="it" data-banc="${e(x.b.id)}">${x.hab?ico('casa',TOTC.hab[1]):x.cs.length===1?icoS(x.cs[0]):ico('rebut',TOTC.rebut[1])}<span class="nm"><b>${e(x.b.n)}</b><small class="${x.st==='dubte'||x.st==='canvi'?'up':''}">${e(fd(x.b.d))} · ${x.st==='canvi'?`${e(x.ref.n)}: a l'app hi ha ${eur(preuA(x.ref,x.k))}`:x.st==='abans'?`${e(x.ref.n)}: anterior al primer cobrament`:x.st==='dubte'?`potser ja hi és: ${e(servei(x.ref.s).n)}, ${eur(x.ref.p)}`:"encara no és a l'app"}</small></span><span class="v">${eur(x.p)}</span></button>`).join('')}<p class="note" style="padding-top:8px">${pr.length?'':'Tot apuntat. '}${fet?`${pl(fet,'pagament ja era','pagaments ja eren')} a l'app.`:''}${cb&&cb.r?` Última lectura: ${e(new Date(cb.r).toLocaleDateString('ca-ES',{day:'numeric',month:'short'}))}.`:''}</p></section>`:'';
  const ff=fp.length?`<section class="pc"><h3>Factures sense import<span>${fp.length}</span></h3>${fp.slice(0,veuF?99:3).map(f=>{const v=servei(f.s);return`<button class="it" data-fact="${e(f.id)}">${icoS(v)}<span class="nm"><b>${e(v.n)}</b><small>${e(etP(f))}${txtQ(f,v)?' · '+e(txtQ(f,v)):''}</small></span><span class="v lnk">Posa l'import</span></button>`}).join('')}${fp.length>3&&!veuF?`<div class="peu"><button class="lnk" data-veuf>Mostra-les totes</button></div>`:''}</section>`:'';
  $('#reb').innerHTML=fb+(ple.length?`<div class="kp"><div><b>${eur0(suma(Y.map(r=>r.p)))}</b>en rebuts els últims 12 mesos</div><div><b>${eur0(suma(ple.map(([,T])=>perDia(T[T.length-1])))*365/12)}</b>al mes, amb els últims rebuts</div></div>`
    :'<div class="empty"><b>Encara no hi ha rebuts</b>Tria un servei i apunta l\'import i les dates que surten a la factura.</div>')
  +ple.map(([s,T])=>{const r=T[T.length-1],a=analitza(r);
    return`<section class="pc sv" data-tog="${e(s.id)}"><button class="cap" aria-expanded="${obertR.has(s.id)}" aria-controls="ds-${e(s.id)}">${icoS(s)}<span><h3>${e(s.n)}</h3><small>${e(etP(r))}</small></span><span class="v">${eur(r.p)}${a?`<small class="${a.st}">${Math.abs(a.v)<.005?'igual':(a.v>0?'↑ ':'↓ ')+pct(a.v)}</small>`:''}</span></button>
    <div class="desc" id="ds-${e(s.id)}" ${obertR.has(s.id)?'':'hidden'}>${a?`<p>${a.st?`<b class="${a.st}">${eur0(Math.abs(a.dif))} ${a.v>0?'més':'menys'}</b> del que pagaries al ritme ${a.any?"de fa un any":'dels rebuts anteriors'}. `:`Dins del normal respecte ${a.any?"de fa un any":'dels rebuts anteriors'}. `}${e(a.causa)}${!a.any&&s.us.length?' <span style="color:var(--mute)">Encara no hi ha cap rebut de fa un any: hi pot influir l\'estació.</span>':''}</p>`:`<p style="color:var(--mute)">${T.length>1?'Per comparar-lo cal el mateix període de fa un any, perquè depèn molt de l\'estació.':'Amb un rebut més ja es podrà comparar.'}</p>`}</div>
    ${T.length>1?barres(T,7):''}<div class="peu"><button class="lnk" data-serv="${e(s.id)}">Historial</button><button class="lnk" data-nour="${e(s.id)}">+ Rebut nou</button></div></section>`}).join('')
  +(ple.some(x=>x[1].length>1)?'<p class="note">Les barres mostren euros al mes. Així es poden comparar rebuts de períodes diferents.</p>':'')
  +`<div class="lb">Afegeix un servei</div><div class="chips">${no.map(([s])=>`<button data-nour="${e(s.id)}">+ ${e(s.n)}</button>`).join('')}<button data-nous>+ Combinat o un altre</button></div>`+ff;
}
function filaSub(s){const h=(s.hp||[]).filter(x=>!x.e).sort((a,b)=>a.d<b.d?-1:1),p=preuA(s,avui()),d=p-(h[0]?h[0].p:p),on=activa(s),f=s.tp==='fix';
  return`<button class="it" data-subs="${e(s.id)}">${icoSub(s)}<span class="nm"><b>${e(s.n)}</b><small>${on?`Proper: ${e((num(proper(s))-avuiN()<300?F1:F2).format(new Date(num(proper(s))*DIA)))}`:`De baixa des del ${e(fd(s.fi))}`}</small>${on&&Math.abs(d)>=.01?`<small class="${d>0?'up':'dn'}">${d>0?'↑':'↓'} ${eur(Math.abs(d))} des del començament</small>`:''}</span><span class="v">${eur(p)}<small>${perT(s.per)}</small></span></button>`}
function rSub(){
  const T=[...S().subs].sort((a,b)=>mensual(b)-mensual(a)),on=T.filter(activa),hb=on.filter(s=>s.tp==='hab'),su=on.filter(s=>cSub(s)==='sub'),fx=on.filter(s=>s.tp==='fix'),off=T.filter(s=>!activa(s)),m=suma(su.map(mensual));
  const sec=(t,a)=>a.length?`<section class="pc"><h3>${t}<span>${eur(suma(a.map(mensual)))} al mes</span></h3>${a.map(filaSub).join('')}</section>`:'';
  const vell=fx.find(s=>/lloguer|hipoteca|alquiler/.test(norm(s.n)));
  $('#sub').innerHTML=(su.length?`<div class="kp"><div><b>${eur(m)}</b>al mes en subscripcions</div><div><b>${eur0(m*12)}</b>en tot un any</div></div>`:'')
  +(hb.length?sec('Habitatge',hb):`<section class="pc"><h3>Habitatge</h3><p class="note">${vell?`Tens «${e(vell.n)}» dins d'altres despeses fixes.`:'El lloguer o la hipoteca es compta a part de les subscripcions i dels rebuts.'}</p><div class="peu"><button class="lnk" ${vell?`data-ahab="${e(vell.id)}"`:'data-nouhab'}>${vell?"Passa'l a Habitatge":'+ Lloguer o hipoteca'}</button></div></section>`)
  +(T.length?'':`<div class="empty"><b>Quines subscripcions pagueu?</b>Apunta-les un cop i cada cobrament se sumarà sol al seu mes.</div>`)
  +`<button class="btn" data-nousub style="width:100%;margin-bottom:12px">+ Afegeix</button>`
  +sec('Subscripcions',su)+sec('Altres despeses fixes',fx)+(off.length?`<section class="pc"><h3>De baixa</h3>${off.map(filaSub).join('')}</section>`:'')
  +(fx.length?'':'<p class="note">Aquí també hi pots posar una assegurança, una quota o qualsevol pagament que es repeteixi.</p>');
}

/* ---------- avís i fulls ---------- */
let tT=0,undo=null,conf={};
function toast(m,u=null){undo=u;$('#tundo').hidden=!u;$('#tmsg').textContent=(demo&&u?'Exemple: ':'')+m;$('#toast').classList.add('on');clearTimeout(tT);tT=setTimeout(()=>$('#toast').classList.remove('on'),4500)}
$('#tundo').onclick=()=>{const u=undo;undo=null;$('#toast').classList.remove('on');if(u){u();tot()}};
function twice(b,l,fn){const k=b.id;if(conf[k]){clearTimeout(conf[k]);delete conf[k];return fn()}const o=b.textContent;b.textContent=l;b.classList.add('warn');conf[k]=setTimeout(()=>{delete conf[k];b.textContent=o;b.classList.remove('warn')},3000)}
// Desa i torna una funció per desfer-ho.
const desa=(k,o)=>{const v=S()[k].find(x=>x.id===o.id);put(k,o);memo=memoB=null;return()=>v?put(k,v):del(k,o.id)};
const treu=(k,id)=>{const v=S()[k].find(x=>x.id===id);del(k,id);return()=>v&&put(k,v)};
const ov=$('#ov'),sheet=$('#sheet');let full=null,abans=null; // full = {t: tipus, o: esborrany}
function obre(t,o={}){if(ov.hidden)abans=document.activeElement;full={t,o};ov.hidden=false;pinta();sheet.scrollTop=0;const x=sheet.querySelector('[data-tanca]');if(x)x.focus({preventScroll:true})}
function tanca(){ov.hidden=true;full=null;render();if(abans&&abans.isConnected)abans.focus({preventScroll:true})}
function pinta(){const y=sheet.scrollTop;sheet.innerHTML=FULLS[full.t].html(full.o);sheet.scrollTop=y;sheet.setAttribute('aria-label',(sheet.querySelector('h2')||{}).textContent||'');viu()}
const tot=()=>{render();if(full&&['hist','opts','banc'].includes(full.t))pinta()};
const cap=t=>`<div class="sh"><h2>${e(t)}</h2><button class="x" data-tanca aria-label="Tanca">×</button></div>`;
const camp=(id,l,v,x='')=>`<div><label class="lb" for="f-${id}">${l}</label><input id="f-${id}" data-o="${id}" value="${e(v)}" ${x}></div>`;
const seg=(k,v,o,l)=>`<div class="seg" role="radiogroup" aria-label="${l}">${o.map(([a,b])=>`<button type="button" role="radio" data-set="${k}" data-val="${a}" aria-checked="${String(v)===String(a)}">${b}</button>`).join('')}</div>`;
const peu=(ex)=>`<div class="row" style="margin-top:18px"><button class="btn" style="flex:1">Desa</button>${ex?'<button type="button" class="btn ghost" id="fdel">Esborra</button>':''}</div>`;
const error=(id,m)=>{toast(m);const x=$('#f-'+id);if(x)x.focus()};
const sel=(id,l,v,o)=>`<div><label class="lb" for="f-${id}">${l}</label><select id="f-${id}" data-o="${id}">${o.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${b}</option>`).join('')}</select></div>`;
const cats=Object.entries(CAT).map(([k,v])=>[k,v[0]]);
const fiDur=(de,n)=>clau(num(sumaM(de,n))-1),durada=o=>okd(o.de)&&okd(o.fins)?[1,2,3].find(n=>Math.abs(num(fiDur(o.de,n))-num(o.fins))<=1)||0:0;
function llegeixReb(o){const p=nombre(o.p);const us=servei(o.s).us,v={id:o.id||'nou',s:o.s,p:cent(p),de:o.de,fins:o.fins,d:o.d},Q=us.map(([k])=>[k,nombre(o['q_'+k])||0]);
  if((o.nt||'').trim())v.nt=o.nt.trim();if(us.length===1)v.q=Q[0][1];else if(Q.some(x=>x[1]))v.qs=Object.fromEntries(Q.filter(x=>x[1]));return v}
function viu(){ // comparació mentre s'escriu un rebut
  const x=$('#fviu');if(!x||!full||full.t!=='reb')return;const r=llegeixReb(full.o);
  if(!(r.p>0)||!okd(r.de)||!okd(r.fins)||r.fins<r.de){x.hidden=true;return}
  const a=analitza(r),q=reparteix(r.p,r.de,r.fins);x.hidden=false;
  x.innerHTML=`${eur(perDia(r))} al dia, en ${pl(dies(r),'dia','dies')}.`+(a?` <b class="${a.st}">Un ${pct(a.v)} ${a.v>=0?'més':'menys'}</b> que ${a.txt}. ${e(a.causa)}`:'')+(q.length>1&&q.length<14?`<br>Repartiment: ${q.map(y=>`${nomM(y.m)} ${eur(y.p)}`).join(', ')}.`:'')+(mateixP(r)?`<br><b class="up">Compte:</b> ja hi ha un rebut d'aquest període, de ${eur(mateixP(r).p)}.`:'');
}
const FULLS={
 desp:{html:o=>cap('Edita la despesa')+`<form>${camp('n','Concepte',o.n,'maxlength="60"')}<div class="dos">${camp('p','Import €',o.p,'inputmode="decimal"')}${camp('d','Data',o.d,'type="date"')}</div>${sel('c','Categoria',o.c,cats)}${peu(1)}</form>`,
  desa:o=>{const p=nombre(o.p);if(!o.n.trim())return error('n','Escriu el concepte');if(!(p>0))return error('p','Escriu un import, per exemple 12,50');if(!okd(o.d))return error('d','Posa la data');
    const u=desa('despeses',{id:o.id,n:o.n.trim(),p:cent(p),d:o.d,c:o.c,t:o.t||Date.now()});tanca();toast('Despesa desada',u)},
  del:o=>{const u=treu('despeses',o.id);tanca();toast('Despesa esborrada',u)}},
 reb:{html:o=>{const s=servei(o.s);return cap(`${o.id?'Edita el rebut':'Rebut nou'}: ${s.n}`)+`<form><div class="dos">${camp('p','Import total €',o.p,'inputmode="decimal" placeholder="64,20"')}${s.us.map(([k,u,n])=>camp('q_'+k,`${s.us.length>1?n:'Consum'} <small>${e(u)}, opcional</small>`,o['q_'+k]||'','inputmode="decimal"')).join('')}</div>
  <div class="dos">${camp('de','Període: des del',o.de,'type="date"')}${camp('fins','fins al',o.fins,'type="date"')}</div><div class="chips" style="margin-top:8px">${[1,2,3].map(n=>`<button type="button" data-dur="${n}" class="${durada(o)===n?'on':''}">${pl(n,'mes','mesos')}</button>`).join('')}</div>${camp('d','Dia del cobrament',o.d,'type="date"')}${camp('nt','Nota <small>opcional</small>',o.nt||'','maxlength="120"')}<p class="prev" id="fviu" hidden></p>${s.us.length===1?`<p class="note">Amb el consum, l'app et diu si pagues més perquè gastes més o perquè ha pujat el preu.</p>`:''}${peu(o.id)}</form>`},
  desa:o=>{const r=llegeixReb(o);if(!(r.p>0))return error('p','Escriu l\'import, per exemple 64,20');if(!okd(r.de))return error('de','Posa el primer dia del període');if(!okd(r.fins)||r.fins<r.de)return error('fins','El final ha de ser després de l\'inici');if(!okd(r.d))return error('d','Posa el dia del cobrament');
    const n=!o.id;if(n&&mateixP(r)&&!o.dup){o.dup=1;return toast('Ja hi ha un rebut d\'aquest període. Torna a tocar Desa si és un altre.')}
    r.id=o.id||uid();const a=analitza(r),u1=desa('rebuts',{...r,t:o.t||Date.now()}),pg=o.bk&&S().banc.find(x=>x.id===o.bk),u2=pg?desa('banc',{...pg,l:r.id}):null,u=()=>{u1();if(u2)u2()};tanca();toast(n&&a&&a.st?`Desat: un ${pct(a.v)} ${a.v>0?'més':'menys'} que ${a.txt}`:'Rebut desat',u)},
  del:o=>{const u=treu('rebuts',o.id);tanca();toast('Rebut esborrat',u)}},
 serv:{html:o=>cap(o.id?'Edita el servei':'Servei nou')+`<form><div class="row" style="margin-top:10px;gap:14px">${o.pt.length?icoP(o.pt).replace('class="','style="width:64px;height:64px;margin:0" class="'):''}<span class="note" style="flex:1;margin:0">Tria què inclou la factura. Si en porta més d'un, marca'ls tots (fins a 4).</span></div>
  <div class="chips" style="margin-top:12px">${Object.keys(PART).map(k=>`<button type="button" data-part="${k}" class="${o.pt.includes(k)?'on':''}" aria-pressed="${o.pt.includes(k)}">${PART[k][0]}</button>`).join('')}</div>
  ${camp('n','Nom',o.n,'maxlength="40"')}${o.pt.some(k=>PART[k][2])?'':camp('u','Unitat de consum <small>opcional</small>',o.u||'','maxlength="8"')}
  ${camp('mot','Text del cobrament al banc <small>opcional</small>',o.mot||'','maxlength="120" placeholder="endesa, aigües…"')}<p class="note">Només se segueixen els pagaments que continguin aquest text. Separa'n diversos amb comes.</p>${peu(o.id&&!DEFS.some(d=>d.id===o.id)&&!rebutsDe(o.id).length)}</form>`,
  desa:o=>{const n=(o.n||'').trim();if(!o.pt.length)return toast('Tria almenys un servei');if(!n)return error('n','Posa un nom al servei');
    const x=serveis().find(s=>norm(s.n)===norm(n)&&s.id!==o.id);if(x)return error('n','Ja hi ha un servei amb aquest nom');
    const id=o.id||uid(),v=S().serveis.find(s=>s.id===id)||{t:Date.now()},u=desa('serveis',{...v,id,n,pt:[...o.pt],u:(o.u||'').trim(),mot:(o.mot||'').trim()});
    if(o.id){tanca();toast('Servei desat',u)}else{render();nouReb(id)}},
  del:o=>{const u=treu('serveis',o.id);tanca();toast('Servei esborrat',u)}},
 banc:{html:o=>{const x=banc().find(y=>y.b.id===o.id);if(!x)return cap('Pagament')+'<p class="note">Aquest pagament ja no hi és.</p>';
  const L=x.cs.length?x.cs:serveis(),f=o.s&&facturaDe(o.s,x.b.d);
  return cap(x.b.n)+`<p class="note">${e(fd(x.b.d))} · <b style="color:var(--ink)">${eur(x.p)}</b></p>${x.st==='dubte'?`<div class="prev">Hi ha un rebut semblant: <b>${e(servei(x.ref.s).n)}</b>, ${eur(x.ref.p)} (${e(etP(x.ref))}). És el mateix?</div><div class="row" style="margin-top:10px"><button class="btn" data-mateix style="flex:1">Sí, corregeix l'import</button><button class="btn ghost" data-altre>No, és un altre</button></div>`
  :x.st==='canvi'?`<div class="prev"><b>${e(x.ref.n)}</b>: a l'app hi ha ${eur(preuA(x.ref,x.k))} i al banc ${eur(x.p)}. Ha canviat l'import?</div><button class="btn" data-hpreu style="width:100%;margin-top:10px">Sí, compta ${eur(x.p)} a partir d'ara</button>`
  :x.st==='abans'?`<div class="prev"><b>${e(x.ref.n)}</b> es compta des del ${e(fd(x.ref.d).replace(/\.$/,''))}. Vols comptar-lo des d'aquest pagament?</div><button class="btn" data-hpreu style="width:100%;margin-top:10px">Compta'l des del ${e(fd(x.b.d))}</button>`
  :x.hab&&x.st==='nou'&&!habs().length?`<p class="note">És el pagament de l'habitatge i encara no hi és.</p><button class="btn" data-dhab style="width:100%">Apunta'l com a lloguer o hipoteca</button>`
  :x.st==='fet'?'<p class="note">Ja és a l\'app.</p>':`<div class="lb">De quin servei és?</div>${L.map(s=>`<button class="it" data-tria="${e(s.id)}" aria-pressed="${o.s===s.id}" ${o.s===s.id?'style="background:var(--soft);border-radius:12px"':''}>${icoS(s)}<span class="nm"><b>${e(s.n)}</b></span></button>`).join('')}
  ${f?`<p class="prev">Hi ha una factura que hi pot anar: ${e(etP(f))}${txtQ(f,servei(o.s))?', '+e(txtQ(f,servei(o.s))):''}.</p>`:''}<button class="btn" data-apunta style="width:100%;margin-top:14px" ${o.s?'':'disabled'}>Apunta'l com a rebut</button>`}
  ${x.st==='fet'?'':`<button class="btn ghost" data-ignora style="width:100%;margin-top:8px">${x.st==='canvi'?'No, només ha estat aquest cop':'No el vull apuntar'}</button>`}`},
  desa(){}},
 hist:{html:o=>{const s=servei(o.s),T=rebutsDe(o.s);if(!T.length)return cap(s.n)+'<p class="note">Encara no hi ha cap rebut.</p>'+`<button class="btn" data-nour="${e(o.s)}">Apunta un rebut</button> <button class="btn ghost" data-eserv="${e(o.s)}">Edita el servei</button>`;
   return cap(s.n)+`${T.length>1?`<div class="lb">Euros al mes, rebut a rebut</div>${barres(T,9)}`:''}<div class="lb">Rebuts</div>${[...T].reverse().slice(0,60).map(r=>{const a=analitza(r);return`<button class="it" data-ereb="${e(r.id)}"><span class="nm"><b>${e(etP(r))}</b><small>${eur(perDia(r))} al dia${txtQ(r,s)?` · ${e(txtQ(r,s))}`:''}</small>${r.nt?`<small>${e(r.nt)}</small>`:''}</span><span class="v">${eur(r.p)}${a?`<small class="${a.st}">${a.v>=0?'↑':'↓'} ${pct(a.v)}</small>`:''}</span></button>`}).join('')}<p class="note">El percentatge compara el cost per dia amb el mateix període de fa un any o, si no hi és, amb els rebuts anteriors. El gas i la calefacció només es comparen amb fa un any.</p><button class="btn" data-nour="${e(o.s)}" style="width:100%">+ Rebut nou</button><button class="btn ghost" data-eserv="${e(o.s)}" style="width:100%;margin-top:8px">Edita el servei</button>`}},
 sub:{html:o=>{const v=S().subs.find(x=>x.id===o.id),h=v?[...v.hp].sort((a,b)=>a.d<b.d?1:-1):[],p=nombre(o.p),cv=v&&p>0&&cent(p)!==preuA(v,avui());
   const hab=o.tp==='hab';return cap(o.id?'Edita':hab?'Lloguer o hipoteca':'Subscripció o despesa fixa')+`<form>${o.nh?'':seg('tp',o.tp,[['sub','Subscripció'],['fix','Despesa fixa'],['hab','Habitatge']],'Tipus')}${hab?`<div class="chips" style="margin-top:12px">${['Lloguer','Hipoteca'].map(n=>`<button type="button" data-hn="${n}" class="${o.n===n?'on':''}" aria-pressed="${o.n===n}">${n}</button>`).join('')}</div>`:''}${camp('n','Nom',o.n,`maxlength="50" placeholder="${hab?'Lloguer, hipoteca…':o.tp==='fix'?'Assegurança, quota…':'Música, sèries, gimnàs…'}"`)}
  <div class="lb">Icona</div><button type="button" class="it icb" data-obreic aria-expanded="${!!o.obert}"><span id="icv">${icoSub(o)}</span><span class="nm"><b id="icn">${ICS[icSub(o)][0]}</b><small>Toca per canviar la icona i el color</small></span><span aria-hidden="true">${o.obert?'▴':'▾'}</span></button>
  ${o.obert?`<div class="icg">${Object.entries(ICS).map(([k,v])=>`<button type="button" data-tic="${k}" class="${icSub(o)===k?'on':''}" aria-label="${v[0]}" title="${v[0]}" aria-pressed="${icSub(o)===k}">${icoSub({ic:k,k:o.k})}</button>`).join('')}</div>
  <div class="sw" style="margin-top:10px">${[...new Set([...PK,...(okc(o.k)?[o.k]:[])])].map((c,i)=>`<button type="button" data-tk="${c}" class="${o.k===c?'on':''}" style="background:${c}" aria-label="Color ${i+1}" aria-pressed="${o.k===c}"></button>`).join('')}<span class="cu"><input type="color" data-tkc value="${okc(o.k)?o.k:PK[0]}" aria-label="Un altre color"></span></div>`:''}
  <div class="dos">${camp('p',hab?'Import €':'Preu €',o.p,'inputmode="decimal"')}${sel('per','Es paga',o.per,PERS)}</div>
  <div id="canvi" ${cv?'':'hidden'}><div class="lb">El preu és diferent</div>${seg('cv',o.cv,[['si','Ha canviat'],['no','Era un error']],'Per què és diferent')}<div id="cvd" ${o.cv==='si'?'':'hidden'}>${camp('cd','Nou preu des del',o.cd,'type="date"')}</div></div>
  ${camp('d','Primer cobrament <small>es compta des d\'aquest dia</small>',o.d,'type="date"')}
  ${hab?camp('mot','Qui ho cobra, tal com surt al banc <small>opcional</small>',o.mot||'','maxlength="120" placeholder="Nom del propietari o del banc"')+'<p class="note">Serveix per reconèixer el pagament de Revolut i avisar-te si canvia l\'import.</p>':''}
  ${!v&&o.hp&&o.hp.length>1?`<p class="prev">També s'hi posaran els canvis d'import que ja surten al banc: ${o.hp.map(x=>`${eur(x.p)} des del ${e(fd(x.d))}`).join(', ')}</p>`:''}${hab&&!(v&&v.tp==='hab')&&hab0()?`<p class="prev">Els mesos anteriors, des de ${e(elM(hab0().d.slice(0,7)))} de ${hab0().d.slice(0,4)}, s'ompliran amb ${eur(hab0().p)}.</p>`:''}${h.length>1?`<div class="lb">Canvis de preu</div>${h.map(x=>`<div class="it" style="min-height:42px"><span class="nm">Des del ${e(fd(x.d))}${x.e?' <small>Import suposat</small>':''}</span><span class="v">${eur(x.p)}</span></div>`).join('')}`:''}${peu(o.id)}
  ${v?`<button type="button" class="btn ghost" id="fbaixa" style="width:100%;margin-top:8px">${activa(v)?'Marca com a donada de baixa':'Torna a activar des d\'avui'}</button>${activa(v)?'<p class="note">Els cobraments ja fets es mantenen. Això no cancel·la el servei amb l\'empresa.</p>':''}`:''}</form>`},
  desa:o=>{const p=cent(nombre(o.p)),n=o.n.trim(),v=S().subs.find(x=>x.id===o.id);if(!n)return error('n','Posa un nom');if(!(p>0))return error('p','Escriu un preu, per exemple 9,99');if(!okd(o.d))return error('d','Posa el dia del primer cobrament');
    let hp=v?v.hp.map(x=>({...x})).sort((a,b)=>a.d<b.d?-1:1):o.hp&&o.hp[0].d===o.d&&p===o.hp[o.hp.length-1].p?o.hp.map(x=>({...x})):[{d:o.d,p}];
    if(v){if(p!==preuA(v,avui())){if(o.cv==='si'){if(!okd(o.cd))return error('cd','Posa el dia del canvi');hp=hp.filter(x=>x.d<o.cd);hp.push({d:o.cd,p});if(hp.length===1&&o.cd>o.d)hp.unshift({d:o.d,p:v.hp[0].p})}else{let i=0;hp.forEach((x,j)=>{if(x.d<=avui())i=j});hp[i].p=p}}
      if(hp[0].d===v.d)hp[0].d=o.d}
    const c0=o.tp==='hab'&&!(v&&v.tp==='hab')?hab0():null,u0=c0?treu('conf','hab0'):null,u1=desa('subs',omple({...(v||{t:Date.now()}),k:okc(o.k)?o.k:PK[0],...(ICS[o.ic]?{ic:o.ic}:{}),id:o.id||uid(),n,tp:o.tp,per:+o.per,d:o.d,hp,...(o.tp==='hab'?{mot:(o.mot||'').trim()}:{})},c0)),u=()=>{u1();if(u0)u0()};tanca();toast(`Desat: ${n}`,u)},
  del:o=>{const u=treu('subs',o.id);tanca();toast('Esborrada, amb tots els cobraments',u)}},
 link:{html:()=>cap('Enllaç de casa')+`<p class="note">Qui el vegi pot obrir totes les teves dades. No n'enviïs captures.</p>${qr(enllac())}<p class="note" style="text-align:center">Escaneja'l amb la càmera de l'altre mòbil per obrir-hi l'app.</p>
  <label class="lb" for="f-link">Enllaç per guardar</label><input id="f-link" readonly value="${e(enllac())}"><button class="btn" data-copial style="width:100%;margin-top:10px">Copia l'enllaç</button>`},
 opts:{html:()=>{const as=ls('aspecte')||'auto';return cap('Opcions')+`<div class="lb">Avisa dels canvis als rebuts a partir del</div>${seg('ll',llindar(),[[10,'10%'],[15,'15%'],[25,'25%']],'Llindar dels avisos')}
  <div class="lb">Color principal</div>${sw('p')}<div class="lb">Color d'accent</div>${sw('a')}<div class="lb">Aspecte <small>només en aquest dispositiu</small></div>${seg('asp',as,[['auto','Automàtic'],['light','Clar'],['dark','Fosc']],'Aspecte')}
  <div class="lb">Enllaç de casa</div><p class="note">Obre l'app en un altre mòbil i és l'única clau de les teves dades. Guarda'l en un gestor de contrasenyes: si el perds, no es poden recuperar. No l'enviïs a ningú de fora de casa.</p>
  <div class="row"><button class="btn" data-enllac>Mostra l'enllaç i el codi QR</button></div>
  <div class="lb">Còpia de seguretat <small>el fitxer no va xifrat</small></div><div class="row"><button class="btn ghost" data-baixa>Baixa una còpia</button><button class="btn ghost" data-restaura>Restaura</button></div>
  <div class="lb">Codi de la bústia</div><p class="note">Serveix perquè arribin factures soles. Qui el té hi pot deixar factures, però no pot veure les teves dades.</p><div class="row"><button class="btn ghost" data-bustia>Copia el codi</button></div>
  <div class="lb">Aquest mòbil</div><button class="btn ghost" id="fsurt">Treu les dades d'aquest mòbil</button>
  ${demo?'':'<div class="lb">Exemple</div><button class="btn ghost" data-exemple>Mira les dades d\'exemple</button><p class="note">Les teves dades no es toquen.</p>'}`}}
};
const editDesp=id=>{const x=S().despeses.find(y=>y.id===id);if(x)obre('desp',{...x,p:dec(x.p)})};
const editReb=id=>{const x=S().rebuts.find(y=>y.id===id);if(x)obre('reb',{...x,p:dec(x.p),...campsQ(x,servei(x.s))})};
const editSub=(id,obert=false)=>{const x=S().subs.find(y=>y.id===id);if(x)obre('sub',{id,n:x.n,tp:x.tp||'sub',per:x.per,d:x.d,p:dec(preuA(x,avui())),cv:'si',cd:avui(),ic:x.ic,mot:x.mot||'',k:okc(x.k)?x.k:PK[0],obert})};
const campsQ=(r,s)=>Object.fromEntries(s.us.map(([k])=>[k,consum(r,k,s)]).filter(x=>x[1]).map(([k,q])=>['q_'+k,dec(q)]));
// La factura sense import més propera a un pagament (es cobra després d'emetre-la).
const facturaDe=(s,d)=>factPend(s).filter(f=>!d||(f.fins<=d&&num(d)-num(f.fins)<=75))[0];
function nouReb(s,b=null,f=facturaDe(s,b?b.d:null)){const T=rebutsDe(s),u=T[T.length-1],A=b?num(b.d):avuiN();let de,fins;
  if(f){de=num(f.de);fins=num(f.fins)}else if(u){de=num(u.fins)+1;const m=durada(u);fins=m?num(fiDur(clau(de),m)):Math.min(de+dies(u)-1,A);if(fins<de)fins=de}else{fins=A;de=A-29}
  obre('reb',{s,p:b?dec(b.p):'',...(f?campsQ(f,servei(s)):{}),de:clau(de),fins:clau(fins),d:b?b.d:f&&okd(f.d)?f.d:avui(),...(b?{bk:b.id}:{})})}
// Lloguer o hipoteca nou: si ja hi ha pagaments del banc, en treu el primer dia, l'import i els canvis.
function nouHab(b){const L=b?banc().filter(x=>x.hab&&x.st==='nou'&&norm(x.b.n)===norm(b.n)).map(x=>x.b).sort((a,c)=>a.d<c.d?-1:1):[],hp=[];L.forEach(x=>{if(!hp.length||!igual(hp[hp.length-1].p,x.p)){const k=cobraments({d:L[0].d,per:1},clau(num(x.d)-14),x.d).pop();hp.push({d:k&&hp.length?k:x.d,p:x.p})}});
  obre('sub',{n:'Lloguer',p:hp.length?dec(hp[hp.length-1].p):'',tp:'hab',nh:1,per:1,d:hp.length?hp[0].d:avui(),cv:'si',cd:avui(),k:TOTC.hab[1],mot:b?b.n.replace(/,/g,' ').trim():'',...(hp.length?{hp}:{})})}
const nouSub=()=>obre('sub',{n:'',p:'',tp:'sub',per:1,d:avui(),cv:'si',cd:avui(),k:PK[S().subs.length%8]});

ov.addEventListener('click',ev=>{
  if(ev.target===ov||ev.target.closest('[data-tanca]'))return tanca();
  const b=ev.target.closest('button');if(!b||!full)return;const d=b.dataset,o=full.o;
  if(d.part){const v=nomPt(o.pt),i=o.pt.indexOf(d.part);if(i<0&&o.pt.length>=4)return toast('Fins a 4 serveis per factura');i<0?o.pt.push(d.part):o.pt.splice(i,1);if(!o.n||o.n===v)o.n=nomPt(o.pt);
    pinta();const x=sheet.querySelector(`[data-part="${d.part}"]`);if(x)x.focus({preventScroll:true})}
  else if('obreic'in d){o.obert=!o.obert;pinta();sheet.querySelector('[data-obreic]').focus({preventScroll:true})}
  else if(d.tic||d.tk){if(d.tic)o.ic=d.tic;else o.k=d.tk;pinta();sheet.querySelector(d.tic?`[data-tic="${d.tic}"]`:`[data-tk="${d.tk}"]`).focus({preventScroll:true})}
  else if(d.hn){o.n=d.hn;pinta();sheet.querySelector(`[data-hn="${d.hn}"]`).focus({preventScroll:true})}
  else if('dhab'in d)nouHab(S().banc.find(x=>x.id===o.id));
  else if('hpreu'in d){const x=banc().find(y=>y.b.id===o.id),h=x.ref,ab=x.st==='abans',dd=ab?x.b.d:x.k<x.b.d?x.k:x.b.d,hp=[...h.hp.filter(y=>y.d!==dd),{d:dd,p:x.p}].sort((a,b)=>a.d<b.d?-1:1).filter((y,i,L)=>!i||!igual(y.p,L[i-1].p)),u=desa('subs',{...h,hp,d:dd<h.d?dd:h.d});tanca();toast(ab?'Afegit des d\'aquest dia':'Import nou desat',u)}
  else if(d.tria){o.s=d.tria;pinta()}
  else if('apunta'in d)nouReb(o.s,S().banc.find(x=>x.id===o.id));
  else if('altre'in d){put('banc',{...S().banc.find(x=>x.id===o.id),dif:true});render();pinta()}
  else if('mateix'in d){const x=banc().find(y=>y.b.id===o.id),u1=desa('rebuts',{...x.ref,p:x.p,d:x.b.d}),u2=desa('banc',{...x.b,l:x.ref.id});tanca();toast('Import corregit',()=>{u1();u2()})}
  else if('ignora'in d){const u=desa('banc',{...S().banc.find(x=>x.id===o.id),no:true});tanca();toast('Pagament descartat',u)}
  else if(d.dur){const n=+d.dur; // si ja hi ha rebuts, l'inici és conegut; si no, ho és el final
    if(!o.id&&!rebutsDe(o.s).length&&okd(o.fins))o.de=clau(num(sumaM(o.fins,-n))+1);else if(okd(o.de))o.fins=fiDur(o.de,n);
    pinta();const x=sheet.querySelector(`[data-dur="${n}"]`);if(x)x.focus({preventScroll:true})}
  else if(d.set){const k=d.set,v=d.val;
    if(k==='ll'){const c=S().conf.find(x=>x.id==='app')||{};put('conf',{...c,id:'app',ll:+v});render()}
    else if(k==='asp'){ls('aspecte',v);aspecte()}else o[k]=v;
    pinta();const x=sheet.querySelector(`[data-set="${k}"][data-val="${v}"]`);if(x)x.focus({preventScroll:true})}
  else if(d.sw){setTema(d.sw,d.c);pinta()}
  else if(b.id==='fsurt')twice(b,"Tens l'enllaç guardat? Toca per treure-les",()=>{ls('casa-despeses',null);const fi=()=>location.replace(location.pathname);
    Promise.resolve(indexedDB.databases?.()).then(L=>Promise.all((L||[]).filter(x=>/despeses-casa/.test(x.name)).map(x=>new Promise(k=>{const q=indexedDB.deleteDatabase(x.name);q.onsuccess=q.onerror=q.onblocked=k})))).then(fi,fi)})
  else if(b.id==='fdel')twice(b,'Segur? Torna a tocar',()=>FULLS[full.t].del(o));
  else if(b.id==='fbaixa'){const v=S().subs.find(x=>x.id===o.id);let u;
    if(activa(v)){u=desa('subs',{...v,fi:avui()});tanca();toast('Marcada de baixa',u)}
    else{const{fi,...r}=v;u=desa('subs',{...r,id:uid(),d:avui(),hp:[{d:avui(),p:preuA(v,avui())}],t:Date.now()});tanca();toast('Activada des d\'avui',u)}}
  else acc(b);
});
sheet.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.o){full.o[t.dataset.o]=t.value;viu();
  if(full.t==='reb')sheet.querySelectorAll('[data-dur]').forEach(b=>b.classList.toggle('on',durada(full.o)===+b.dataset.dur));
  if(full.t==='sub'&&t.dataset.o==='n'&&!ICS[full.o.ic]){$('#icv').innerHTML=icoSub(full.o);$('#icn').textContent=ICS[icSub(full.o)][0]}
  if(full.t==='sub'&&t.dataset.o==='p'){const v=S().subs.find(x=>x.id===full.o.id),p=nombre(t.value);$('#canvi').hidden=!(v&&p>0&&cent(p)!==preuA(v,avui()))}}});
sheet.addEventListener('change',ev=>{if('tkc'in ev.target.dataset&&okc(ev.target.value)){full.o.k=ev.target.value;pinta();return}
  if(ev.target.dataset.cu){setTema(ev.target.dataset.cu,ev.target.value);pinta()}});
sheet.addEventListener('submit',ev=>{ev.preventDefault();FULLS[full.t].desa(full.o)});
document.addEventListener('keydown',ev=>{if(ov.hidden)return;if(ev.key==='Escape')return tanca();
  if(ev.key==='Tab'){const f=[...sheet.querySelectorAll('button,input,select')].filter(x=>x.offsetParent),a=f[0],z=f[f.length-1];if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}}});

/* ---------- clics ---------- */
function acc(b){const d=b.dataset;
  if(d.v){view=d.v;if(d.v==='des')catF='';render();scrollTo(0,0)}
  else if(d.mes){if(d.mes<=mesAra()){mes=d.mes;render()}}
  else if(d.cat){if(TOTC[d.cat]){view='des';catF=d.cat;render();scrollTo(0,0)}}
  else if('fr'in d){const k=d.fr;if(!k)filR.clear();else if(k==='no'){const h=filR.has('no');filR.clear();if(!h)filR.add('no')}else{filR.delete('no');filR.has(k)?filR.delete(k):filR.add(k)}render();const x=$(`#v-res [data-fr="${k}"]`);if(x)x.focus({preventScroll:true})}
  else if('nouhab'in d)nouHab();else if(d.ahab){editSub(d.ahab);full.o.tp='hab';pinta()}
  else if('f'in d){catF=d.f;render()}
  else if(d.desp)editDesp(d.desp);else if(d.ereb)editReb(d.ereb);else if(d.subs)editSub(d.subs);
  else if(d.serv)obre('hist',{s:d.serv});else if(d.nour)nouReb(d.nour);else if('nous'in d)obre('serv',{n:'',pt:[]});else if(d.eserv){const x=servei(d.eserv);obre('serv',{id:x.id,n:x.n,pt:[...x.pt],u:x.u||'',mot:x.mot||''})}
  else if(d.banc){const x=banc().find(y=>y.b.id===d.banc);obre('banc',{id:d.banc,s:x&&x.cs.length===1?x.cs[0].id:''})}
  else if(d.fact){const f=S().factures.find(x=>x.id===d.fact);if(f)nouReb(f.s,null,f)}else if('veuf'in d){veuF=true;render()}else if('nousub'in d)nouSub();
  else if('restaura'in d)triaCopia();else if('baixa'in d)baixaCopia();else if('enllac'in d)obre('link');else if('copial'in d)copia(enllac(),"Enllaç copiat: guarda'l en un lloc segur");
  else if('bustia'in d){if(!db||readOnly)return toast('Cal connexió amb el núvol');const c=confB();if(c)copia(db.xifra.codiBustia(c),'Codi copiat');
    else db.xifra.novaBustia().then(n=>{const e=demo;demo=false;put('conf',{id:'bustia',...n});demo=e;obreBustia();return copia(db.xifra.codiBustia(n),'Codi copiat')})}
  else if('exemple'in d){obreDemo();if(!ov.hidden)tanca();view='res';render();scrollTo(0,0)}
}
document.querySelector('main').addEventListener('click',ev=>{const b=ev.target.closest('button'),t=ev.target.closest('[data-tog]');
  if(t&&(!b||b.classList.contains('cap'))){const id=t.dataset.tog,o=!obertR.has(id);o?obertR.add(id):obertR.delete(id);t.querySelector('.desc').hidden=!o;t.querySelector('.cap').setAttribute('aria-expanded',o);return}
  if(!b)return;
  if(view==='sub'&&b&&b.dataset.subs&&ev.target.closest('.dico'))return editSub(b.dataset.subs,true); // tocar la icona obre directament el canvi d'icona
  acc(b)});
$('nav').addEventListener('click',ev=>{const b=ev.target.closest('button');if(b)acc(b)});
$('#optb').onclick=()=>obre('opts');
$('#demox').onclick=()=>{demo=false;D=null;ls('despeses-exemple','vist');mes=mesAra();catF='';filR.clear();render();scrollTo(0,0)};
$('#ac').innerHTML=cats.map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('#ac').value='altres';$('#ad').value=avui();
let catMa=false,dataMa=false;$('#ac').onchange=()=>catMa=true;$('#ad').onchange=()=>dataMa=true;
$('#an').addEventListener('input',ev=>{if(catMa)return;const q=norm(ev.target.value),p=S().despeses.filter(x=>norm(x.n)===q).pop();
  $('#ac').value=p&&CAT[p.c]?p.c:(PISTES.find(([,r])=>new RegExp('\\b('+r+')'+(q.length<4?'\\b':'')).test(q))||['altres'])[0]});
$('#fadd').onsubmit=ev=>{ev.preventDefault();const n=$('#an').value.trim(),p=nombre($('#ai').value),d=dataMa?$('#ad').value:avui();
  if(!n){$('#an').focus();return toast('Escriu què has pagat')}if(!(p>0)){$('#ai').focus();return toast('Escriu un import, per exemple 12,50')}if(!okd(d)){$('#ad').focus();return toast('Posa la data')}
  const u=desa('despeses',{id:uid(),n,p:cent(p),d,c:$('#ac').value,t:Date.now()});
  $('#an').value=$('#ai').value='';$('#ac').value='altres';catMa=dataMa=false;$('#ad').value=avui();if(d<=avui())mes=d.slice(0,7);catF='';render();toast(`Afegit: ${n}, ${eur(p)}`,u);$('#an').focus()};

/* ---------- colors i aspecte ---------- */
const DEF={p:'#1f5b3a',a:'#e2492f'},PRES={p:['#1f5b3a','#0f7c7c','#2f6fd6','#6b3fa0','#b0303f','#d0631d','#c4517d','#3a3f47'],a:['#e2492f','#f2b632','#2f6fd6','#1f8a4c','#d1457f','#8a4fd1','#14201a']};
let tema=js('tema-propi')||{},prefRef=null,pT=0;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const lum=c=>{const[r,g,b]=rgb(c).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const mix=(c,d,t)=>'#'+rgb(c).map((v,i)=>Math.round(v+(rgb(d)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const cur=k=>okc(tema[k])?tema[k].toLowerCase():DEF[k];
function applyTema(){const r=document.documentElement.style,p=cur('p'),a=cur('a');
  r.setProperty('--g',p);r.setProperty('--gi',lum(p)>.42?'#14201a':'#ffffff');
  r.setProperty('--g2',`light-dark(${lum(p)>.3?mix(p,'#000000',.45):p},${lum(p)<.3?mix(p,'#ffffff',.55):p})`);
  r.setProperty('--t',a);r.setProperty('--ti',lum(a)>.42?'#14201a':'#ffffff')}
function setTema(k,c){if(!okc(c))return;tema={...tema,[k]:c.toLowerCase()};ls('tema-propi',JSON.stringify(tema));applyTema();if(prefRef){clearTimeout(pT);pT=setTimeout(()=>prefRef.set({tema}).catch(()=>{}),500)}}
const sw=k=>`<div class="sw">${PRES[k].map((c,i)=>`<button type="button" data-sw="${k}" data-c="${c}" class="${cur(k)===c?'on':''}" style="background:${c}" aria-label="Color ${i+1}" aria-pressed="${cur(k)===c}"></button>`).join('')}<span class="cu"><input type="color" data-cu="${k}" value="${cur(k)}" aria-label="Un altre color"></span></div>`;
const temaIni=document.documentElement.dataset.theme;
function aspecte(){const a=ls('aspecte'),r=document.documentElement;if(a==='light'||a==='dark')r.dataset.theme=a;else if(temaIni)r.dataset.theme=temaIni;else delete r.dataset.theme}

/* ---------- exemple: viu només a la memòria ---------- */
function obreDemo(){
  const A=avuiN(),o=buit();let sd=7;const rn=(a,b)=>{sd=(sd*16807)%2147483647;return a+(b-a)*(sd/2147483647)};
  const reb=(s,fi,n,q,p)=>o.rebuts.push({id:'x'+s+fi,s,de:clau(A-fi-n+1),fins:clau(A-fi),d:clau(A-fi+2),q,p:cent(p)});
  for(let i=13;i>=0;i--){const m=new Date((A-4-30*i)*DIA).getUTCMonth(),fred=[1.25,1.2,1,.9,.8,.95,1.2,1.15,.9,.85,1,1.15][m],q=Math.round(210*fred+rn(-8,8));reb('llum',4+30*i,30,q,14+q*(i<2?.245:.185))}
  for(let i=7;i>=0;i--){const m=new Date((A-30-61*i)*DIA).getUTCMonth(),f=[2.6,2.3,1.5,.9,.45,.3,.25,.25,.3,.6,1.6,2.4][m],q=Math.round((i===0?330:390)*f+30);reb('gas',9+61*i,61,q,17+q*.078)}
  for(let i=4;i>=0;i--){const q=[41,24,25,23,24][i];reb('aigua',14+91*i,91,i===0?41:q===41?25:q,22+(i===0?41:q===41?25:q)*1.55)}
  for(let i=13;i>=0;i--)reb('internet',6+30*i,30,0,i<3?49.9:45);
  const dl=['Mercadona','Bonpreu','Fruiteria','Supermercat'],rs=['Sopar fora','Cafè','Dinar fora'];
  for(let d=420;d>=0;d--){const k=clau(A-d),add=(n,c,p)=>o.despeses.push({id:'x'+n+d,n,c,p:cent(p),d:k});
    if(d%6===1)add(dl[d%4],'super',rn(48,82));if(d%9===2)add(rs[d%3],'rest',d<24?rn(48,74):rn(14,38));
    if(d%15===4)add('Benzina','trans',rn(42,58));if(d%41===7)add('Farmàcia','salut',rn(8,24));if(d%47===11)add('Roba','roba',rn(30,75));if(d%35===9)add('Cinema','oci',rn(16,28));if(d%62===20)add('Ferreteria','casa',rn(12,44))}
  const sb=(id,n,tp,per,di,hp,k)=>o.subs.push({id:'x'+id,n,tp,per,d:clau(A-di),k,hp:hp.map(([x,p])=>({d:clau(A-x),p}))});
  sb(1,'Sèries i pel·lícules','sub',1,400,[[400,12.99],[10,14.99]],'#e2492f');sb(2,'Música familiar','sub',1,390,[[390,17.99]],'#1f8a4c');sb(3,'Gimnàs','sub',1,380,[[380,34.9]],'#8a4fd1');sb(4,'Emmagatzematge al núvol','sub',12,353,[[353,99.99]],'#2f6fd6');sb(5,'Assegurança de la llar','fix',12,200,[[200,214.5]],'#4d6b8a');sb(6,'Lloguer','hab',1,410,[[410,820],[40,845]],'#b0552f');
  o.serveis.push({id:'internet',n:'Internet i mòbil',pt:['net','mobil']},{id:'llum',mot:'endesa'},{id:'gas',mot:'endesa'},{id:'aigua',mot:'aigües'});
  const ul=o.rebuts.filter(r=>r.s==='llum').pop(),ua=o.rebuts.filter(r=>r.s==='aigua').pop();
  o.banc.push({id:'b1',n:'Endesa Energía',d:ul.d,p:ul.p},{id:'b2',n:'Aigües de Barcelona',d:ua.d,p:cent(ua.p+1.4)},{id:'b3',n:'Endesa Energía',d:clau(A-1),p:41.2});
  D=o;demo=true;llest=true;mes=mesAra();catF='';
}
const potDemo=()=>{llest=true;if(!demo&&buida(R)&&!ls('despeses-exemple')&&ov.hidden&&!$('#an').value)obreDemo();if(ov.hidden)render()};

/* ---------- engegada ---------- */
function engega(st){
  aspecte();applyTema();
  if(st&&st.view&&TT[st.view]){view=st.view;if(/^\d{4}-\d\d$/.test(st.mes||''))mes=st.mes;catF=TOTC[st.catF]?st.catF:'';if(st.demo){obreDemo();mes=st.mes||mes}}
  render();
  if(st&&st.add){$('#an').value=st.add[0]||'';$('#ai').value=st.add[1]||'';if(CAT[st.add[2]])$('#ac').value=st.add[2];if(st.add[3]){$('#ad').value=st.add[3];dataMa=true}catMa=!!st.add[4]}
  if(st&&st.full&&FULLS[st.full.t])obre(st.full.t,st.full.o);
  nuvol();
}
async function nuvol(){
  let rT=0;const fora=()=>{llest=true;if(ov.hidden)render()};
  window.__dbError=x=>{if(x.code==='invalid_argument'){readOnly=true;sync('La base de dades no deixa desar. Els canvis no es guarden.')}else if(x.code!=='unavailable')sync("No s'ha pogut desar al núvol. Torna-ho a provar d'aquí a una estona.")};
  window.__sense=()=>{sync('No es poden llegir les dades del núvol.');fora()};
  window.__illegibles=n=>{if(n)sync(`Hi ha ${pl(n,'dada','dades')} que no es pot llegir amb aquesta clau.`)};
  const timer=setTimeout(()=>sync("Sense connexió: es desarà quan torni."),10000);
  db=await window.__dbReady;
  if(!db){clearTimeout(timer);readOnly=true;sync("No s'ha pogut connectar. Els canvis no es guarden.");fora();return}
  const vist=new Set();flushQ();
  for(const k of COLS)db.collection(k).onSnapshot(s=>{
    let a=s.docs.map(d=>({...d.data(),id:d.id}));
    for(const[p,d]of Q){if(!p.startsWith(k+'/'))continue;const id=p.slice(k.length+1);a=a.filter(x=>x.id!==id);if(d)a.push({...d,id})}
    const c=s.metadata.fromCache;a.sort((x,y)=>(x.t||0)-(y.t||0));R[k]=a;
    if(!c){vist.add(k);if(vist.size===COLS.length){clearTimeout(timer);if(!readOnly&&/^Sense connexió/.test($('#sync').textContent))sync('')}}
    clearTimeout(rT);rT=setTimeout(()=>{if(vist.size===COLS.length){potDemo();obreBustia()}else if(!buida(R)){llest=true;if(ov.hidden)render()}},60);
  });
}

/* ---------- bústia: factures que arriben soles, xifrades ---------- */
const confB=()=>R.conf.find(x=>x.id==='bustia');let bOberta='';
const net=(k,d)=>{ // no es confia en el que arriba: només es queden camps coneguts i ben formats
  const o={},n=(v,m)=>typeof v==='number'&&isFinite(v)&&v>=0&&v<=m,t=(v,m)=>typeof v==='string'&&v.length<=m;if(!d||typeof d!=='object')return null;
  if(k==='banc'){if(!okd(d.d)||!n(d.p,1e5)||!d.p||!t(d.n,140))return null;const es=(Array.isArray(d.es)?d.es:[]).filter(x=>t(x,40)).slice(0,4);return{d:d.d,p:cent(d.p),n:d.n,...(es.length?{es}:{}),t:Date.now()}}
  if(!t(d.s,40)||!okd(d.de)||!okd(d.fins)||d.fins<d.de||num(d.fins)-num(d.de)>800)return null;
  Object.assign(o,{s:d.s,de:d.de,fins:d.fins,d:okd(d.d)?d.d:d.fins,t:Date.now()});if(n(d.q,1e6))o.q=d.q;if(t(d.ref,40))o.ref=d.ref;if(t(d.nt,120))o.nt=d.nt;
  if(k==='rebuts'){if(!n(d.p,1e5)||!d.p)return null;o.p=cent(d.p)}return o};
function obreBustia(){const c=confB();if(!c||!c.adr||bOberta===c.adr)return;bOberta=c.adr;let cua=Promise.resolve();
  db.bustia(c.adr,L=>{cua=cua.then(async()=>{let nous=0;const era=demo;
    for(const m of L){let x=null;try{x=await db.xifra.deBustia(c.jwk,m.id,m)}catch(_){m.treu();continue}
      if(x&&x.k==='lectura'){const r=Date.parse(x.d&&x.d.r),f=Date.parse(x.d&&x.d.fins),v=R.conf.find(y=>y.id==='banc');if(r&&f&&r<=Date.now()+DIA&&(!v||Date.parse(v.r)<r)){demo=false;put('conf',{id:'banc',r:new Date(r).toISOString(),fins:new Date(f).toISOString()})}m.treu();continue}
      if(x&&x.k==='hab0'){const d=x.d&&x.d.d,p=x.d&&x.d.p,h=R.subs.find(y=>y.tp==='hab'&&okd(y.d));if(okd(d)&&d>'2015'&&d<=avui()&&typeof p==='number'&&p>0&&p<1e5){const c={d,p:cent(p)},w=h&&omple(h,c),v=R.conf.find(y=>y.id==='hab0');if(h?w!==h:!(v&&v.d===c.d&&v.p===c.p)){demo=false;if(h)put('subs',w);else put('conf',{id:'hab0',...c});nous++}}m.treu();continue}
      const k=x&&['factures','rebuts','banc'].includes(x.k)?x.k:null,d=k&&/^[\w-]{1,80}$/.test(x.id||'')?net(k,x.d):null;
      const ja=d&&(R[k].some(y=>y.id===x.id)||(k!=='banc'&&[...R.rebuts,...R.factures].some(y=>y.s===d.s&&okd(y.fins)&&prop(y.fins,d.fins)<=5)));
      if(d&&!ja){demo=false;put(k,{id:x.id,...d});nous++}m.treu()}
    if(nous){render();toast(nous===1?'Ha arribat 1 dada nova':`Han arribat ${nous} dades noves`)}else demo=era})})}

/* ---------- còpia de seguretat ---------- */
function baixaCopia(){const dades=Object.fromEntries(COLS.map(k=>[k,k==='conf'?R[k].filter(x=>x.id!=='bustia'):R[k]]));
  const u=URL.createObjectURL(new Blob([JSON.stringify({app:'despeses-casa',v:1,dia:avui(),dades},null,1)],{type:'application/json'})),a=document.createElement('a');
  a.href=u;a.download=`despeses-casa-${avui()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Còpia baixada')}
async function restaura(f){let j;try{j=JSON.parse(await f.text())}catch(_){return toast('Aquest fitxer no és una còpia vàlida')}
  if(!j||j.app!=='despeses-casa'||!j.dades)return toast('Aquest fitxer no és una còpia vàlida');
  if(!db||readOnly)return toast('Cal connexió amb el núvol');
  demo=false;D=null;ls('despeses-exemple','vist');let n=0,ja=0;
  for(const k of COLS)for(const x of Array.isArray(j.dades[k])?j.dades[k]:[]){if(!x||typeof x.id!=='string'||!x.id||x.id.length>120||(k==='conf'&&x.id==='bustia'))continue;if(R[k].some(y=>y.id===x.id)){ja++;continue}put(k,x);n++}
  llest=true;if(!ov.hidden)tanca();mes=mesAra();render();toast(`${pl(n,'dada afegida','dades afegides')}${ja?`, ${ja} ja hi eren`:''}`)}
const fitxer=document.createElement('input');fitxer.type='file';fitxer.id='copiaIn';fitxer.hidden=true;fitxer.accept='.json,application/json';document.body.appendChild(fitxer);
fitxer.onchange=()=>{const f=fitxer.files[0];if(f)restaura(f).finally(()=>{fitxer.value=''})};
const triaCopia=()=>fitxer.click();
const enllac=()=>location.origin+location.pathname+'#casa='+(window.__casa||'');
// Alguns navegadors no deixen fer servir el porta-retalls: llavors es prova amb el text seleccionat.
const copiaVella=t=>{const i=document.createElement('textarea');i.value=t;i.style.cssText='position:fixed;top:0;opacity:0';(ov.hidden?document.body:sheet).appendChild(i);i.focus();i.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}i.remove();return ok};
const copia=async(t,m)=>{let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){ok=copiaVella(t)}
  if(!ok&&$('#f-link')){$('#f-link').focus();$('#f-link').select()}toast(ok?m:$('#f-link')?'Prem Ctrl+C per copiar-lo':"No s'ha pogut copiar");return ok};
const qr=t=>{const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;
  return`<svg viewBox="0 0 ${n+8} ${n+8}" role="img" aria-label="Codi QR de l'enllaç de casa" style="display:block;width:min(260px,100%);margin:0 auto;border-radius:14px;background:#fff" shape-rendering="crispEdges"><path d="${d}" fill="#000"/></svg>`};
engega();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
let diaVist=avui();document.addEventListener('visibilitychange',()=>{if(document.hidden||diaVist===avui())return;if(mes===diaVist.slice(0,7))mes=mesAra();diaVist=avui();if(!dataMa)$('#ad').value=avui();if(ov.hidden)render()});
}
