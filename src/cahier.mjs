// Depuis le dossier racine : node Cabinet-3D/src/cahier.mjs (cahier) et node Cabinet-3D/src/suivi.mjs (suivi)
import fs from 'fs';const O='Cabinet-3D/src/',im=n=>'data:image/jpeg;base64,'+fs.readFileSync(O+n+'.jpg').toString('base64');
let h=fs.readFileSync(O+'cahier.src.html','utf8');const a=h.indexOf('<body>'),b=h.indexOf('<script>');
let c=h.slice(a,b).split(/(<pre>[\s\S]*?<\/pre>|<[^>]+>)/).map(s=>s[0]==='<'?s:s.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (DT|h|Mo|\$|\d{2,3}\b)/g,'$1\u00a0$2')).join('');
h=(h.slice(0,a)+c+h.slice(b)).replace('{{DENT}}',()=>im('dent')).replace('{{OEIL}}',()=>im('oeil'));
fs.writeFileSync('Cabinet-3D/cahier-des-charges.html',h);console.log(h.length);
