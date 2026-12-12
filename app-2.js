function renderSell(){
  const sel=$('v-prod'), cur=sel.value;
  sel.innerHTML=S.products.length?S.products.map(p=>`<option value="${p.id}">${esc(p.nom)} · ${fmt(p.vente)} (${t('{n} en stock',{n:p.stock})})</option>`).join(''):'<option value="">'+t('Ajoute d\'abord un produit dans Stock')+'</option>';
  if(cur&&prod(cur)) sel.value=cur; else syncPrice();
  const cs=$('v-client'), cc=cs.value;
  cs.innerHTML=S.clients.map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')+'<option value="__new">'+t('+ Nouveau client')+'</option>';
  if(cc&&(cc==='__new'||client(cc))) cs.value=cc;
  $('new-client').hidden=cs.value!=='__new';
  const today=startOfDay(Date.now());
  const ts=S.sales.filter(s=>s.t>=today).reverse();
  $('today-sales').innerHTML=ts.length?ts.map(s=>saleRow(s,true)).join(''):'<div class="empty">'+t('Pas encore de vente aujourd\'hui.')+'</div>';
  updTotal();
}
function syncPrice(){const p=prod($('v-prod').value);$('v-prix').value=p?p.vente:'';updTotal()}
function updTotal(){const q=+$('v-qte').value||0,pr=+$('v-prix').value||0;$('v-total').textContent=fmt(q*pr)}

function renderStock(){
  $('products').innerHTML=S.products.length?S.products.map(p=>`<div class="row" style="flex-wrap:wrap"><div class="main" style="flex:1 1 180px"><div class="t">${esc(p.nom)}</div>
    <div class="s num">${t('Achat')} ${fmt(p.achat)} · ${t('Vente')} ${fmt(p.vente)} · ${t('Marge')} ${fmt(p.vente-p.achat)}</div><div>${stockPill(p.stock)}</div></div>
    <div class="end"><div class="inline"><input type="number" inputmode="numeric" min="1" placeholder="${t('Qté')}" id="add-${p.id}" aria-label="${esc(t('Quantité à ajouter pour {nom}',{nom:p.nom}))}"><button class="btn sm" data-restock="${p.id}">${t('+ Ajouter')}</button></div>
    <button class="btn danger sm" data-del-prod="${p.id}">${t('Supprimer')}</button></div></div>`).join('')
    :'<div class="empty">'+t('Aucun produit. Ajoute ton premier produit avec le formulaire ci-dessous.')+'</div>';
}

function waLink(c,amt){
  const tel=waNum(c.tel);
  if(!tel) return '';
  const msg=t('Bonjour {nom}, c\'est {shop}. Petit rappel : il reste {m} à régler. Merci et bonne journée !',{nom:c.nom,shop:S.shop&&S.shop!=='Ma boutique'?S.shop:t('la boutique'),m:fmt(amt)});
  return 'https://wa.me/'+tel+'?text='+encodeURIComponent(msg);
}
function renderCredits(){
  const list=S.clients.map(c=>({c,d:debt(c.id)}));
  const owing=list.filter(x=>x.d>0).sort((a,b)=>b.d-a.d), clean=list.filter(x=>x.d<=0);
  $('c-total').textContent=fmt(owing.reduce((a,x)=>a+x.d,0));
  $('c-count').textContent=owing.length?t(owing.length>1?'{n} clients te doivent de l\'argent':'{n} client te doit de l\'argent',{n:owing.length}):t('Personne ne te doit rien.');
  $('debts').innerHTML=owing.map(({c,d})=>{
    const last=S.sales.filter(s=>s.cid===c.id&&s.mode==='credit').pop();
    const days=last?Math.floor((Date.now()-last.t)/DAY):0;
    const wa=waLink(c,d);
    return `<div class="debt-card"><div class="debt-top"><div class="main" style="min-width:0"><div class="t" style="font-weight:700">${esc(c.nom)}</div>
      <div class="s muted small">${c.tel?esc(c.tel)+' · ':''}${days===0?t('dernier crédit aujourd\'hui'):t('dernier crédit il y a {n} j',{n:days})}</div></div><div class="debt-amt num">${fmt(d)}</div></div>
      <div class="actions">${wa?`<a class="btn wa sm" href="${wa}" target="_blank" rel="noopener">${t('Rappel WhatsApp')}</a>`:'<span class="small muted">'+t('Pas de numéro WhatsApp')+'</span>'}
      <div class="inline"><input type="number" inputmode="numeric" min="1" value="${Math.round(d)}" id="pay-${c.id}" aria-label="${esc(t('Montant reçu de {nom}',{nom:c.nom}))}"><button class="btn sm" data-pay="${c.id}">${t('Encaisser')}</button></div></div></div>`;
  }).join('')||'<div class="card"><div class="empty">'+t('Aucun crédit en cours. Quand tu vends « À crédit », le client apparaît ici.')+'</div></div>';
  $('clean').innerHTML=clean.length?clean.map(({c})=>`<div class="row"><div class="main"><div class="t">${esc(c.nom)}</div><div class="s">${esc(c.tel||'')}</div></div><span class="pill ok">${t('À jour')}</span></div>`).join(''):'<div class="empty">'+t('Aucun client pour l\'instant.')+'</div>';
}

