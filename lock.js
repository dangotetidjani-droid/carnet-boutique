/* Horloge protégée : si on recule la date du téléphone, l'appli garde la date la plus avancée déjà vue */
const CK='carnet-clock';
let maxT=0; try{maxT=+localStorage.getItem(CK)||0}catch(e){}
function nowT(){const n=Date.now(); if(n>maxT){maxT=n;try{localStorage.setItem(CK,String(n))}catch(e){}} return maxT}
nowT();
/* Écran de verrouillage : les données ne sont jamais effacées, seul l'accès aux ventes est bloqué */
function renderLock(st){
  const on=st.k==='off'&&!S.exemple, el=$('lock');
  el.hidden=!on; document.body.style.overflow=on?'hidden':'';
  if(!on) return;
  $('lock-id').textContent='CB-'+S.dev;
  const cb=$('lock-cardbox'); cb.hidden=!CONFIG.lienCarte;
  if(CONFIG.lienCarte){$('lock-card').href=CONFIG.lienCarte;$('lock-paid').href=sellerWa(1)}
  const w=sellerWa(); $('lock-wa').href=w||'#'; $('lock-wa').hidden=!w;
}
function activate(lock){
  const inp=$(lock?'lock-code':'act-code'), err=$(lock?'lock-err':'act-err'); err.hidden=true;
  const exp=checkCode(S.dev,inp.value);
  if(exp===null){err.textContent=t('Ce code ne marche pas. Vérifie les lettres, et que le code a été fait pour le numéro d\'appareil {dev}.',{dev:'CB-'+S.dev});err.hidden=false;return}
  if(exp<dayNum()){err.textContent=t('Ce code est déjà périmé (il finissait le {d}). Demande un nouveau code.',{d:dayLabel(exp)});err.hidden=false;return}
  S.exp=Math.max(S.exp,exp);save();inp.value='';render();toast(t('Abonnement actif jusqu\'au {d}',{d:dayLabel(S.exp)}));
}
setInterval(()=>{nowT();try{renderSub()}catch(e){}},60000);
window.__pl=1;
