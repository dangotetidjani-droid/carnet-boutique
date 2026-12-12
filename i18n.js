const PK='carnet-prefs-v1';
window.I18N=window.I18N||{};
const LANGNAMES={fr:'Français',en:'English'};
const LOCALES={fr:'fr-FR',en:'en-GB'};
const CURS=[
 {id:'xof',sym:'F',label:'F CFA',dec:0},
 {id:'eur',sym:'€',label:'EUR €',dec:2},
 {id:'usd',sym:'$',label:'USD $',dec:2},
 {id:'gbp',sym:'£',label:'GBP £',dec:2},
 {id:'ngn',sym:'₦',label:'NGN ₦',dec:0},
 {id:'ghs',sym:'GH₵',label:'GHS GH₵',dec:2},
 {id:'kes',sym:'KSh',label:'KES KSh',dec:0},
 {id:'mad',sym:'DH',label:'MAD DH',dec:2},
 {id:'gnf',sym:'FG',label:'GNF FG',dec:0},
 {id:'cdf',sym:'FC',label:'CDF FC',dec:0}];
let PREF={lang:'fr',cur:'xof',cc:'229'};
try{Object.assign(PREF,JSON.parse(localStorage.getItem(PK)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PK,JSON.stringify(PREF))}catch(e){}};
const curObj=()=>CURS.find(c=>c.id===PREF.cur)||CURS[0];
const LOC=()=>LOCALES[PREF.lang]||'fr-FR';
/* t('texte français', {variables}) : rend le texte dans la langue choisie, ou le français s'il n'y a pas de traduction */
function t(fr,v){
  const d=PREF.lang!=='fr'&&window.I18N[PREF.lang];
  const s=d&&d[fr]!==undefined?d[fr]:fr;
  return v?s.replace(/\{(\w+)\}/g,(m,k)=>v[k]!==undefined?v[k]:m):s;
}
let NF;
function setFmt(){NF=new Intl.NumberFormat(LOC(),{maximumFractionDigits:curObj().dec})}
const rnd=n=>{const p=Math.pow(10,curObj().dec);return Math.round((n||0)*p)/p};
const fmt=n=>{const c=curObj(),x=NF.format(rnd(n));return PREF.lang==='en'&&c.id!=='xof'?c.sym+x:x+' '+c.sym};
setFmt();
function applyLang(){
  document.documentElement.lang=PREF.lang;
  const v={cur:curObj().sym,p:new Intl.NumberFormat('fr-FR').format((typeof CONFIG!=='undefined'?CONFIG.prix:3000))};
  document.querySelectorAll('[data-t]').forEach(el=>{if(el.dataset.fr===undefined)el.dataset.fr=el.textContent;el.textContent=t(el.dataset.fr,v)});
  document.querySelectorAll('[data-tp]').forEach(el=>{el.placeholder=t(el.dataset.tp,v)});
  document.querySelectorAll('[data-ta]').forEach(el=>{el.setAttribute('aria-label',t(el.dataset.ta,v))});
}
/* Numéro WhatsApp d'un client : ajoute l'indicatif du pays choisi dans les réglages */
function waNum(raw){
  let n=String(raw||'').replace(/\D/g,'');
  if(!n) return '';
  if(n.startsWith('00')) return n.slice(2);
  const cc=PREF.cc||'229';
  if(n.startsWith(cc)&&n.length>=cc.length+8) return n;
  if(cc!=='229'&&n.startsWith('0')) n=n.slice(1);
  return cc+n;
}
const CC=[['229','BJ'],['221','SN'],['225','CI'],['228','TG'],['226','BF'],['223','ML'],['227','NE'],['224','GN'],['237','CM'],['241','GA'],['242','CG'],['243','CD'],['236','CF'],['235','TD'],['257','BI'],['250','RW'],['261','MG'],['212','MA'],['213','DZ'],['216','TN'],['234','NG'],['233','GH'],['254','KE'],['255','TZ'],['256','UG'],['27','ZA'],['33','FR'],['32','BE'],['41','CH'],['352','LU'],['1','US'],['44','GB'],['351','PT'],['34','ES'],['49','DE']];
function fillFooter(){
  const sl=$('sel-lang'), sc=$('sel-cur'), sk=$('sel-cc');
  sl.innerHTML=Object.keys(LANGNAMES).map(k=>`<option value="${k}">${LANGNAMES[k]}</option>`).join(''); sl.value=PREF.lang;
  sc.innerHTML=CURS.map(c=>`<option value="${c.id}">${c.label}</option>`).join(''); sc.value=PREF.cur;
  let dn=null; try{dn=new Intl.DisplayNames([PREF.lang],{type:'region'})}catch(_){}
  sk.innerHTML=CC.map(([cc,iso])=>{let n=iso;try{n=dn?dn.of(iso):iso}catch(_){}return `<option value="${cc}">${esc(n)} (+${cc})</option>`}).join(''); sk.value=PREF.cc;
}
window.__p0=1;
    