function render(){renderHome();renderSell();renderStock();renderCredits();renderSub()}

/* ---------- Navigation ---------- */
function go(tab){
  document.querySelectorAll('section[data-view]').forEach(s=>s.hidden=s.dataset.view!==tab);
  document.querySelectorAll('nav.tabs button').forEach(b=>{if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  window.scrollTo(0,0);
}
document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.tab)));

/* ---------- Events ---------- */
$('v-prod').addEventListener('change',syncPrice);
$('v-qte').addEventListener('input',updTotal);
$('v-prix').addEventListener('input',updTotal);
document.querySelectorAll('input[name="mode"]').forEach(r=>r.addEventListener('change',()=>{$('credit-box').hidden=!$('m-credit').checked}));
$('v-client').addEventListener('change',()=>{$('new-client').hidden=$('v-client').value!=='__new'});

$('sell-form').addEventListener('submit',e=>{
  e.preventDefault();
  if(!guard()) return;
  const err=$('v-err'); err.hidden=true;
  const p=prod($('v-prod').value), q=Math.floor(+$('v-qte').value), pr=+$('v-prix').value;
  const fail=m=>{err.textContent=m;err.hidden=false};
  if(!p) return fail(t('Ajoute d\'abord un produit dans l\'onglet Stock.'));
  if(!(q>=1)) return fail(t('Mets une quantité d\'au moins 1.'));
  if(!(pr>=0)||$('v-prix').value==='') return fail(t('Indique le prix unitaire.'));
  if(q>p.stock) return fail(t('Il ne reste que {n} « {nom} ». Ajoute du stock dans l\'onglet Stock.',{n:Math.max(0,p.stock),nom:p.nom}));
  const mode=$('m-credit').checked?'credit':'cash';
  let cid=null;
  if(mode==='credit'){
    if($('v-client').value==='__new'){
      const nom=$('v-cnom').value.trim(); if(!nom) return fail(t('Écris le nom du client qui prend à crédit.'));
      const c={id:uid(),nom,tel:$('v-ctel').value.trim()}; S.clients.push(c); cid=c.id;
      $('v-cnom').value='';$('v-ctel').value='';
    } else cid=$('v-client').value;
    if(!client(cid)) return fail(t('Choisis le client.'));
  }
  p.stock-=q;
  S.sales.push({id:uid(),t:Date.now(),pid:p.id,nom:p.nom,qte:q,prix:pr,achat:p.achat,mode,cid});
  save(); $('v-qte').value=1; render();
  toast(mode==='credit'?t('Vente à crédit notée : {m} pour {nom}',{m:fmt(q*pr),nom:client(cid).nom}):t('Vente enregistrée : {m}',{m:fmt(q*pr)}));
});

$('prod-form').addEventListener('submit',e=>{
  e.preventDefault();
  if(!guard()) return;
  const err=$('p-err'); err.hidden=true;
  const nom=$('p-nom').value.trim(), achat=+$('p-achat').value, vente=+$('p-vente').value, stock=Math.floor(+$('p-stock').value||0);
  const fail=m=>{err.textContent=m;err.hidden=false};
  if(!nom) return fail(t('Donne un nom au produit.'));
  if($('p-achat').value===''||$('p-vente').value==='') return fail(t('Indique le prix d\'achat et le prix de vente.'));
  if(vente<achat) return fail(t('Le prix de vente est plus bas que le prix d\'achat : tu perdrais de l\'argent.'));
  S.products.push({id:uid(),nom,achat,vente,stock:Math.max(0,stock)});
  save(); ['p-nom','p-achat','p-vente'].forEach(i=>$(i).value=''); $('p-stock').value=0; render(); toast(t('« {nom} » ajouté au stock',{nom}));
});

