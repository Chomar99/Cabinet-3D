// Depuis le dossier racine : node Cabinet-3D/src/suivi.mjs. États : 0 à faire, 1 en cours, 2 fait
import fs from 'fs';import {SP} from './spec.mjs';
const MAJ='27 décembre 2026';
const T=[['Préparer le projet','Cahier des charges, marché, démos dentiste et ophtalmo',2],['Site générateur','Métier, nom, style, actes et prix, puis le système à télécharger',2],['5 modèles de métiers','Dentiste, ophtalmo, dermatologue, cardiologue, généraliste',2],['Montrer à 5 médecins','Usage, prix, réservation',0]];
const ETAT={dent:2,oeil:2,derm:2,cardio:2,gen:2};// identifiants de spec.mjs
const N=Object.fromEntries(Object.keys(ETAT).map(k=>[k,'Modèle prêt dans le générateur']));
const APRES=['Vrai logiciel sur PC, avec sauvegarde','Deux PC et téléphone Android','Cabinet 3D animé et organes détaillés','Déclaration INPDP et relecture par des médecins, avant tout vrai patient'];
const D={t:T,s:SP.map(s=>({id:s[0],fr:s[1],ar:s[2],n:N[s[0]]||'Après l’avis des premiers médecins',e:ETAT[s[0]]||0}))};
fs.writeFileSync('Cabinet-3D/suivi.html',`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cabinet 3D, suivi du projet</title>
<style>
:root{--t:#0b6b63;--deep:#0c4a44;--ink:#17211f;--soft:#56635f;--line:#d6dedb;--fill:#eef4f3;--titre:Bahnschrift,"DIN Alternate","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;color:var(--ink);background:#fff}
h1,h2,p{margin:0}h1,h2{font-family:var(--titre);font-weight:600;line-height:1.15}h2{font-size:25px;margin:42px 0 4px}a{color:var(--t)}button,textarea{font:inherit;color:inherit}:focus-visible{outline:3px solid var(--t);outline-offset:2px}
header{background:var(--deep);color:#fff}header>div,main{max-width:1120px;margin:auto;padding:32px}main{padding-top:0;padding-bottom:64px}header>div{display:flex;flex-wrap:wrap;gap:20px 60px;align-items:end;justify-content:space-between}h1{font-size:clamp(30px,4vw,44px)}header p{margin-top:8px;color:#dce8e5}header a{color:#fff}
.nb{font:600 40px/1 var(--titre)}.nb small{font:400 16px/1.4 "Segoe UI",sans-serif;display:block;margin-top:6px}
.s{color:var(--soft);max-width:75ch}ol,ul{margin:14px 0 0}ol{list-style:none;padding:0}ol li{display:grid;grid-template-columns:34px minmax(0,1fr) 124px;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}ol b{display:block}ol span{color:var(--soft);font-size:15px}
#t b{font:600 20px/1.25 var(--titre)}#s{display:grid;grid-template-columns:1fr 1fr;gap:0 52px}
.e{width:100%;min-height:42px;border-radius:7px;border:1px solid var(--line);background:#fff;color:var(--soft);cursor:pointer;font-size:14.5px}.e:hover{border-color:var(--t)}.e[data-e="1"]{background:#fff0d1;border-color:#e2c07a;color:#6e4200;font-weight:600}.e[data-e="2"]{background:var(--t);border-color:var(--t);color:#fff;font-weight:600}
textarea{width:100%;min-height:120px;margin-top:14px;border:1px solid #9fb0ab;border-radius:7px;padding:12px;resize:vertical}.act{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.act button{border:1px solid var(--t);background:#fff;color:var(--t);border-radius:7px;padding:9px 15px;min-height:42px;cursor:pointer;font-weight:600}.act button:hover{background:var(--fill)}#ok{color:var(--t);font-weight:600;align-self:center}
@media screen and (max-width:800px){header>div,main{padding-left:20px;padding-right:20px}#s{grid-template-columns:minmax(0,1fr)}ol li{grid-template-columns:24px minmax(0,1fr) 104px}}
@page{size:A4;margin:12mm}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}.act{display:none}body{font-size:10pt}header>div{padding:16px 20px}main{padding:0}h2{margin-top:20px;font-size:15pt}li{break-inside:avoid}ol li{padding:5px 0}.e{min-height:0;padding:4px}textarea{min-height:70px}}
</style></head><body>
<header><div><div><h1>Suivi du projet Cabinet 3D</h1><p>État noté par Claude le ${MAJ}. <a href="generateur.html">Ouvrir le générateur</a>, <a href="cahier-des-charges.html">Cahier des charges</a>, <a href="technique.html">Choix technique</a>, <a href="bmc.html">BMC</a></p></div><p class="nb"><span id="n"></span><small>étapes terminées</small></p></div></header>
<main>
<h2>Le plan, réduit</h2><p class="s">Cliquez sur un état pour le changer.</p><ol id="t"></ol>
<h2>Les 10 spécialités</h2><p class="s">« Fait » veut dire visible sur le site, pas validé par un médecin.</p><ol id="s"></ol>
<h2>Plus tard, si des médecins sont intéressés</h2><ul>${APRES.map(x=>'<li>'+x+'</li>').join('')}</ul>
<h2>Vos notes</h2><p class="s">Ne mettez pas de nom de patient.</p><textarea id="no" aria-label="Vos notes"></textarea>
<div class="act"><button id="cp">Copier le suivi pour Claude</button><button id="im">Imprimer</button><span id="ok" role="status"></span></div>
<p class="s" style="margin-top:12px">Vos changements restent dans ce navigateur. Copiez le suivi et collez-le dans notre discussion pour que je les reprenne.</p>
</main><script>
const D=${JSON.stringify(D)},K='cabinet3d-suivi',L=['À faire','En cours','Fait'],$=i=>document.getElementById(i);
let S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch{}S.c=S.c||{};
// Un clic est gardé tant que l'état de départ ne change pas ; une mise à jour de Claude le remplace
const base={},lis=k=>S.c[k]&&S.c[k][0]===base[k]?S.c[k][1]:base[k],sauve=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{$('ok').textContent='Enregistrement impossible dans ce navigateur.'}};
const li=(i,k,b,n,d)=>{base[k]=b;const e=lis(k);return '<li><span>'+i+'</span><div><b>'+n+'</b><span>'+d+'</span></div><button class="e" data-k="'+k+'" data-e="'+e+'" data-n="'+n+'" aria-label="'+n+' : '+L[e]+'">'+L[e]+'</button></li>'};
$('t').innerHTML=D.t.map((t,i)=>li(i+1,'plan'+i,t[2],t[0],t[1])).join('');
$('s').innerHTML=D.s.map((s,i)=>li(i+1,'spe-'+s.id,s.e,s.fr,'<bdi lang="ar">'+s.ar+'</bdi><br>'+s.n)).join('');
const nb=()=>$('n').textContent=D.t.filter((_,i)=>lis('plan'+i)===2).length+' sur '+D.t.length;nb();
document.onclick=e=>{const b=e.target.closest('.e');if(!b)return;const k=b.dataset.k,v=(lis(k)+1)%3;S.c[k]=[base[k],v];b.dataset.e=v;b.textContent=L[v];b.setAttribute('aria-label',b.dataset.n+' : '+L[v]);sauve();nb()};
$('no').value=S.n||'';$('no').oninput=e=>{S.n=e.target.value;sauve()};$('im').onclick=()=>print();
$('cp').onclick=async()=>{const t='Suivi Cabinet 3D\\n'+D.t.map((x,i)=>x[0]+' : '+L[lis('plan'+i)]).join('\\n')+'\\n\\n'+D.s.map(s=>s.fr+' : '+L[lis('spe-'+s.id)]).join('\\n')+'\\n\\nNotes : '+($('no').value||'aucune');try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('ok').textContent='Suivi copié.'};
</script></body></html>`);
