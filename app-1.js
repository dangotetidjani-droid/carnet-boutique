const KEY='carnet-boutique-v1';

/* ===== RÉGLAGES DU PROPRIÉTAIRE : change ici quand tu veux ===== */
const CONFIG={
  tel:'0190334369',   // ton numéro WhatsApp / MoMo (inscriptions + paiements)
  prix:3000,          // prix de l'abonnement pour 30 jours, en F CFA
  lienCarte:'https://pjkakdkc.mychariow.store/prd_53pkcksd',       // lien de paiement par carte (Chariow) pour les clients hors d'Afrique : colle-le entre les guillemets
  video:'',           // tuto : lien d'une vidéo (TikTok, YouTube...) ou nom d'un fichier .mp4 mis sur GitHub, ex. 'tuto.mp4'
  fin:'',             // (facultatif) date fixe de fin du gratuit pour tout le monde, ex. '2027-01-29'
  payant:true,        // true = essai gratuit puis abonnement ; false = gratuit pour tous
  joursGratuits:14    // jours d'essai gratuit pour chaque nouvel utilisateur, dès sa 1re ouverture
};
/* ================================================================ */
const VENDEUR={tel:CONFIG.tel,prix:CONFIG.prix};
const ESSAI_JOURS=CONFIG.joursGratuits;
const FIN=CONFIG.fin?Math.floor(Date.parse(CONFIG.fin+'T00:00:00Z')/864e5):0;
const isPaid=()=>CONFIG.payant||(FIN>0&&dayNum()>FIN);
const SECRET='tgsqpQU-R7moTZD_';
const ALPHA='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const cyrb53=(str,seed=0)=>{let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0;i<str.length;i++){const ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507);h1^=Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507);h2^=Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0);};
const enc=(n,len)=>{let s='';for(let i=0;i<len;i++){s=ALPHA[n%32]+s;n=Math.floor(n/32)}return s};
const dec=s=>[...s].reduce((a,c)=>{const i=ALPHA.indexOf(c);return i<0?NaN:a*32+i},0);
const makeCode=(dev,exp)=>{const s=enc(exp,3)+enc(cyrb53(dev+'|'+exp+'|'+SECRET)%33554432,5);return s.slice(0,4)+'-'+s.slice(4)};
function checkCode(dev,code){const s=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(s.length!==8)return null;const exp=dec(s.slice(0,3));if(!Number.isFinite(exp))return null;return makeCode(dev,exp).replace('-','')===s?exp:null}
const dayNum=(d=new Date(nowT()))=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const dayLabel=n=>new Date(n*864e5).toLocaleDateString(LOC(),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const newDev=()=>Array.from({length:6},()=>ALPHA[Math.floor(Math.random()*32)]).join('');
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=864e5;

function sample(){
  const P=[['Sac de riz 5 kg',3500,4000,12],['Huile 1 L',1100,1300,18],['Lait concentré',350,450,30],['Savon de ménage',200,250,40],['Spaghetti 500 g',300,400,4],['Sucre 1 kg',600,700,0],['Sardines (boîte)',400,500,22]]
    .map(([nom,achat,vente,stock])=>({id:uid(),nom:t(nom),achat,vente,stock}));
  const C=[['Maman Ablavi','0100000001'],['Koffi le tailleur','0100000002'],['Tante Rachida','0100000003'],['Yao','0100000004']]
    .map(([nom,tel])=>({id:uid(),nom:t(nom),tel}));
  let seed=11; const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const sales=[]; const now=new Date();
  for(let d=9;d>=0;d--){
    const n=3+Math.floor(r()*5);
    for(let i=0;i<n;i++){
      const p=P[Math.floor(r()*P.length)], q=1+Math.floor(r()*3);
      const t=new Date(now); t.setDate(t.getDate()-d); t.setHours(7+Math.floor(r()*12),Math.floor(r()*60),0,0);
      if(t>now) t.setTime(now.getTime()-(i+1)*17*60000);
      const credit=r()<0.22 && d>0;
      sales.push({id:uid(),t:t.getTime(),pid:p.id,nom:p.nom,qte:q,prix:p.vente,achat:p.achat,mode:credit?'credit':'cash',cid:credit?C[Math.floor(r()*3)].id:null});
    }
  }
  [[0,3,0],[1,5,1],[2,2,6]].forEach(([ci,d,pi])=>{const p=P[pi];sales.push({id:uid(),t:Date.now()-d*DAY,pid:p.id,nom:p.nom,qte:2,prix:p.vente,achat:p.achat,mode:'credit',cid:C[ci].id})});
  sales.sort((a,b)=>a.t-b.t);
  return {shop:'Ma boutique',exemple:true,products:P,clients:C,sales,payments:[{id:uid(),cid:C[0].id,montant:1000,t:Date.now()-DAY}]};
}
function blank(shop){return {shop:shop||'Ma boutique',exemple:false,products:[],clients:[],sales:[],payments:[]}}

let S;
try{const raw=localStorage.getItem(KEY); S=raw?JSON.parse(raw):null}catch(e){S=null}
if(!S||!Array.isArray(S.products)) S=sample();
if(!S.dev) S.dev=newDev();
if(!S.since) S.since=Date.now();
if(!S.exp) S.exp=0;
if(!S.paySince) S.paySince=Date.now();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
save();
const keepSub=n=>{n.dev=S.dev;n.since=S.since;n.exp=S.exp;n.paySince=S.paySince;n.profil=S.profil;return n};
function subState(){
  if(!isPaid()) return {k:'free'};
  const today=dayNum(), trialEnd=dayNum(new Date(S.paySince))+ESSAI_JOURS-1;
  if(S.exp>=today && S.exp>=trialEnd) return {k:'paid',end:S.exp,left:S.exp-today+1};
  if(trialEnd>=today) return {k:'trial',end:trialEnd,left:trialEnd-today+1};
  return {k:'off',end:Math.max(S.exp,trialEnd),left:0};
}
const active=()=>S.exemple||subState().k!=='off';
function guard(){
  if(active()) return true;
  toast(t('Abonnement terminé : renouvelle pour continuer'));
  go('home'); setTimeout(()=>$('sub-card').scrollIntoView({block:'start'}),50);
  return false;
}
function sellerWa(card){
  let tel=VENDEUR.tel.replace(/\D/g,''); if(!tel) return '';
  if(!tel.startsWith('229')) tel='229'+tel;
  return 'https://wa.me/'+tel+'?text='+encodeURIComponent(card?`Bonjour, j'ai payé mon abonnement Carnet Boutique par carte. Mon nom : ... Mon ID appareil est : CB-${S.dev}`:`Bonjour, je souhaite renouveler mon abonnement Carnet Boutique (${new Intl.NumberFormat('fr-FR').format(VENDEUR.prix)} FCFA / 30 jours). Mon ID appareil est : CB-${S.dev}`);
}
const cardBtns=()=>CONFIG.lienCarte?`<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="${esc(CONFIG.lienCarte)}" target="_blank" rel="noopener">${t('Payer par carte')}</a><a class="btn wa sm" href="${sellerWa(1)}" target="_blank" rel="noopener">${t('J\'ai payé par carte : envoyer mon ID')}</a></div>`:'';
function renderSub(){
  const st=subState();
  renderLock(st);
  $('dev-id').textContent='CB-'+S.dev;
  const prof=S.profil, rs=$('resend');
  rs.hidden=!prof; if(prof) rs.href=insLink(prof);
  const free=st.k==='free';
  ['sub-pay','act-code-l','act-btn','dev-line'].forEach(id=>$(id).hidden=free);
  if(free){$('sub-status').innerHTML='<span class="pill ok">'+t('Gratuit')+'</span><span>'+(FIN>0&&!CONFIG.payant?t('Gratuit jusqu\'au {d}',{d:esc(dayLabel(FIN))}):t('Pendant le lancement, l\'appli est gratuite pour tout le monde.'))+'</span>';$('sub-banner').hidden=true;$('act-err').hidden=true;return}
  $('sub-status').innerHTML=st.k==='paid'?`<span class="pill ok">${t('Abonné')}</span><span>${t('jusqu\'au {d}',{d:esc(dayLabel(st.end))})}</span>`
    :st.k==='trial'?`<span class="pill low">${t('Essai gratuit')}</span><span>${t(st.left>1?'{n} jours restants':'{n} jour restant',{n:st.left})}</span>`
    :`<span class="pill out">${t('Terminé')}</span><span>${t('depuis le {d}',{d:esc(dayLabel(st.end+1))})}</span>`;
  const wa=sellerWa();
  $('sub-pay').innerHTML=t('Abonnement : {p} F CFA par mois.',{p:'<b class="num">'+NF.format(VENDEUR.prix)+'</b>'})+' '+
    (VENDEUR.tel?t('Envoie le montant par Mobile Money au {tel}, puis envoie ton numéro d\'appareil sur WhatsApp. Tu reçois un code à taper ci-dessous.',{tel:'<b class="num">'+esc(VENDEUR.tel)+'</b>'})+(wa?` <div style="margin-top:8px"><a class="btn wa sm" href="${wa}" target="_blank" rel="noopener">${t('Demander mon code sur WhatsApp')}</a></div>`:'')+cardBtns()
      :t('Contacte la personne qui t\'a installé l\'appli et donne-lui ton numéro d\'appareil pour recevoir ton code.'));
  const b=$('sub-banner');
  if(S.exemple||(st.k!=='off'&&st.left>3)){b.hidden=true;return}
  b.hidden=false; b.className='sub-banner'+(st.k==='off'?' off':'');
  const dn=t(st.left>1?'{n} jours':'{n} jour',{n:st.left});
  b.innerHTML=st.k==='off'?`<div><b>${t('Ton abonnement est terminé.')}</b> ${t('Tu peux voir ton carnet, mais plus enregistrer de ventes. Renouvelle pour continuer.')}</div><div><button class="btn sm" type="button" data-goto-sub="1">${t('Renouveler')}</button></div>`
    :`<div><b>${t(st.k==='trial'?'Ton essai gratuit se termine dans {d}.':'Ton abonnement se termine dans {d}.',{d:dn})}</b> ${t('Pense à renouveler pour ne pas être bloqué.')}</div><div><button class="btn sm" type="button" data-goto-sub="1">${t('Voir l\'abonnement')}</button></div>`;
}

const prod=id=>S.products.find(p=>p.id===id);
const client=id=>S.clients.find(c=>c.id===id);
function debt(cid){
  let d=0; for(const s of S.sales) if(s.mode==='credit'&&s.cid===cid) d+=s.qte*s.prix;
  for(const p of S.payments) if(p.cid===cid) d-=p.montant;
  return Math.max(0,d);
}
const profitOf=s=>s.qte*(s.prix-s.achat);
const startOfDay=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const timeStr=x=>new Date(x).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'});
const dayStr=x=>new Date(x).toLocaleDateString(LOC(),{day:'numeric',month:'short'});

const shopName=()=>!S.shop||S.shop==='Ma boutique'?t('Ma boutique'):S.shop;
let toastTimer;
function toast(msg){const el=$('toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2200)}

/* Two-step confirm buttons */
function armed(btn,label){label=label&&t(label);
  if(btn.dataset.armed==='1'){btn.dataset.armed='';return true}
  btn.dataset.armed='1'; btn.dataset.orig=btn.dataset.orig||btn.textContent; btn.textContent=label||t('Touchez encore pour confirmer');
  setTimeout(()=>{if(btn.isConnected&&btn.dataset.armed==='1'){btn.dataset.armed='';btn.textContent=btn.dataset.orig}},3500);
  return false;
}

/* ---------- Render ---------- */
function renderHome(){
  $('brand').textContent=shopName();
  if(document.activeElement!==$('shop-name')) $('shop-name').value=shopName();
  $('demo').hidden=!S.exemple||!$('ins-form').hidden;
  if(!S.exemple) $('ins-form').hidden=true;
  const now=Date.now(), today=startOfDay(now), week=startOfDay(now-6*DAY);
  const m=new Date(); const month=new Date(m.getFullYear(),m.getMonth(),1).getTime();
  let tp=0,ts=0,wp=0,mp=0;
  for(const s of S.sales){const p=profitOf(s);
    if(s.t>=today){tp+=p;ts+=s.qte*s.prix}
    if(s.t>=week) wp+=p;
    if(s.t>=month) mp+=p;}
  $('k-today-profit').textContent=fmt(tp);
  $('k-today-sales').textContent=t('Ventes encaissées et à crédit : {v}',{v:fmt(ts)});
  $('k-week').textContent=fmt(wp); $('k-month').textContent=fmt(mp);
  $('k-debt').textContent=fmt(S.clients.reduce((a,c)=>a+debt(c.id),0));
  $('k-stock').textContent=fmt(S.products.reduce((a,p)=>a+Math.max(0,p.stock)*p.achat,0));

  // chart
  const days=[];for(let i=6;i>=0;i--){const st=startOfDay(now-i*DAY);days.push({st,v:0})}
  for(const s of S.sales){const d=days.find(x=>s.t>=x.st&&s.t<x.st+DAY);if(d)d.v+=profitOf(s)}
  const max=Math.max(1,...days.map(d=>d.v));
  $('chart').innerHTML=days.map((d,i)=>`<div class="bar${i===6?' today':''}" title="${esc(dayStr(d.st))} : ${esc(fmt(d.v))}"><span class="num" style="bottom:${(Math.max(0,d.v)/max*100).toFixed(1)}%">${d.v>=1000?NF.format(Math.round(d.v/100)/10)+'k':NF.format(Math.round(d.v))}</span><i style="height:${(Math.max(0,d.v)/max*100).toFixed(1)}%"></i></div>`).join('');
  $('chart-x').innerHTML=days.map((d,i)=>`<div>${i===6?t('Auj.'):esc(new Date(d.st).toLocaleDateString(LOC(),{weekday:'short'}).replace('.',''))}</div>`).join('');

  const low=S.products.filter(p=>p.stock<=5).sort((a,b)=>a.stock-b.stock);
  $('alerts-card').hidden=!low.length;
  $('alerts').innerHTML=low.map(p=>`<div class="row"><div class="main"><div class="t">${esc(p.nom)}</div></div><div class="end">${stockPill(p.stock)}</div></div>`).join('');

  const rec=S.sales.slice(-6).reverse();
  $('recent').innerHTML=rec.length?rec.map(saleRow).join(''):'<div class="empty">'+t('Aucune vente pour l\'instant. Touche « Vendre » en bas pour enregistrer la première.')+'</div>';
}
function stockPill(n){return n<=0?'<span class="pill out">'+t('Rupture')+'</span>':n<=5?`<span class="pill low">${t('Plus que {n}',{n})}</span>`:`<span class="pill ok">${t('{n} en stock',{n})}</span>`}
function saleRow(s,withDel){
  const c=s.cid?client(s.cid):null;
  const when=startOfDay(s.t)===startOfDay(Date.now())?timeStr(s.t):dayStr(s.t)+' · '+timeStr(s.t);
  return `<div class="row"><div class="main"><div class="t">${esc(s.nom)} × ${s.qte}</div><div class="s">${esc(when)}${c?' · '+esc(c.nom):''}</div></div>
    <div class="end"><span class="num" style="font-weight:700">${fmt(s.qte*s.prix)}</span><span class="pill ${s.mode}">${s.mode==='credit'?t('Crédit'):t('Cash')}</span>${withDel?`<button class="btn danger sm" data-del-sale="${s.id}">${t('Annuler')}</button>`:''}</div></div>`;
}
window.__p1=1;
  
