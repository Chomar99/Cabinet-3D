// Depuis le dossier racine : node Cabinet-3D/src/bmc.mjs
import fs from 'fs';
const PRIV=9202,H={mois:100,inst:400,dep:100,sup:10,fixe:200};
const f=n=>Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\s]/g,'\u00a0');
// clients actifs en fin d'année ; un nouveau client paie 6,5 mois en moyenne la première année
const SC=[['Prudent',[8,20,35]],['Moyen',[15,45,90]],['Ambitieux',[30,100,200]]].map(([n,c])=>{let p=0;const a=c.map(x=>{const nv=x-p,m=p*12+nv*6.5,ca=nv*H.inst+m*H.mois,r=ca-nv*H.dep-m*H.sup-H.fixe*12;p=x;return{x,ca,r}});return{n,a}});
const li=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
const B=[['pa','Partenaires',['Un médecin relecteur par spécialité','Vendeurs de matériel médical','Technicien pour les installations','Juriste pour les données de santé']],
['ac','Activités',['Développer le logiciel et la 3D','Installer et former','Dépanner et mettre à jour']],
['re','Ressources',['Un noyau commun à 10 spécialités','3 modèles 3D pour commencer','L\'avis des médecins','Votre temps']],
['va','Valeur pour le médecin',['<b>Toucher la dent ou l\'œil</b> ouvre tout l\'historique','<b>Retrouver un patient le soir</b>, sans cloud','<b>Voir son propre système</b> avant de payer','Les données restent au cabinet','Un outil fait pour sa spécialité']],
['rl','Relation',['Démonstration de 15 minutes','Installation et formation au cabinet','Aide par WhatsApp ou téléphone']],
['cn','Canaux',['Visites à Sousse','Site avec configurateur 3D','Recommandation entre médecins','Vidéos courtes de la 3D']],
['cl','Clients',['<b>Cabinets privés</b> : un médecin et une secrétaire','D\'abord dentistes et ophtalmologues de Sousse','Puis les 8 autres spécialités','Pas les hôpitaux ni les grandes cliniques au début']],
['co','Coûts',['Votre temps : le plus gros coût','Déplacements et dépannage','PC et téléphones de test, certificat Windows','Site, démarches juridiques, impôts']],
['ve','Revenus',['Installation : 400 à 500 DT, une fois','Abonnement : 90 à 120 DT par mois','Options à tester : poste en plus, reprise des anciens dossiers, formation']]];
fs.writeFileSync('Cabinet-3D/bmc.html',`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cabinet 3D, marché et modèle économique</title>
<style>
:root{--t:#0b6b63;--deep:#0c4a44;--ink:#17211f;--soft:#56635f;--line:#cfd9d6;--fill:#eef4f3;--titre:Bahnschrift,"DIN Alternate","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;color:var(--ink);background:#fff}
h1,h2,h3,p,ul{margin:0}h1,h2,h3{font-family:var(--titre);font-weight:600;line-height:1.15;text-wrap:balance}h2{font-size:27px;margin:52px 0 8px}a{color:var(--t)}
:focus-visible{outline:3px solid var(--t);outline-offset:2px}
header{background:var(--deep);color:#fff}header>div,main{max-width:1320px;margin:auto;padding:36px 32px}main{padding-top:0;padding-bottom:70px}
h1{font-size:clamp(30px,4vw,46px)}header p{margin-top:12px;max-width:66ch;color:#e3eeeb;font-size:18px}header a{color:#fff}header .m{font-size:15px}
.s{color:var(--soft);max-width:76ch}main>p{max-width:76ch;margin-top:10px}
.bmc{display:grid;grid-template-columns:repeat(10,1fr);margin-top:20px;border:2px solid var(--ink);border-radius:8px;overflow:hidden;background:var(--ink);gap:1.5px}
.bmc>div{background:#fff;padding:16px 16px 18px}.bmc h3{font-size:18px;color:var(--t);margin-bottom:8px}.bmc ul{padding-left:17px;font-size:15px;line-height:1.42}.bmc li{margin:5px 0}
.pa{grid-area:1/1/3/3}.ac{grid-area:1/3/2/5}.re{grid-area:2/3/3/5}.bmc .va{grid-area:1/5/3/7;background:var(--deep);color:#fff}.va h3{color:#fff!important}.rl{grid-area:1/7/2/9}.cn{grid-area:2/7/3/9}.cl{grid-area:1/9/3/11}.co{grid-area:3/1/4/6}.ve{grid-area:3/6/4/11}
table{width:100%;border-collapse:collapse;margin-top:16px;font-size:15.5px}th,td{text-align:left;vertical-align:top;padding:10px 14px 10px 0;border-bottom:1px solid var(--line)}thead th{color:var(--soft);font-size:14.5px;border-bottom:2px solid var(--ink)}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
tr.k>*{background:var(--fill)}tr.k>:first-child{padding-left:12px}tbody th small{display:block;font-weight:400;color:var(--soft);font-size:14.5px}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:0 56px}
.sim{display:grid;grid-template-columns:1fr 1.05fr;gap:40px;margin-top:20px;background:var(--fill);border-radius:8px;padding:26px 28px}
.sim label{display:grid;grid-template-columns:1fr auto;gap:2px 12px;font-size:15.5px;margin-bottom:14px}.sim output{font-weight:600;font-variant-numeric:tabular-nums}.sim input{grid-column:1/-1;width:100%;accent-color:var(--t);height:26px;margin:0}
.res b{display:block;font:600 46px/1.05 var(--titre);color:var(--t)}.res p{max-width:none}.res dl{display:grid;grid-template-columns:1fr auto;gap:0 16px;margin:20px 0 0}.res dt,.res dd{margin:0;padding:8px 0;border-top:1px solid var(--line)}.res dd{font-weight:600;text-align:right;font-variant-numeric:tabular-nums}
.tab{overflow-x:auto}.src{font-size:14.5px;color:var(--soft)}
@media screen and (max-width:1000px){.bmc{grid-template-columns:1fr 1fr}.bmc>div{grid-area:auto!important}.bmc .va{order:-2;grid-column:1/-1!important}.bmc .cl{order:-1;grid-column:1/-1!important}.bmc .pa{grid-column:1/-1!important}.duo,.sim{grid-template-columns:minmax(0,1fr)}}
@media screen and (max-width:600px){header>div,main{padding-left:20px;padding-right:20px}.bmc{grid-template-columns:1fr}.sim{padding:20px;gap:20px}
 .pile thead{display:none}.pile tr{display:block;padding:12px 0;border-bottom:1px solid var(--line)}.pile tr.k{padding:12px}.pile th,.pile td,.pile td.n{display:block;border:0;padding:2px 0!important;text-align:left}.pile td::before{content:attr(data-l) " : ";color:var(--soft)}}
@page{size:A4 landscape;margin:11mm}
@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}body{font-size:10pt}header>div{padding:14px 20px}header p{font-size:11pt;margin-top:6px}h1{font-size:23pt}main{padding:0}h2{font-size:15pt;margin-top:22px;break-after:avoid}.bmc{break-inside:avoid;margin-top:10px}.bmc>div{padding:9px 11px}.bmc h3{font-size:12pt;margin-bottom:4px}.bmc ul{font-size:9.4pt;padding-left:14px}.bmc li{margin:2px 0}tr,.sim{break-inside:avoid}table{font-size:9.5pt}th,td{padding:6px 10px 6px 0}.p1{break-after:page}.sim{padding:14px 18px}.res b{font-size:26pt}.sim label{margin-bottom:6px}.res dt,.res dd{padding:4px 0}}
</style></head><body>
<header><div><h1>Marché et modèle économique</h1>
<p>Avec 90 cabinets clients, soit environ 1 % des médecins privés, le projet encaisserait près de ${f(90*H.mois)} DT par mois. C'est possible, mais il faut d'abord prouver que 3 à 5 médecins paient.</p>
<p class="m">Version du 26 décembre 2026. <a href="cahier-des-charges.html">Cahier des charges</a>, <a href="suivi.html">suivi</a></p></div></header>
<main>
<h2>Business Model Canvas</h2>
<div class="bmc p1">${B.map(b=>`<div class="${b[0]}"><h3>${b[1]}</h3>${li(b[2])}</div>`).join('')}</div>

<h2>Le marché : qui peut acheter ?</h2>
<p>Votre chiffre de 15 315 médecins est exact, mais il compte aussi les hôpitaux. Nos clients sont les médecins qui ont leur propre cabinet.</p>
<div class="tab"><table class="pile"><thead><tr><th>Groupe</th><th class="n">Nombre</th><th>Fiabilité</th></tr></thead><tbody>
<tr><th>Tous les médecins en 2024</th><td class="n" data-l="Nombre">15 315</td><td data-l="Fiabilité">Officiel, INS, mis à jour le 3 février 2026</td></tr>
<tr><th>Secteur public</th><td class="n" data-l="Nombre">6 113</td><td data-l="Fiabilité">Officiel, INS. Pas notre cible</td></tr>
<tr class="k"><th>Médecins de libre pratique</th><td class="n" data-l="Nombre">9 202</td><td data-l="Fiabilité">Officiel, INS. Toutes les spécialités, donc plus que nos 9 spécialités de médecine</td></tr>
<tr><th>Dentistes, en plus</th><td class="n" data-l="Nombre">environ 2 650</td><td data-l="Fiabilité">Notre calcul : l'INS donne un dentiste pour 4 440 habitants en 2021, pour environ 11,8 millions d'habitants. Public et privé ensemble</td></tr>
</tbody></table></div>
<p>L'INS ne donne pas le détail par spécialité sur la page consultée. L'estimation de 15 500 à 16 000 médecins en 2026 reste non officielle ; elle ne change pas la conclusion.</p>

<h2>Les prix des concurrents</h2>
<div class="tab"><table class="pile"><thead><tr><th>Logiciel</th><th>Prix affiché</th><th>Ce que l'on sait</th></tr></thead><tbody>
<tr class="k"><th>Notre idée</th><td data-l="Prix">400 à 500 DT, puis 90 à 120 DT par mois</td><td data-l="À savoir">Non validé. Hors taxe ou toutes taxes : à décider</td></tr>
<tr><th>le-medecin.tn</th><td data-l="Prix">400 DT HT, puis 150 DT HT par mois</td><td data-l="À savoir">Page lue. Annonce plus de 200 médecins inscrits. Pas de dentiste dans sa liste</td></tr>
<tr><th>Smartdoc</th><td data-l="Prix">1 200 DT HT pour un an</td><td data-l="À savoir">Vu dans un résultat de recherche, à confirmer</td></tr>
<tr><th>myClinic.tn</th><td data-l="Prix">45, 60 ou 90 DT par mois</td><td data-l="À savoir">Vu dans un résultat de recherche, absent de la page lue</td></tr>
<tr><th>ClinicFlow, dentistes</th><td data-l="Prix">60 ou 90 DT par mois</td><td data-l="À savoir">Vu dans un résultat de recherche, à confirmer</td></tr>
</tbody></table></div>
<p>Nos prix sont dans le marché. Pour les dentistes, 90 DT est dans le haut de la fourchette : la 3D et l'appel du soir doivent justifier l'écart.</p>

<h2>Combien peut-on gagner ?</h2>
<p>Trois scénarios sur 3 ans. Ce sont des hypothèses de calcul, pas des prévisions.</p>
<div class="tab"><table class="pile"><thead><tr><th>Scénario</th><th class="n">Clients, fin d'année 3</th><th class="n">Encaissé année 1</th><th class="n">Encaissé année 2</th><th class="n">Encaissé année 3</th><th class="n">Reste année 3</th></tr></thead><tbody>
${SC.map((s,i)=>`<tr${i===1?' class="k"':''}><th>${s.n}<small>${s.a.map(a=>a.x).join(', puis ')} clients</small></th><td class="n" data-l="Clients fin année 3">${s.a[2].x} (${(s.a[2].x/PRIV*100).toFixed(1).replace('.',',')} %)</td>${s.a.map((a,j)=>`<td class="n" data-l="Encaissé année ${j+1}">${f(a.ca)} DT</td>`).join('')}<td class="n" data-l="Reste année 3"><b>${f(s.a[2].r)} DT</b></td></tr>`).join('\n')}
</tbody></table></div>
<p class="s">Base : installation ${H.inst} DT, abonnement moyen ${H.mois} DT par mois, clients signés tout au long de l'année. « Reste » : après ${H.dep} DT de déplacement par installation, ${H.sup} DT d'aide par client et par mois, et ${H.fixe} DT de frais fixes par mois. <b>Avant impôts, cotisations et votre temps.</b> Le pourcentage compare aux 9 202 médecins privés.</p>

<h2>Faites votre propre calcul</h2>
<div class="sim"><div>
<label>Cabinets clients<output id="o-n"></output><input id="n" type="range" min="1" max="200" value="25"></label>
<label>Abonnement par mois<output id="o-p"></output><input id="p" type="range" min="40" max="200" step="5" value="${H.mois}"></label>
<label>Aide et suivi par client et par mois<output id="o-c"></output><input id="c" type="range" min="0" max="60" step="5" value="${H.sup}"></label>
<label>Frais fixes par mois<output id="o-x"></output><input id="x" type="range" min="0" max="2000" step="50" value="${H.fixe}"></label>
</div><div class="res" aria-live="polite"><p>Il reste chaque mois, avant impôts</p><b id="r"></b>
<dl><dt>Abonnements encaissés par mois</dt><dd id="r1"></dd><dt>Reste sur une année</dt><dd id="r2"></dd><dt>Part des médecins privés</dt><dd id="r3"></dd><dt>Temps d'aide, à 1 heure par client</dt><dd id="r4"></dd></dl></div></div>
<p>Les installations viennent en plus. Le vrai frein sera votre temps : au-delà d'environ 100 clients, il faudra probablement une personne pour l'aide et les installations.</p>

<div class="duo"><div><h2>Où se placer</h2>
<p>« Le dossier que le médecin ouvre en touchant la dent ou l'œil, fait pour sa spécialité, avec les données au cabinet. »</p>
<p>Ne pas se battre sur le prix ni sur la prise de rendez-vous : d'autres le font déjà.</p></div>
<div><h2>À prouver d'abord</h2><ul>
<li>Montrer la démo à 5 médecins de Sousse.</li><li>Obtenir 3 cabinets pilotes qui paient, même à prix réduit.</li><li>Mesurer le temps d'installation et d'aide.</li><li>Fixer le prix ensuite, spécialité par spécialité.</li></ul></div></div>

<h2>Sources</h2>
<p class="src"><a href="https://www.ins.tn/statistiques/123">INS, personnel médical</a>, <a href="https://www.le-medecin.tn/">le-medecin.tn</a>, <a href="https://www.smartdoc.tn/">Smartdoc</a>, <a href="https://myclinic.tn/">myClinic.tn</a>, <a href="https://www.clinicflow.tn/">ClinicFlow</a>. Consultation : 26 décembre 2026. Aucun concurrent n'a été testé.</p>
</main><script>
const $=i=>document.getElementById(i),f=n=>Math.round(n).toLocaleString('fr-FR'),d=n=>f(n)+' DT';
function calc(){const n=+$('n').value,p=+$('p').value,c=+$('c').value,x=+$('x').value,r=n*(p-c)-x;$('o-n').textContent=n;$('o-p').textContent=d(p);$('o-c').textContent=d(c);$('o-x').textContent=d(x);$('r').textContent=d(r);$('r1').textContent=d(n*p);$('r2').textContent=d(r*12);$('r3').textContent=(n/${PRIV}*100).toFixed(1).replace('.',',')+' %';$('r4').textContent=n+' h par mois'}
document.querySelectorAll('.sim input').forEach(i=>i.oninput=calc);calc();
</script></body></html>`.replace(/(<body>[\s\S]*?)(<script>)/,(_,a,b)=>a.split(/(<[^>]+>)/).map(s=>s[0]==='<'?s:s.replace(/ ([:;?%»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (DT|\d{3}\b)/g,'$1\u00a0$2')).join('')+b));
console.log(JSON.stringify(SC));
