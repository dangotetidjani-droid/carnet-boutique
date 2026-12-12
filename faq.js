/* FAQ (questions fréquentes) : textes français et anglais */
const FAQ={
fr:[
["Comment installer l'appli sur mon téléphone ?","<b>Android (Chrome) :</b> ouvre le lien de l'appli dans Chrome. Touche le bouton « Installer l'appli » en haut de l'accueil. S'il n'y est pas : menu ⋮ puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».<br><b>iPhone (Safari) :</b> ouvre le lien dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil »."],
["Combien ça coûte ?","Les {j} premiers jours sont gratuits dès ta première ouverture. Ensuite c'est {p} FCFA pour 30 jours."],
["Comment je paie et je débloque l'appli ?","1. Touche « Payer via WhatsApp » (écran de verrouillage ou carte Abonnement de l'accueil).<br>2. Envoie {p} FCFA par Mobile Money au {tel}.<br>3. Envoie ton nom et ton ID (CB-XXXXXX) sur WhatsApp. Le bouton écrit le message pour toi.<br>4. Tu reçois un mot de passe. Tape-le dans l'appli, c'est débloqué pour 30 jours."],
["Je suis hors d'Afrique : comment je paie ?","Le Mobile Money ne marche pas depuis l'étranger. Touche « Payer par carte » et paye avec ta carte Visa ou Mastercard. <b>Attention : payer ne débloque pas l'appli tout seul.</b> Ensuite, touche « J'ai payé par carte : envoyer mon ID » : WhatsApp s'ouvre vers {tel}. Écris ton nom puis envoie. Tu reçois ton mot de passe sur WhatsApp, tu le tapes dans l'appli."],
["Qu'est-ce que mon ID (CB-XXXXXX) ?","C'est le numéro de ton téléphone dans l'appli. Il sert à te fabriquer ton mot de passe. Tu le vois sur l'écran de verrouillage ou dans la carte Abonnement."],
["Mon mot de passe marche sur un autre téléphone ?","Non. Il est fait seulement pour ton ID et pour la période payée. Il ne peut pas être partagé ni réutilisé le mois suivant."],
["Que se passe-t-il quand mon abonnement finit ?","L'appli se verrouille, mais tes ventes, ton stock et tes crédits sont gardés. Tu les retrouves dès que tu renouvelles."],
["Mes données sont où ? Et sans internet ?","Elles sont gardées sur ton téléphone, pas sur internet. L'appli marche sans internet une fois ouverte une première fois. Ne vide pas les données de ton navigateur, et sache qu'elles ne suivent pas si tu changes de téléphone."],
["Comment changer la langue ou la monnaie ?","Tout en bas de l'appli : choisis la langue, la monnaie et ton pays (pour les numéros WhatsApp de tes clients)."],
["J'ai un problème, qui contacter ?","Écris-nous sur WhatsApp au {tel}, avec ton ID (CB-XXXXXX)."]],
en:[
["How do I install the app on my phone?","<b>Android (Chrome):</b> open the app link in Chrome. Tap the “Install the app” button at the top of Home. If it is not there: menu ⋮ then “Install app” or “Add to Home screen”.<br><b>iPhone (Safari):</b> open the link in Safari, tap the Share button, then “Add to Home Screen”."],
["How much does it cost?","The first {j} days are free from your first opening. After that it is {p} FCFA for 30 days."],
["How do I pay and unlock the app?","1. Tap “Pay via WhatsApp” (lock screen or the Subscription card on Home).<br>2. Send {p} FCFA by Mobile Money to {tel}.<br>3. Send your name and your ID (CB-XXXXXX) on WhatsApp. The button writes the message for you.<br>4. You receive a password. Type it in the app and it is unlocked for 30 days."],
["I am outside Africa: how do I pay?","Mobile Money does not work from abroad. Tap “Pay by card” and pay with your Visa or Mastercard. <b>Note: paying does not unlock the app by itself.</b> Then tap “I paid by card: send my ID”: WhatsApp opens to {tel}. Write your name and send. You receive your password on WhatsApp and type it in the app."],
["What is my ID (CB-XXXXXX)?","It is your phone's number inside the app. It is used to make your password. You see it on the lock screen or in the Subscription card."],
["Does my password work on another phone?","No. It is made only for your ID and the period you paid. It cannot be shared or reused next month."],
["What happens when my subscription ends?","The app locks, but your sales, stock and credits are kept. You get them back as soon as you renew."],
["Where is my data? And without internet?","It is kept on your phone, not online. The app works without internet once opened the first time. Do not clear your browser data, and note it does not follow you to a new phone."],
["How do I change the language or currency?","At the very bottom of the app: choose the language, currency and your country (for your customers' WhatsApp numbers)."],
["I have a problem, who do I contact?","Write to us on WhatsApp at {tel}, with your ID (CB-XXXXXX)."]]
};
function renderVideo(){
  const v=CONFIG.video, el=$('video'); if(!v){el.innerHTML='';return}
  el.innerHTML=/\.mp4$/i.test(v)?'<video controls preload="none" playsinline src="'+esc(v)+'"></video>':'<a class="btn ochre" href="'+esc(v)+'" target="_blank" rel="noopener">▶ '+t('Voir comment ça marche')+'</a>';
}
function renderFaq(){
  renderVideo();
  const L=(FAQ[PREF.lang]||FAQ.fr).filter(x=>CONFIG.lienCarte||x[0].indexOf(PREF.lang==='en'?'outside Africa':'hors d\'Afrique')<0), v={j:CONFIG.joursGratuits,p:new Intl.NumberFormat('fr-FR').format(CONFIG.prix),tel:CONFIG.tel};
  const f=s=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]);
  $('faq').innerHTML='<h3>'+(PREF.lang==='en'?'Frequently asked questions':'Questions fréquentes')+'</h3>'+L.map(([q,a])=>'<details><summary>'+f(q)+'</summary><div class="faq-a">'+f(a)+'</div></details>').join('');
}
window.__pf=1;
