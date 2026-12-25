// Moteur du site. Il ne contient aucun contenu de cours : tout vient de plan.js et de missions/*.js.
// Format des missions : docs/FORMAT.md
const Missions=(()=>{
const M={},$=s=>document.querySelector(s),KEY='missions-cs-1';
// Gras, et espace insécable devant ? ! : ; », hors des formules.
const md=s=>s.replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$| (?=[?!:;»])/g,x=>x===' '?'\u00a0':x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const tex=el=>window.renderMathInElement&&renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
const css=n=>{const e=document.createElement('i');e.style.color=`var(${n})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};

// ---------- état ----------
// tri = ordre de la Carte : '' par thème, 'apprendre' pour PLAN.parcours. Une ancienne progression n'a pas ce champ : elle s'ouvre par thème.
const vide=()=>({tri:'',m:{},err:[],act:{},maj:0,rev:{c:{},n:10,j:{d:0,n:0},u:null}});
let S=vide();
const charge=d=>{if(d&&typeof d==='object'&&d.m&&typeof d.m==='object')S={...vide(),...d,rev:{...vide().rev,...d.rev}}};
const ranger=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const save=()=>{S.maj=Date.now();ranger();envoyer()};
// Une progression est vide tant qu'aucune réponse n'a été donnée : ouvrir une mission ne compte pas.
const taille=o=>Object.keys(o||{}).length;
const plein=d=>!!d&&(Object.values(d.m||{}).some(s=>s&&(s.pari!=null||s.labo||s.pr>0||s.vu||s.fin||s.debut||s.essai>1||taille(s.hist)||taille(s.cas)||taille(s.vus)))||taille(d.err)>0||taille(d.rev?.c)>0);
const neuf=()=>({pari:null,labo:null,pr:0,cas:{},vus:{},ck:[],vu:0,fin:'',essai:1,hist:[],debut:0});
// Toujours le même objet : les écouteurs gardent une référence dessus.
const st=id=>{const s=S.m[id]||(S.m[id]=neuf());for(const[k,v]of Object.entries(neuf()))if(!(k in s))s[k]=v;return s};
const reussites=id=>{const s=S.m[id];return s?(s.hist?.length?s.hist:(s.fin?[s.fin]:[])):[]};
// Un seul calendrier : une mission est à refaire quand sa carte « à rédiger » arrive à échéance. Une épreuve n'a pas de carte.
const prochaine=id=>{const c=S.rev.c[clePapier(id)];return c?new Date(c.d):null};
const aRevoir=id=>{const p=prochaine(id);return!!p&&p<=new Date()};
const reussir=id=>{const s=st(id),k=clePapier(id),c=S.rev.c[k];s.fin=Date.now();s.hist=[...(s.hist||[]),s.fin];
  if(M[id].type!=='epreuve'){if(!c)S.rev.c[k]=papierNeuf(s.fin);else if(c.d<=s.fin){S.rev.c[k]=noteSuivante(c,2,s.fin,true);if(S.rev.u?.k===k)S.rev.u=null}}save()};
// Recommencer : on efface la partie en cours, jamais l'historique des réussites.
const recommencer=id=>{const s=st(id);S.m[id]={...neuf(),essai:(s.essai||1)+1,hist:reussites(id)};S.act[id]=M[id].type==='epreuve'?'epreuve':'pari';save()};
const jour=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
const err=(id,ou,quoi)=>{S.err.push({id,ou,quoi:quoi.replace(/\*\*/g,''),d:Date.now()});save()};
const shuf=(o,g)=>{const a=o.map((x,i)=>[x,i]);let h=g;for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)&0x7fffffff;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const graine=(id,k)=>[...id].reduce((a,c)=>a*31+c.charCodeAt(0)&0xffff,7)+k*101+st(id).essai*977;

// ---------- cartes : répétition espacée, règles SM-2 d'Anki ----------
// S.rev = {c:{clé:carte}, n:nouvelles par jour, j:{d:journée,n:nouvelles déjà vues}, u:dernière réponse, pour l'annuler}
// carte = {e:'n' nouvelle | 'a' apprentissage | 'o' oubliée | 'r' révision, p:étape, d:échéance, i:intervalle en jours, f:facilité, a:date d'entrée}
// clé = mission|type|empreinte de la question. Types : r retenir, c casser, p à rédiger sur papier.
const MIN=6e4,HEURE=4,MAXI=365,NOTES=['À revoir','Difficile','Correct','Facile'];
const empreinte=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(const x of t.trim().replace(/\s+/g,' ')){const n=x.codePointAt(0);a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const cle=(id,t,q)=>`${id}|${t}|${empreinte(q)}`;
const clePapier=id=>M[id]?.copie?cle(id,'p',M[id].copie.q):'';
// Début de la journée, 4 h du matin, décalé de n jours.
const journee=(t,n=0)=>{const d=new Date(t);if(d.getHours()<HEURE)d.setDate(d.getDate()-1);d.setDate(d.getDate()+n);d.setHours(HEURE,0,0,0);return+d};
const papierNeuf=t=>({e:'r',p:0,i:3,f:2.5,d:journee(t,3),a:t});
// Carte après la note g, de 0 (À revoir) à 3 (Facile), donnée à l'instant t.
const noteSuivante=(c,g,t,papier)=>{
  const f=c.f||2.5,fac=x=>Math.max(1.3,Math.round(x*100)/100),minutes=(e,p,m)=>({...c,e,p,f,d:t+m*MIN}),jours=(i,x=f)=>({...c,e:'r',p:0,i,f:fac(x),d:journee(t,i)});
  if(c.e==='r'){
    if(!g)return papier?jours(1,f-.2):{...minutes('o',0,10),i:1,f:fac(f-.2)};
    const di=Math.min(MAXI-2,Math.max(c.i+1,Math.round(c.i*1.2))),co=Math.min(MAXI-1,Math.max(di+1,Math.round(c.i*f))),fa=Math.min(MAXI,Math.max(co+1,Math.round(c.i*f*1.3)));
    return g===1?jours(di,f-.15):g===2?jours(co):jours(fa,f+.15);
  }
  if(c.e==='o')return g===0?minutes('o',0,10):g===1?minutes('o',0,15):jours(g-1);
  const p=c.e==='a'?c.p:0;
  return g===0?minutes('a',0,1):g===1?minutes('a',p,p?10:6):g===2?(p?jours(1):minutes('a',1,10)):jours(4);
};
const delai=(c,t)=>c.e!=='r'?`${Math.round((c.d-t)/MIN)} min`:c.i<31?`${c.i} j`:c.i>=365?'1 an':`${(c.i/30.4).toFixed(1).replace('.',',').replace(',0','')} mois`;
let P={};
const paquet=()=>{P={};for(const[id,m]of Object.entries(M))if(m.type!=='epreuve'){m.retenir.forEach((r,k)=>P[cle(id,'r',r[1])]={id,t:'r',k});m.casser.forEach((c,k)=>P[cle(id,'c',c.q)]={id,t:'c',k});P[clePapier(id)]={id,t:'p',k:0}}};
const entrer=(id,t,k)=>{const x=cle(id,t,t==='r'?M[id].retenir[k][1]:M[id].casser[k].q);if(!S.rev.c[x])S.rev.c[x]={e:'n',p:0,i:0,f:2.5,d:0,a:Date.now()}};
// Ajoute les cartes déjà rencontrées avant l'arrivée des révisions. Une mission réussie puis recommencée a perdu le détail : elle a été vue en entier.
const rattraper=()=>{const avant=taille(S.rev.c),neuve=!avant;for(const id in M){const m=M[id],s=S.m[id];if(!s||m.type==='epreuve')continue;const h=reussites(id),tout=neuve&&h.length&&s.essai>1;
    m.retenir.forEach((_,k)=>{if(s.vus?.[k]||tout)entrer(id,'r',k)});m.casser.forEach((_,k)=>{if(s.cas?.[k]!=null||tout)entrer(id,'c',k)});
    if(h.length&&!S.rev.c[clePapier(id)])S.rev.c[clePapier(id)]=papierNeuf(h[h.length-1])}
  return taille(S.rev.c)>avant};
const reste=t=>Math.max(0,S.rev.n-(S.rev.j.d===journee(t)?S.rev.j.n:0));
// Ordre de la séance : apprentissage arrivé à échéance, révisions, nouvelles, apprentissage en avance, puis le papier.
const seance=(t=Date.now())=>{const L=Object.entries(S.rev.c).filter(([k])=>P[k]).map(([k,c])=>({k,...c})),mel=(a,b)=>a.d-b.d||(a.k.split('|')[2]<b.k.split('|')[2]?-1:1);
  const enc=L.filter(c=>c.e==='a'||c.e==='o').sort(mel),du=L.filter(c=>c.e==='r'&&c.d<=t).sort(mel),papier=du.filter(c=>P[c.k].t==='p'),rev=du.filter(c=>P[c.k].t!=='p'),toutes=L.filter(c=>c.e==='n').sort((a,b)=>a.a-b.a),nv=toutes.slice(0,reste(t));
  const file=[...enc.filter(c=>c.d<=t),...rev,...nv,...enc.filter(c=>c.d>t),...papier].map(c=>c.k);
  return{file,nv:nv.length,enc:enc.length,rev:du.length,papier:papier.length,attente:toutes.length-nv.length,total:L.length,suivante:Math.min(...L.filter(c=>c.e==='r'&&c.d>t).map(c=>c.d))}};
const noter=(k,g,t=Date.now())=>{const V=S.rev,c=V.c[k],{id,t:type}=P[k];V.u={k,c:{...c},j:{...V.j},e:0};
  if(c.e==='n'){const d=journee(t);V.j={d,n:(V.j.d===d?V.j.n:0)+1}}
  V.c[k]=noteSuivante(c,g,t,type==='p');
  if(!g&&!S.err.some(x=>x.k===k&&x.d>=journee(t))){err(id,type==='p'?'Réviser, à rédiger':'Réviser',question(k));const x=S.err[S.err.length-1];x.k=k;V.u.e=x.d}
  save()};
const annuler=()=>{const V=S.rev,u=V.u;if(!u)return null;V.c[u.k]=u.c;V.j=u.j;if(u.e)S.err=S.err.filter(x=>!(x.k===u.k&&x.d===u.e));V.u=null;save();return u.k};
const question=k=>{const{id,t,k:i}=P[k],m=M[id];return t==='r'?m.retenir[i][1]:t==='c'?`On retire l'hypothèse « ${m.casser[i].h} ». ${m.casser[i].q}`:m.copie.q};

// ---------- sauvegarde sur disque, seulement avec « npm run servir » ----------
let disque=false,enVol=null,encore=0,relance=0,ecrit=0;
const alerte=t=>{const e=$('#alerte');if(e){e.textContent=t;e.hidden=!t}};
const envoi=async avant=>{let bon=false;try{const corps=JSON.stringify(S);bon=(await fetch('progression',{method:'PUT',headers:{'content-type':'application/json',...(avant?{'x-avant':avant}:{})},body:corps,keepalive:new Blob([corps]).size<6e4})).ok}catch(e){}
  if(bon)ecrit=Date.now();alerte(bon?'':'Le serveur ne répond plus. Ta progression reste dans ce navigateur : relance le lanceur, elle sera recopiée sur le disque.');return bon};
// Un envoi à la fois. Si une réponse arrive pendant l'envoi, on repart avec la dernière version.
const envoyer=avant=>{if(!disque||!plein(S))return;if(enVol){encore=1;return}clearTimeout(relance);
  enVol=envoi(avant).then(bon=>{enVol=null;if(encore){encore=0;envoyer()}else if(!bon)relance=setTimeout(envoyer,5000)})};
const lireDisque=async()=>{const r=await fetch('progression',{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!r.ok)throw 0;return r.status===204?null:r.json()};
// La plus récente gagne, et une progression vide ne remplace jamais rien. Renvoie vrai si l'on a pris celle du disque.
const accorder=d=>{const p=plein(d);if(p&&(!plein(S)||(d.maj||0)>(S.maj||0))){S=vide();charge(d);ranger();return true}if(plein(S)&&(!p||(S.maj||0)>(d.maj||0)))envoyer();return false};

// ---------- boîte à outils des laboratoires (paramètre K de monter) ----------
let sp=null;const ga=()=>{if(sp!==null){const s=sp;sp=null;return s}const u=1-Math.random(),v=2*Math.PI*Math.random(),r=Math.sqrt(-2*Math.log(u));sp=r*Math.sin(v);return r*Math.cos(v)};
const brow=(n,T=1)=>{const B=new Float64Array(n+1),s=Math.sqrt(T/n);for(let i=0;i<n;i++)B[i+1]=B[i]+s*ga();return B};
const prep=cv=>{const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;cv.width=w*d;cv.height=h*d;const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.font='14px "Source Sans 3",system-ui,sans-serif';return{c,w,h}};
const line=(c,xs,ys,col,lw,X,Y,dash=[])=>{c.strokeStyle=col;c.lineWidth=lw;c.setLineDash(dash);c.beginPath();for(let i=0;i<xs.length;i++)i?c.lineTo(X(xs[i]),Y(ys[i])):c.moveTo(X(xs[i]),Y(ys[i]));c.stroke();c.setLineDash([])};
const f2=v=>!isFinite(v)?'∞':Math.abs(v)>=1000?v.toLocaleString('fr-FR',{maximumFractionDigits:0}):v.toFixed(2).replace('.',',');
const seg=(id,o,v)=>`<div class="seg" id="${id}">${o.map(([k,t])=>`<button data-k="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
const onseg=(id,f)=>$('#'+id).querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#'+id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));f(b.dataset.k)});
const N01=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989422804*Math.exp(-x*x/2);const p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-p:p};
const K={$,ga,brow,prep,line,css,f2,seg,onseg,N01};

// ---------- bandeau ----------
const heroB=brow(900);
const hero=()=>{const{c,w,h}=prep($('#bm'));const lo=Math.min(...heroB),hi=Math.max(...heroB);line(c,[...heroB.keys()],heroB,'#ff7a5c',2.4,i=>i/900*w,v=>h-14-(v-lo)/(hi-lo||1)*Math.min(150,h*.4))};

// ---------- carte ----------
const noeud=id=>PLAN.missions.find(x=>x.id===id);
const apprendre=()=>S.tri==='apprendre',ordre=()=>apprendre()?PLAN.parcours.flatMap(p=>p[1]).map(noeud):PLAN.missions;
const commence=id=>{const s=S.m[id];return s&&(s.pari!=null||s.pr>0||s.debut)};
function carte(){
  const pretes=ordre().filter(n=>M[n.id]),enc=pretes.filter(n=>commence(n.id)&&!S.m[n.id].fin),nv=pretes.filter(n=>!commence(n.id)&&!reussites(n.id).length);
  const L=[...enc.map(n=>[n,'À continuer']),...nv.map(n=>[n,'À découvrir'])].slice(0,3),F=seance(),nb0=F.file.length;
  $('#seance').innerHTML=`<h2>Ta séance</h2><div class="se">${nb0?`<a href="#reviser" id="arev"><span>À réviser</span><b>${nb0} carte${nb0>1?'s':''}${F.papier?`, dont ${F.papier} à rédiger`:''}</b></a>`:''}${L.map(([n,t])=>`<a href="#${n.id}"><span>${t}</span><b>${n.t}</b></a>`).join('')||(nb0?'':'<p>Rien à refaire aujourd’hui.</p>')}</div>`;
  const nb=pretes.filter(n=>reussites(n.id).length).length;
  $('#depart').hidden=disque||plein(S);
  $('#compte').textContent=`${pretes.length} mission${pretes.length>1?'s':''} jouable${pretes.length>1?'s':''} sur ${PLAN.missions.length}, ${nb} réussie${nb>1?'s':''} sur papier.`;
  $('#tri').innerHTML=`<h3 class="h" id="tril">Trier les missions</h3>${seg('tris',[['','Par thème'],['apprendre','Pour apprendre']],apprendre()?'apprendre':'')}<p>${apprendre()?'Suis les numéros : une mission n’utilise que des notions déjà vues avant elle.':'Aucun ordre imposé. « Utilise » indique ce qu’il vaut mieux avoir fait avant.'}</p>`;
  $('#tris').setAttribute('role','group');$('#tris').setAttribute('aria-labelledby','tril');onseg('tris',k=>{S.tri=k;save();carte();$(`#tris [data-k="${k}"]`).focus({preventScroll:true})});
  const rang=new Map(ordre().map((n,i)=>[n.id,i+1])),parties=apprendre()?PLAN.parcours.map(([t,L])=>[`${t} <small>${rang.get(L[0])} à ${rang.get(L.at(-1))}</small>`,L.map(noeud)]):PLAN.mondes.map((t,m)=>[t,PLAN.missions.filter(n=>n.m===m)]);
  $('#map').innerHTML=parties.map(([t,L])=>!L.length?'':`<section><h3>${t}</h3><div class="g">${L.map(n=>{
    const ok=reussites(n.id).length,et=!M[n.id]?'Pas encore construite':aRevoir(n.id)?'À refaire aujourd’hui':ok?(prochaine(n.id)?`Réussie, à refaire le ${jour(prochaine(n.id))}`:'Réussie'):commence(n.id)?'En cours':'Jouer';
    return `<button id="n-${n.id}" class="n ${M[n.id]?'go':'no'} ${ok&&!aRevoir(n.id)?'done':''}"><b>${apprendre()?`<small>${rang.get(n.id)}.</small> `:''}${n.t}</b><span>${n.q}</span>${n.dep.length?`<em>Utilise : ${n.dep.map(d=>noeud(d).t.toLowerCase()).join(', ')}</em>`:''}<i>${et}</i></button>`}).join('')}</div></section>`).join('');
  tex($('#map'));
  PLAN.missions.forEach(n=>{const b=$('#n-'+n.id);b.onclick=()=>{if(M[n.id]){location.hash=n.id;return}document.querySelectorAll('.hi').forEach(e=>e.classList.remove('hi'));n.dep.forEach(d=>$('#n-'+d).classList.add('hi'))}});
}

// ---------- questions à choix ----------
function choix(el,o,{seed=7,fait=null,bon,faux}){
  const L=shuf(o,seed);
  el.innerHTML='<div class="opt">'+L.map(([x,i])=>`<button data-i="${i}">${md(x[0])}</button>`).join('')+'</div><div class="ret" aria-live="polite"></div>';
  const ret=el.querySelector('.ret');
  const fin=i=>el.querySelectorAll('button').forEach(b=>{const k=+b.dataset.i;if(o[k][1])b.classList.add('r');else if(k===i)b.classList.add('f');b.disabled=true});
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(o[i][1]){if(!faux)fin(i);bon(i,ret,fin)}else if(faux){b.classList.add('f');b.disabled=true;faux(i,ret)}else{fin(i);bon(i,ret,fin)}});
  if(fait!==null)fin(fait);
  return ret;
}
const fb=(el,ok,t,titre)=>{el.innerHTML=`<div class="fb ${ok?'r':'f'}"><b>${titre||(ok?'Juste.':'Faux.')}</b> ${md(titre?t:t.replace(/^(Oui|Non|Faux)\s*[:.]\s*(\S)/,(_,a,b)=>b.toUpperCase()))}</div>`;tex(el)};

// ---------- mission ----------
const ACTS=[['pari','Prédire'],['labo','Manipuler'],['pr','Prouver'],['cas','Casser'],['ret','Retenir'],['copie','Rédiger']];
const ok=(id,a)=>{const s=st(id),m=M[id];return a==='pari'?s.pari!==null:a==='labo'?!!s.labo:a==='pr'?s.pr>=m.preuve.length:a==='cas'?Object.keys(s.cas).length>=m.casser.length:a==='ret'?Object.keys(s.vus).length>=m.retenir.length:!!s.fin};
let cur=null,redessine=null;
function mission(id,force){
  cur=id;redessine=null;const m=M[id],s=st(id),el=$('#mission');
  const tete=`<p class="mut">${m.src}${s.essai>1?`, essai n° ${s.essai}`:''}</p><h2>${m.titre}</h2><p class="q">${md(m.q)}</p>`;
  const pied=`<p class="pied"><button class="lien" id="rec">Recommencer cette mission</button></p>`;
  if(m.type==='epreuve'){el.innerHTML=tete+'<div id="act"></div>'+pied;tex(el);epreuve(id,m,s,$('#act'))}
  else{
    const a=ACTS.some(x=>x[0]===(force||S.act[id]))?(force||S.act[id]):'pari';S.act[id]=a;save();
    el.innerHTML=tete+(m.rappels?`<details><summary>Ce dont tu as besoin</summary>${m.rappels.map(r=>`<p><b>${r[0]}</b> ${md(r[1])}</p>`).join('')}</details>`:'')+`<div id="acts" role="group" aria-label="Étapes de la mission">${ACTS.map(([k,t])=>`<button data-a="${k}" aria-pressed="${k===a}" class="${ok(id,k)?'d':''}">${t}</button>`).join('')}</div><div id="act"></div>`+pied;
    tex(el);el.querySelectorAll('#acts button').forEach(b=>b.onclick=()=>mission(id,b.dataset.a));
    ({pari,labo,pr,cas,ret,copie})[a](id,m,s,$('#act'));
  }
  let sur=0;$('#rec').onclick=e=>{if(!sur){sur=1;e.target.textContent='Confirmer : repartir de zéro (tes réussites sont gardées)';return}recommencer(id);mission(id);scrollTo(0,0)};
}
const marque=()=>document.querySelectorAll('#acts button').forEach(b=>b.classList.toggle('d',ok(cur,b.dataset.a)));
const suite=(el,a,t)=>{const p=document.createElement('p');p.innerHTML=`<button class="btn">${t}</button>`;p.firstChild.onclick=()=>{mission(cur,a);$('#acts').scrollIntoView({block:'start'})};el.append(p)};

function pari(id,m,s,el){
  el.innerHTML=`<h3>Avant toute explication, engage-toi</h3><p>${md(m.prediction.q)}</p><div id="c"></div>`;tex(el);
  const montre=(i,r)=>{const j=m.prediction.o[i][1];fb(r,j,m.prediction.f,j?'Bien vu.':'Raté, et c’est utile : tu sais maintenant ce que tu croyais.');suite(r,'labo','Vérifier dans le labo')};
  const r=choix($('#c'),m.prediction.o,{seed:graine(id,1),fait:s.pari,bon:(i,r)=>{s.pari=i;if(!m.prediction.o[i][1])err(id,'Prédire',m.prediction.o[i][0]);save();marque();montre(i,r)}});
  tex($('#c'));if(s.pari!==null)montre(s.pari,r);
}
function labo(id,m,s,el){
  el.innerHTML=`<p>${md(m.labo.intro)}</p><div class="lab"><canvas id="cv" role="img" aria-label="Simulation"></canvas><div id="ctl"></div></div><h3 class="h">Ton constat</h3><p>${md(m.labo.c)}</p><div id="c"></div>`;
  redessine=m.labo.monter($('#ctl'),$('#cv'),K)||null;tex(el);
  const vrai=m.labo.o.findIndex(x=>x[1]),gagne=r=>{fb(r,1,m.labo.o[vrai][2]);suite(r,'pr','Le prouver')};
  const r=choix($('#c'),m.labo.o,{seed:graine(id,2),fait:s.labo?vrai:null,bon:(i,r,fin)=>{fin(i);s.labo=1;save();marque();gagne(r)},faux:(i,r)=>{err(id,'Manipuler',m.labo.o[i][0]);fb(r,0,m.labo.o[i][2])}});
  tex($('#c'));if(s.labo)gagne(r);
}
const blocPreuve=p=>`${p.titre?`<h3 class="h">${p.titre}</h3>`:''}<p>${md(p.but)}</p><div class="scroll">$$\\displaystyle ${p.depart}$$</div>`;
function pr(id,m,s,el){
  const P=m.preuve,L=P.slice(0,s.pr).map(p=>(p.nouvelle?blocPreuve(p.nouvelle):'')+`<div class="ch"><small>${p.l[0]}</small><div class="scroll">$$\\displaystyle ${p.l[1]}$$</div></div>`).join(''),p=P[s.pr];
  el.innerHTML=blocPreuve({but:m.but,depart:m.depart})+L+(p?(p.nouvelle?blocPreuve(p.nouvelle):'')+`<h3 class="h">Étape ${s.pr+1} sur ${P.length}</h3><p>${md(p.q)}</p><div id="c"></div>`:`<div class="fb r"><b>Preuve complète.</b> Relis la chaîne de haut en bas : chaque ligne verte est le nom à écrire au-dessus du symbole sur ta copie.</div><p><button class="btn l" id="re">Reconstruire la preuve</button></p>`);
  tex(el);
  if(!p){$('#re').onclick=()=>{s.pr=0;save();mission(id,'pr')};suite(el,'cas','Casser les hypothèses');return}
  choix($('#c'),p.o,{seed:graine(id,10+s.pr),bon:()=>{s.pr++;save();mission(id,'pr');const c=document.querySelectorAll('.ch');c[c.length-1].scrollIntoView({block:'center'})},faux:(i,r)=>{err(id,`Prouver, étape ${s.pr+1}`,p.o[i][0]);fb(r,0,p.o[i][2])}});
  tex($('#c'));
}
function cas(id,m,s,el){
  el.innerHTML=`<p>Une hypothèse se comprend quand on l'enlève. Prédis d'abord ce qui casse.</p><div class="cas">${m.casser.map((c,k)=>`<div><p class="mut z">On retire l'hypothèse</p><h3>${c.h}</h3><p>${md(c.q)}</p><div id="k${k}"></div></div>`).join('')}</div><div id="s"></div>`;tex(el);
  const fini=()=>{if(ok(id,'cas')&&!$('#s').innerHTML)suite($('#s'),'ret','Retenir l’essentiel')};
  m.casser.forEach((c,k)=>{const d=$('#k'+k),v=(i,r)=>fb(r,c.o[i][1],c.e);
    const r=choix(d,c.o,{seed:graine(id,50+k),fait:s.cas[k]??null,bon:(i,r)=>{s.cas[k]=i;entrer(id,'c',k);if(!c.o[i][1])err(id,'Casser : '+c.h,c.o[i][0]);save();marque();v(i,r);fini()}});
    tex(d);if(s.cas[k]!=null)v(s.cas[k],r)});fini();
}
function ret(id,m,s,el){
  el.innerHTML=`<p>Tout ce que le cours énonce sur ce sujet. Réponds à voix haute ou sur papier, puis dévoile.</p><div class="cas">${m.retenir.map((r,k)=>`<div><p class="mut z">${r[0]}</p><p>${md(r[1])}</p><div id="r${k}">${s.vus[k]?`<div class="rep">${md(r[2])}</div>`:'<button class="btn l">Dévoiler</button>'}</div></div>`).join('')}</div><div id="s"></div>`;tex(el);
  const fini=()=>{if(ok(id,'ret')&&!$('#s').innerHTML)suite($('#s'),'copie','Rédiger sur papier')};
  m.retenir.forEach((r,k)=>{const b=$(`#r${k} button`);if(b)b.onclick=()=>{s.vus[k]=1;entrer(id,'r',k);save();$('#r'+k).innerHTML=`<div class="rep">${md(r[2])}</div><p><button class="lien">Je ne savais pas</button></p>`;tex($('#r'+k));$(`#r${k} .lien`).onclick=e=>{err(id,'Retenir, '+r[0],r[1]);e.target.textContent='Noté dans le carnet';e.target.disabled=true};marque();fini()}});fini();
}
const cases=(L,s,d=0)=>L.map((c,i)=>`<label class="ck"><input type="checkbox" id="ck${d+i}" ${s.ck[d+i]?'checked':''}><span>${md(c)}</span></label>`).join('');
const brancher=(n,s)=>{for(let i=0;i<n;i++)$('#ck'+i).onchange=e=>{s.ck[i]=e.target.checked;save()}};
function copie(id,m,s,el){
  const C=m.copie;
  el.innerHTML=`<h3>Prends une feuille. Ferme tout le reste.</h3><p>${md(C.q)}</p>${s.vu?`<div class="rep">${md(C.ref)}</div><h3 class="h">Compare, sois sévère</h3>${cases(C.ck,s)}<p><button class="btn" id="v">Valider ma copie</button> <button class="btn l" id="r">Refaire la copie</button></p><div id="rt" aria-live="polite"></div>`:`<p><button class="btn" id="o">J'ai fini, montrer la référence</button></p><p class="mut">Regarder la référence avant d'avoir écrit annule l'intérêt de la mission.</p>`}`;tex(el);
  if(!s.vu){$('#o').onclick=()=>{s.vu=1;s.ck=[];save();copie(id,m,s,el)};return}
  brancher(C.ck.length,s);$('#r').onclick=()=>{s.vu=0;s.ck=[];s.fin='';save();marque();copie(id,m,s,el)};
  const gagne=()=>fb($('#rt'),1,`Tu gagnes l'outil « ${m.outil[0]} ». Tu la rédigeras de nouveau le ${jour(prochaine(id))}.`,'Mission réussie.');
  $('#v').onclick=()=>{const rate=C.ck.filter((c,i)=>!s.ck[i]);if(rate.length){rate.forEach(c=>err(id,'Rédiger',c));fb($('#rt'),0,`Points non cochés : ${rate.length}. Ils sont dans ton carnet. Recommence la copie, pas la lecture.`,'Pas encore.')}else{if(!s.fin)reussir(id);marque();gagne()}};
  if(s.fin)gagne();
}
// Épreuve chronométrée : sujet, puis corrigé et grille.
function epreuve(id,m,s,el){
  const ck=m.sujet.flatMap(x=>x.ck);let d=0;
  el.innerHTML=!s.debut?`<p>Durée : ${m.duree} minutes. Pose ton téléphone, prends des feuilles.</p><p><button class="btn" id="go">Commencer l'épreuve</button></p>`
   :`<p id="tm" class="tm" role="timer"></p>${m.sujet.map(x=>{const n=d;d+=x.ck.length;return `<div class="ex"><h3 class="h">${x.t}</h3><p>${md(x.q)}</p>${s.vu?`<div class="rep">${md(x.ref)}</div>${cases(x.ck,s,n)}`:''}</div>`}).join('')}${s.vu?'<p><button class="btn" id="v">Compter mes points</button></p><div id="rt" aria-live="polite"></div>':'<p><button class="btn" id="o">Rendre ma copie et voir le corrigé</button></p>'}`;tex(el);
  if(!s.debut){$('#go').onclick=()=>{s.debut=Date.now();s.vu=0;s.ck=[];save();mission(id)};return}
  const tic=()=>{const e=$('#tm');if(!e||cur!==id)return;const r=Math.round((s.debut+m.duree*6e4-(s.rendu||Date.now()))/1000),a=Math.abs(r);e.textContent=s.vu?'Copie rendue':`${r<0?'Dépassement : ':'Temps restant : '}${Math.floor(a/60)} min ${String(a%60).padStart(2,'0')} s`;if(!s.vu)setTimeout(tic,1000)};tic();
  if(!s.vu){$('#o').onclick=()=>{s.vu=1;s.rendu=Date.now();save();mission(id)};return}
  brancher(ck.length,s);
  const bilan=()=>{const n=ck.filter((c,i)=>s.ck[i]).length;fb($('#rt'),n>=ck.length*.7,`${n} points sur ${ck.length}. ${n>=ck.length*.7?'Recommence-la quand tu veux, en bas de la page.':'Les points manqués sont dans ton carnet : reprends ces missions avant de recommencer.'}`,n>=ck.length*.7?'Épreuve réussie.':'Pas encore.')};
  $('#v').onclick=()=>{ck.forEach((c,i)=>s.ck[i]||err(id,'Épreuve',c));if(ck.filter((c,i)=>s.ck[i]).length>=ck.length*.7&&!s.fin)reussir(id);bilan()};if(s.fin)bilan();
}

// ---------- réviser ----------
let vue=null; // {k:clé de la carte affichée, r:réponse visible}
function reviser(){
  const t=Date.now(),F=seance(t),el=$('#reviser'),V=S.rev;
  if(!vue||!F.file.includes(vue.k))vue=F.file.length?{k:F.file[0],r:0}:null;
  const s=(n,a,b)=>`<span><b>${n}</b> ${n>1?b:a}</span>`;
  const tete=`<h2>Réviser</h2><p class="cpt">${s(F.nv,'nouvelle','nouvelles')}${s(F.enc,'en cours','en cours')}${s(F.rev,'à revoir','à revoir')}</p>`;
  const pied=`<p class="pied">${V.u?'<button class="lien" id="ann">Annuler la dernière réponse</button>':''}<label class="qt">Nouvelles cartes par jour <input type="number" id="qt" min="0" max="999" value="${V.n}"></label></p>`;
  let corps;
  if(vue){const{id,t:type,k:i}=P[vue.k],m=M[id],r=m.retenir[i],c=m.casser[i];
    const q=type==='r'?`<p>${md(r[1])}</p>`:type==='c'?`<p class="mut z">On retire l'hypothèse</p><h3>${md(c.h)}</h3><p>${md(c.q)}</p>`:`<h3>À rédiger sur papier. Ferme tout le reste.</h3><p>${md(m.copie.q)}</p>`;
    const a=type==='r'?`<p class="mut z">${r[0]}</p>${md(r[2])}`:type==='c'?`<p class="z"><b>${md(c.o.find(x=>x[1])[0])}</b></p><p>${md(c.e)}</p>`:md(m.copie.ref);
    corps=`<div id="fc" tabindex="-1"><p class="mut z">${m.titre}. <a class="lien" id="lm" href="#${id}">Ouvrir la mission</a></p><div class="fq">${q}</div>${vue.r?`<div class="rep">${a}</div>${type==='p'?`<h3 class="h">Compare, sois sévère</h3>${m.copie.ck.map(x=>`<label class="ck"><input type="checkbox"><span>${md(x)}</span></label>`).join('')}`:''}<div class="nt" role="group" aria-label="Ta note">${NOTES.map((n,g)=>`<button data-g="${g}"><b>${n}</b><span>${delai(noteSuivante(V.c[vue.k],g,t,type==='p'),t)}</span></button>`).join('')}</div><p class="mut tch">Clavier : 1 à 4 pour noter.</p>`:`<p><button class="btn" id="voir">Voir la réponse</button></p><p class="mut tch">Clavier : espace pour la réponse.</p>`}</div>`;
  }else if(!F.total)corps=`<p>Ton paquet est vide. Une carte y entre quand tu la rencontres dans une mission : une question dévoilée, une hypothèse cassée, une copie réussie.</p><p><a class="btn" href="#carte">Choisir une mission</a></p>`;
  else corps=`<p><b>C'est fini pour aujourd'hui.</b> ${isFinite(F.suivante)?`Prochaine révision le ${jour(F.suivante)}.`:''} ${F.attente?`${F.attente} nouvelle${F.attente>1?'s attendent':' attend'} : ${reste(journee(t,1))?'la suite demain, ou ':''}augmente le nombre de nouvelles par jour.`:''}</p><p><a class="btn" href="#carte">Retour à la carte</a></p>`;
  el.innerHTML=tete+corps+pied;tex(el);
  if(vue){$('#lm').onclick=()=>{S.act[P[vue.k].id]={r:'ret',c:'cas',p:'copie'}[P[vue.k].t]};if(vue.r)el.querySelectorAll('.nt button').forEach(b=>b.onclick=()=>donner(+b.dataset.g));else $('#voir').onclick=voir}
  if(V.u)$('#ann').onclick=()=>{vue={k:annuler(),r:0};reviser();montrer()};
  $('#qt').onchange=e=>{V.n=Math.min(999,Math.max(0,Math.round(+e.target.value)||0));save();if(!vue?.r)vue=null;reviser()};
}
// Le focus va sur la carte, jamais sur un bouton : la barre d'espace ne doit pas valider deux fois.
const montrer=()=>{const c=$('#fc');if(!c)return scrollTo(0,0);c.focus({preventScroll:true});if(c.getBoundingClientRect().top<0)c.scrollIntoView({block:'start'})};
const voir=()=>{if(vue&&!vue.r){vue.r=1;reviser();$('#fc').focus({preventScroll:true})}};
const donner=g=>{if(vue?.r){noter(vue.k,g);vue=null;reviser();montrer()}};
// e.code et non e.key : sur un clavier français, la touche 1 donne « & ».
const clavier=e=>{if($('#reviser').hidden||!vue||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const c=e.target,n=/^(?:Digit|Numpad)([1-4])$/.exec(e.code);
  if(e.code==='Space'){if(vue.r||c.closest?.('input,textarea,a,summary,button:not(#voir)'))return;e.preventDefault();voir()}
  else if(n&&vue.r&&!c.matches?.('textarea,input:not([type=checkbox])')){e.preventDefault();donner(n[1]-1)}};

// ---------- outils, carnet ----------
function outils(){
  const g=PLAN.missions.map(n=>n.id).filter(k=>M[k]&&M[k].outil&&reussites(k).length);
  $('#outils').innerHTML=`<h2>Outils gagnés</h2>${g.length?`<p>Tu as le droit de les citer sans les redémontrer.</p><div class="tl">${g.map(k=>{const o=M[k].outil,h=reussites(k);return `<div><h3>${o[0]}</h3>${o[1]}<p>${md(o[2])}</p><p class="mut">Réussites : ${h.length}, la dernière le ${jour(h[h.length-1])}.${prochaine(k)?` À refaire le ${jour(prochaine(k))}.`:''}</p></div>`}).join('')}</div>`:`<p>Rien pour l'instant. Un théorème n'arrive ici que lorsque tu l'as rédigé sur papier, sans regarder.</p><p><a class="btn" href="#carte">Choisir une mission</a></p>`}`;tex($('#outils'));
}
// Remplace la progression actuelle, après confirmation si elle n'est pas vide.
function importer(texte,refus){
  let d;try{d=JSON.parse(texte.replace(/^\uFEFF/,'').trim());if(!d.m||typeof d.m!=='object'||!Array.isArray(d.err))throw 0}catch(_){$('#gm').textContent=refus;return}
  if(!plein(d)){$('#gm').textContent='Cette progression est vide : rien n’a été changé.';return}
  const nb=x=>Object.values(x.m).filter(s=>s?.hist?.length||s?.fin).length,faire=()=>{S=vide();charge(d);rattraper();S.maj=Date.now();ranger();if(enVol)enVol.then(()=>envoyer('import'));else envoyer('import');carnet();$('#gm').textContent=`Progression reprise : ${nb(S)} mission${nb(S)>1?'s':''} réussie${nb(S)>1?'s':''}, ${taille(S.rev.c)} carte${taille(S.rev.c)>1?'s':''}.`};
  if(!plein(S))return faire();
  $('#gm').innerHTML=`Elle remplacera ta progression actuelle (${nb(S)} réussie${nb(S)>1?'s':''} contre ${nb(d)} dans l'import). <button class="btn" id="oui">Remplacer</button>`;$('#oui').onclick=faire;
}
async function copier(t,ou){try{await navigator.clipboard.writeText(t);ou.textContent='Copié.'}catch(_){ou.innerHTML='<textarea id="ta" readonly rows="6"></textarea>';$('#ta').value=t;$('#ta').select()}}
function carnet(){
  const e=[...S.err].reverse(),nom=x=>M[x.id]?.titre||x.id;
  $('#carnet').innerHTML=`<h2>Carnet d'erreurs</h2><p>Chaque erreur est notée ici. ${disque?'Copie la liste et colle-la à Claude : on ne travaille que là-dessus.':'Copie la liste et reprends ces points un par un.'}</p>${e.length?`<p><button class="btn" id="cp">Copier le carnet</button> <button class="btn l" id="vd">Vider</button> <span id="cm" role="status"></span></p><div id="log">${e.map(()=>'<div><b></b> <span class="mut"></span><br><span class="qo"></span></div>').join('')}</div>`:'<p class="mut">Aucune erreur pour l’instant. Si ça dure, tu joues trop prudemment.</p>'}
  <h3 class="h">Ta progression</h3><p>${disque?`Elle est écrite sur ton disque à chaque réponse, dans le dossier <b>sauvegarde</b>${ecrit?`. Dernière écriture à ${new Date(ecrit).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`:''}.`:'Elle reste dans ce navigateur et n’est envoyée à personne. Si tu effaces les données du navigateur, elle disparaît : télécharge-la de temps en temps.'}</p><p class="bts"><button class="btn" id="tl">Télécharger ma progression</button> <input type="file" id="fi" class="vh" accept=".json,.txt,application/json,text/plain"><label class="btn l" for="fi">Importer un fichier</label> <button class="btn l" id="ex">Copier ma progression</button> <span id="xm" role="status"></span></p><label for="im">Coller une progression</label><textarea id="im" rows="3"></textarea><p class="bts"><button class="btn l" id="ig">Reprendre celle-ci</button> <button class="btn l" id="raz">Tout recommencer</button></p><p id="gm" role="status"></p>`;
  document.querySelectorAll('#log>div').forEach((d,i)=>{const x=e[i];d.querySelector('b').textContent=nom(x);d.querySelector('.mut').textContent=`${x.ou}, ${jour(x.d)}`;d.querySelector('.qo').textContent=x.quoi});tex($('#carnet'));
  $('#ex').onclick=()=>copier(JSON.stringify(S),$('#xm'));
  $('#tl').onclick=()=>{const a=document.createElement('a'),d=new Date();a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`missions-cs-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);$('#gm').textContent='Fichier téléchargé.'};
  $('#ig').onclick=()=>importer($('#im').value,'Ce texte n’est pas une progression : colle-le en entier.');
  $('#fi').onchange=async e=>{const f=e.target.files[0];if(f)importer(await f.text(),`« ${f.name} » n'est pas une progression.`);e.target.value=''};
  let r=0;$('#raz').onclick=b=>{if(!r){r=1;b.target.textContent='Confirmer : tout effacer, réussites comprises';return}S=vide();encore=0;ranger();if(disque)(async()=>{await enVol;let bon=false;try{bon=(await fetch('progression',{method:'DELETE',headers:{'content-type':'application/json'}})).ok}catch(_){}ecrit=0;carnet();$('#gm').textContent=bon?'Tout est effacé. L’ancienne progression est gardée dans le dossier sauvegarde.':'Le serveur ne répond pas : la version du disque n’est pas effacée.'})();else carnet()};
  if(!e.length)return;
  let sur=0;$('#vd').onclick=b=>{if(!sur){sur=1;b.target.textContent='Confirmer : vider le carnet';return}S.err=[];save();carnet()};
  $('#cp').onclick=()=>copier('Mon carnet d’erreurs, calcul stochastique :\n'+e.map(x=>`- ${nom(x)} / ${x.ou} : « ${x.quoi} »`).join('\n'),$('#cm'));
}

// ---------- navigation ----------
function route(){
  const h=location.hash.slice(1),v=M[h]?'mission':['reviser','outils','carnet'].includes(h)?h:'carte';
  ['carte','mission','reviser','outils','carnet'].forEach(x=>$('#'+x).hidden=x!==v);$('#ti').hidden=v!=='carte';redessine=null;cur=null;vue=null;
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+(v==='mission'?'carte':v)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('header .w').style.paddingBottom=v==='carte'?'0':'14px';$('#bm').hidden=v!=='carte';
  if(v==='carte'){carte();hero()}else if(v==='mission')mission(h);else if(v==='reviser')reviser();else if(v==='outils')outils();else carnet();
  if(v!=='carte')scrollTo(0,0);
}
function lancer(){
  const go=async d=>{paquet();disque=!!$('meta[name=sauvegarde]');try{charge(JSON.parse(localStorage.getItem(KEY)))}catch(e){}charge(d);
    if(disque)try{accorder(await lireDisque())}catch(e){
      // Navigateur vide et disque illisible : jouer maintenant créerait une progression « plus récente » qui écraserait la vraie.
      if(!plein(S)){$('main').innerHTML='<section class="w" style="padding-block:34px 70px"><h2>Sauvegarde illisible</h2><p>Le serveur n’a pas pu lire ta progression. Rien n’a été effacé. Vérifie que la fenêtre du lanceur est ouverte, puis recharge la page.</p><p><button class="btn" onclick="location.reload()">Recharger</button></p></section>';return}
      alerte('La sauvegarde sur le disque est illisible pour le moment. Ta progression reste dans ce navigateur.')}
    if(rattraper())save();
    addEventListener('keydown',clavier);
    // Un autre onglet a répondu : on reprend sa version au lieu de l'écraser plus tard.
    addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{const n=JSON.parse(e.newValue);S=vide();charge(n);route()}catch(_){}});
    document.addEventListener('visibilitychange',async()=>{if(document.hidden)return;let pris=false;if(disque&&!enVol)try{pris=accorder(await lireDisque())}catch(e){}if(pris||!$('#carte').hidden||(!$('#reviser').hidden&&!vue))route()});
    addEventListener('hashchange',route);route();
    new ResizeObserver(()=>{if(!$('#carte').hidden)hero();redessine&&redessine()}).observe(document.body);
    new MutationObserver(()=>redessine&&redessine()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})};
  const hot=window.claude?.hot;hot?.snapshot(()=>S);hot?.ready?hot.ready(go):go(hot?.data);
}
return{ajouter:m=>{M[m.id]=m},lancer,tout:M,plein,cartes:{cle,journee,noteSuivante,delai,papierNeuf}};
})();