document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if((b.dataset.restock||b.dataset.pay)&&!guard()) return;
  if(b.dataset.gotoSub){$('sub-card').scrollIntoView({block:'start'});$('act-code').focus({preventScroll:true});return}
  if(b.id==='act-btn'){const err=$('act-err');err.hidden=true;const exp=checkCode(S.dev,$('act-code').value);
    if(exp===null){err.textContent=t('Ce code ne marche pas. Vérifie les lettres, et que le code a été fait pour le numéro d\'appareil {dev}.',{dev:S.dev});err.hidden=false;return}
    if(exp<dayNum()){err.textContent=t('Ce code est déjà périmé (il finissait le {d}). Demande un nouveau code.',{d:dayLabel(exp)});err.hidden=false;return}
    S.exp=Math.max(S.exp,exp);save();$('act-code').value='';render();toast(t('Abonnement actif jusqu\'au {d}',{d:dayLabel(S.exp)}));return}
  if(b.dataset.restock){const p=prod(b.dataset.restock),inp=$('add-'+p.id),n=Math.floor(+inp.value);
    if(!(n>=1)){inp.focus();toast(t('Indique combien tu en ajoutes'));return}
    p.stock+=n; save(); render(); toast(t('+{n} « {nom} » ({s} en stock)',{n,nom:p.nom,s:p.stock}));}
  else if(b.dataset.delProd){if(!armed(b,'Confirmer ?'))return;const p=prod(b.dataset.delProd);S.products=S.products.filter(x=>x!==p);save();render();toast(t('« {nom} » supprimé',{nom:p.nom}));}
  else if(b.dataset.delSale){if(!armed(b,'Confirmer ?'))return;const s=S.sales.find(x=>x.id===b.dataset.delSale);const p=prod(s.pid);if(p)p.stock+=s.qte;
    S.sales=S.sales.filter(x=>x!==s);save();render();toast(t('Vente annulée, stock remis'));}
  else if(b.dataset.pay){const c=client(b.dataset.pay),d=debt(c.id),inp=$('pay-'+c.id);let n=Math.round(+inp.value);
    if(!(n>=1)){inp.focus();toast(t('Indique le montant reçu'));return}
    n=Math.min(n,d); S.payments.push({id:uid(),cid:c.id,montant:n,t:Date.now()}); save(); render();
    const rest=debt(c.id); toast(rest>0?t('{m} reçu de {nom}. Reste {r}',{m:fmt(n),nom:c.nom,r:fmt(rest)}):t('{nom} a tout payé',{nom:c.nom}));}
  else if(b.id==='start-empty'){$('ins-form').hidden=false;$('demo').hidden=true;$('ins-nom').focus();}
  else if(b.id==='wipe'){if(!armed(b))return;S=keepSub(blank(S.exemple?'Ma boutique':S.shop));save();render();toast(t('Carnet vide prêt. Ajoute tes produits dans Stock.'));go('stock');}
  else if(b.id==='reload-demo'){if(!armed(b))return;S=keepSub(sample());save();render();toast(t('Exemples rechargés'));}
});

function insLink(p){
  let tel=CONFIG.tel.replace(/\D/g,''); if(!tel.startsWith('229')) tel='229'+tel;
  const msg=`Nouvelle inscription Carnet Boutique\nNom : ${p.nom}\nBoutique : ${p.boutique}\nCommerce : ${p.type}\nVille / quartier : ${p.ville}\nWhatsApp : +${waNum(p.tel)}\nLangue : ${PREF.lang}\nNuméro d'appareil : ${S.dev}`;
  return 'https://wa.me/'+tel+'?text='+encodeURIComponent(msg);
}
let pending=null;
$('ins-form').addEventListener('submit',e=>{
  e.preventDefault();
  const err=$('ins-err'); err.hidden=true;
  const p={nom:$('ins-nom').value.trim(),boutique:$('ins-boutique').value.trim(),type:$('ins-type').value,ville:$('ins-ville').value.trim(),tel:$('ins-tel').value.trim()};
  const miss=!p.nom?'ton nom':!p.boutique?'le nom de ta boutique':!p.type?'ton type de commerce':!p.ville?'ta ville et ton quartier':p.tel.replace(/\D/g,'').length<8?'ton numéro WhatsApp complet':'';
  if(miss){err.textContent=t('Il manque {x}.',{x:t(miss)});err.hidden=false;return}
  pending=p; $('ins-wa').href=insLink(p); $('ins-send').hidden=false; $('ins-ok').hidden=true;
});
$('ins-form').addEventListener('input',()=>{if(pending){pending=null;$('ins-send').hidden=true;$('ins-ok').hidden=false}});
$('ins-wa').addEventListener('click',()=>{
  if(!pending) return;
  const p=pending; pending=null;
  S=keepSub(blank(p.boutique)); S.profil=p; save();
  $('ins-form').hidden=true; $('ins-send').hidden=true; $('ins-ok').hidden=false;
  render(); go('stock'); toast(t('Bienvenue {nom} ! Ajoute tes produits pour commencer.',{nom:p.nom}));
});

$('shop-name').addEventListener('input',e=>{S.shop=e.target.value.trim()||'Ma boutique';$('brand').textContent=shopName();save();renderCredits()});

/* Installation sur le téléphone (version en ligne) */
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;$('install').hidden=false});
$('install-btn').addEventListener('click',async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(_){}installEvt=null;$('install').hidden=true});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;toast(t('Carnet Boutique est installé'))});
if('serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(_){}}

function refreshAll(){
  setFmt(); applyLang(); fillFooter();
  $('today').textContent=new Date().toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'});
  render();
}
$('sel-lang').addEventListener('change',e=>{PREF.lang=e.target.value;savePref();if(S.exemple){S=keepSub(sample());save()}refreshAll()});
$('sel-cur').addEventListener('change',e=>{PREF.cur=e.target.value;savePref();refreshAll()});
$('sel-cc').addEventListener('change',e=>{PREF.cc=e.target.value;savePref();render()});
refreshAll();
window.__p2=1;
    
