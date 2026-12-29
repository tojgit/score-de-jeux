// Châssis commun des mises en scène du Carnet : étapes, chapitres, texte, questions. Un « rendu » dessine chaque image.
// Deux rendus : la table à quatre joueurs (partie.js) et le plateau libre (plus bas), pour les dés, la cible, les quilles, les figurines…
(function(){
const MOTIF={S:"M10 1C16 7 20 9 18 13 16 16 13 15 11 13L13 19H7L9 13C7 15 4 16 2 13 0 9 4 7 10 1Z",H:"M10 18C2 12 0 8 2 4.5 4 1.5 8 2 10 6 12 2 16 1.5 18 4.5 20 8 18 12 10 18Z",D:"M10 0 18 10 10 20 2 10Z",C:"M10 1a4.5 4.5 0 0 1 4 6.500 4.500 4.500 0 1 1-3 6.500L13 19H7l2-5a4.500 4.500 0 1 1-3-6.500A4.500 4.500 0 0 1 10 1Z"};
const NOM={S:"pique",H:"cœur",D:"carreau",C:"trèfle"},VAL={7:"7",8:"8",9:"9",X:"10",V:"valet",D:"dame",R:"roi",A:"as",C:"cavalier",1:"1"};
const motif=(s,k="")=>`<svg viewBox="0 0 20 20" ${k}><path d="${MOTIF[s]}" fill="currentColor"/></svg>`;
// Figures : un buste, et la coiffe qui distingue le valet, la dame et le roi
const COIFFE={R:'<path d="M8 13 6 2l6 5 4.500-6L21 7l6-5-2 11z" fill="#e0a52e"/>',D:'<path d="M8 25C5 12 10 6 16.500 6S28 12 25 25z" fill="#7a4a24"/><path d="M10 9l1-6 5.500 4L22 3l1 6z" fill="#e0a52e"/>',C:'<path d="M8 14C7 3 26 3 25 14z" fill="#8a8f9c"/><path d="M8 14h17" stroke="#e0a52e" stroke-width="3"/><path d="M16 5C12-3 24-4 29 2c-6-1-9 0-11 3z" fill="#e0a52e"/>',V:'<path d="M7 13C8 5 25 5 26 13z" fill="currentColor"/><path d="M24 9c5-1 6-6 5-9-5 1-7 5-5 9z" fill="#e0a52e"/>'};
const figure=v=>`<svg viewBox="0 0 33 44">${v==="D"?COIFFE.D:""}<path d="M1 44c0-12 7-16 15.500-16S32 32 32 44z" fill="currentColor"/><path d="M12 28l4.500 8 4.500-8z" fill="#e0a52e"/><circle cx="16.500" cy="19" r="8.500" fill="#f6d9b8"/><path d="M13 18v2M20 18v2" stroke="#1f2a44" stroke-width="1.800" stroke-linecap="round"/>${v==="R"?'<path d="M8.500 21c1 11 15 11 16 0-4 3-12 3-16 0z" fill="#8a8f9c"/>':'<path d="M14 23.500q2.500 2 5 0" stroke="#1f2a44" stroke-width="1.500" fill="none" stroke-linecap="round"/>'}${v==="D"?"":COIFFE[v]}</svg>`;
const nomCarte=c=>`${VAL[c[0]]} de ${NOM[c[1]]}`;
const calme=typeof matchMedia==="undefined"?{matches:true}:matchMedia("(prefers-reduced-motion:reduce)");
const lie=t=>t.replace(/ ([:;?!»])/g,"\u00a0$1").replace(/« /g,"«\u00a0");
const texteHTML=l=>lie(l.map(t=>/^<div/.test(t)?t:`<p>${t}</p>`).join(""));

// S : {etapes:[{chap,titre,texte,images,question}]} ; rendu(el,S,ctx) renvoie {dessiner(image,question),noeud(id),table}
function Etapes(el,S,rendu){
  let n=0,f=0,attente=null,avis=null;
  const chaps=[...new Set(S.etapes.map(e=>e.chap))];
  el.innerHTML=`<div class="pa-haut"></div><div class="pa-bas"><div class="pa-chap">${chaps.map(c=>`<button type="button">${c}</button>`).join("")}</div><div class="pa-txt" aria-live="polite"></div>
<div class="pa-cmd"><button type="button" class="pa-prec" aria-label="Étape précédente">‹</button><button type="button" class="pa-suiv"></button><span class="pa-num"></span></div></div>`;
  const q=s=>el.querySelector(s),txt=q(".pa-txt"),suiv=q(".pa-suiv"),bchap=[...el.querySelectorAll(".pa-chap button")];
  const etape=()=>S.etapes[n],fini=()=>f===etape().images.length-1,question=()=>fini()?etape().question:null;
  const bons=k=>[].concat(k.bon||k.carte);
  function choisir(id){const k=question();if(!k)return;if(bons(k).includes(id))return aller(n+1,true);
    avis=lie(typeof k.non==="function"?k.non(id):k.non[id]);ecrire();const d=R.noeud(id);d.classList.remove("non");void d.offsetWidth;d.classList.add("non")}
  const R=rendu(q(".pa-haut"),S,{choisir,redessiner:()=>dessiner()});
  const dessiner=()=>R.dessiner(etape().images[f],question());
  const contenu=e=>`<h3>${e.titre}</h3>${e.texte}`;
  function ecrire(){const e=etape();txt.innerHTML=contenu(e)+(avis?`<p class="avis">${avis}</p>`:"");
    suiv.textContent=n===S.etapes.length-1?(el.fin?"C’est compris":"Revoir depuis le début"):n===0?"Commencer":e.question?S.passer||"Voir la réponse":"Suivant";
    q(".pa-prec").disabled=!n;q(".pa-num").textContent=`${n+1} / ${S.etapes.length}`;
    bchap.forEach((b,i)=>{const l=S.etapes.map((x,j)=>x.chap===chaps[i]?j:-1).filter(j=>j>=0);b.style.setProperty("--av",Math.max(0,Math.min(1,(n-l[0]+1)/l.length))*100+"%");e.chap===chaps[i]?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current")})}
  function lire(){clearTimeout(attente);dessiner();if(!fini())attente=setTimeout(()=>{f++;lire()},etape().images[f].pause||720)}
  function aller(i,anime){el.scrollTop=0;clearTimeout(attente);n=i;avis=null;f=anime&&!calme.matches?0:etape().images.length-1;ecrire();lire()}
  function avancer(){if(!fini()){f=etape().images.length-1;return lire()}n===S.etapes.length-1?(el.fin?el.fin():aller(0)):aller(n+1,true)}
  suiv.onclick=avancer;q(".pa-prec").onclick=()=>n&&aller(n-1);
  bchap.forEach((b,i)=>b.onclick=()=>aller(S.etapes.findIndex(e=>e.chap===chaps[i]),true));
  el.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();avancer()}if(e.key==="ArrowLeft"&&n){e.preventDefault();aller(n-1)}});
  // La zone de texte garde la hauteur de la plus longue étape : les boutons ne bougent pas
  let largeur=0;const long=k=>{const l=typeof k.non==="object"?Object.values(k.non):[];return k.long||l.sort((a,b)=>b.length-a.length)[0]||""};
  const mesurer=()=>{if(R.table.clientWidth===largeur)return dessiner();largeur=R.table.clientWidth;const g=txt.innerHTML;txt.style.minHeight="";let m=0;for(const e of S.etapes){txt.innerHTML=contenu(e)+(e.question?`<p class="avis">${long(e.question)}</p>`:"");m=Math.max(m,txt.offsetHeight)}txt.innerHTML=g;txt.style.minHeight=m+"px";dessiner()};
  aller(0);mesurer();new ResizeObserver(mesurer).observe(R.table);document.fonts&&document.fonts.ready.then(()=>{largeur=0;mesurer()});
  if(calme.matches)el.querySelectorAll("svg").forEach(s=>s.pauseAnimations&&s.pauseAnimations());
  return{aller,avancer};
}
function cliquable(d,ok,nom){d.classList.toggle("choix",!!ok);if(ok){d.tabIndex=0;d.setAttribute("role","button");d.setAttribute("aria-label",nom)}else{d.removeAttribute("tabindex");d.removeAttribute("role");d.removeAttribute("aria-label")}}
const ecouter=(d,fn)=>{d.onclick=fn;d.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}}};
const faceFr=c=>`<div class="pa-face${"HD".includes(c[1])?" rouge":""}"><span>${c[0]==="X"?"10":c[0]}${motif(c[1])}</span>${"VDRC".includes(c[0])?figure(c[0]):motif(c[1])}</div>`;

// ---------- Plateau libre : scène de 360 × 340 unités, objets posés par leur centre ----------
const TYPES={
  // Texte : c = nom, gros, petit, bulle, note…
  txt:()=>"",
  brut:a=>a,
  carte:c=>carton(faceFr(c)),
  dos:()=>carton(""),
  // Carte numérotée : fond, encre, texte, petit texte
  num:a=>carton(`<div class="pa-face num" style="background:${a.f};color:${a.c||"#1f2a44"}"><span>${a.n}</span><em>${a.n}</em>${a.p?`<small>${a.p}</small>`:""}</div>`,a.dos),
  de:v=>`<div class="ob-de">${[1,2,3,4,5,6].map(k=>`<svg viewBox="0 0 48 48" data-v="${k}">${({1:[[24,24]],2:[[13,13],[35,35]],3:[[12,12],[24,24],[36,36]],4:[[13,13],[35,13],[13,35],[35,35]],5:[[12,12],[36,12],[24,24],[12,36],[36,36]],6:[[13,11],[35,11],[13,24],[35,24],[13,37],[35,37]]})[k].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="#1f2a44"/>`).join("")}</svg>`).join("")}</div>`,
  cible:a=>cible(a),
  zone:a=>zone(a),
  fleche:()=>`<svg width="60" height="64" viewBox="0 0 60 64" style="position:absolute;left:0;top:0;overflow:visible"><path d="M4 6 36 48" stroke="#0006" stroke-width="5"/><path d="M0 0 18 22" stroke="#e4e8ef" stroke-width="3"/><path d="M15 19 30 37" stroke="#e0a52e" stroke-width="7" stroke-linecap="round"/><path d="M28 32 50 43 44 58 26 43Z" fill="var(--c)" stroke="#fff" stroke-width="1.500"/></svg>`,
  fig:a=>figurine(a),
};
const carton=(face,dos="")=>`<div class="ob-carte"><div>${face}<div class="pa-dos" style="${dos}"></div></div></div>`;
const NUM=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const RAY={S:[107,162],s:[16,99],T:[99,107],D:[162,170]};
const pol=(r,a)=>`${(r*Math.sin(a)).toFixed(1)} ${(-r*Math.cos(a)).toFixed(1)}`;
const arc=(r1,r2,a,b)=>`M${pol(r2,a)}A${r2} ${r2} 0 0 1 ${pol(r2,b)}L${pol(r1,b)}A${r1} ${r1} 0 0 0 ${pol(r1,a)}Z`;
function cible({R=150}={}){let s='<circle r="206" fill="#141c30"/>';
  NUM.forEach((n,i)=>{const a=(i-.5)*Math.PI/10,b=a+Math.PI/10,p=i%2,x=pol(187,i*Math.PI/10).split(" ");
    for(const[k,c]of[["s",p?"#f3e7cc":"#2b3550"],["S",p?"#f3e7cc":"#2b3550"],["T",p?"#3d8a5f":"#c8323f"],["D",p?"#3d8a5f":"#c8323f"]])s+=`<path d="${arc(...RAY[k],a,b)}" fill="${c}" stroke="#d9d2c0" stroke-width=".8"/>`;
    s+=`<text x="${x[0]}" y="${+x[1]+8}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="23" fill="#fff">${n}</text>`});
  return `<svg width="${2*R}" height="${2*R}" viewBox="-206 -206 412 412" style="position:absolute;left:${-R}px;top:${-R}px">${s}<circle r="16" fill="#3d8a5f" stroke="#d9d2c0"/><circle r="7" fill="#c8323f"/></svg>`}
// Zone de la cible : « T20 », « D16 », « S5 » (le grand simple), « N20 » (tout le secteur), « 25 », « B » (le centre)
function zone({z,R=150}){const k=z[0],n=+z.slice(1),i=NUM.indexOf(n),a=(i-.5)*Math.PI/10,b=a+Math.PI/10;
  const d=z==="B"||z==="25"?`<circle r="${z==="B"?11:19}"/>`:k==="N"?`<path d="${arc(16,170,a,b)}"/>`:z==="DD"||z==="TT"?`<circle r="${z==="DD"?166:103}" style="fill:none;stroke-width:11"/>`:`<path d="${arc(...RAY[k],a,b)}"/>`;
  const p=k==="D"||k==="T"?viser(z,206):null;
  return `<svg class="ob-zone" width="${2*R}" height="${2*R}" viewBox="-206 -206 412 412" style="position:absolute;left:${-R}px;top:${-R}px;pointer-events:none">${d}${p&&n?`<circle class="main" cx="${p.x}" cy="${p.y}" r="26"/>`:""}</svg>`}
// Où se plante une fléchette : décalage par rapport au centre de la cible
function viser(z,R=150,dec=0){const k=z[0],e=R/206;if(z==="B")return{x:dec*e,y:dec*e};if(z==="25")return{x:11*e,y:-3*e};
  const i=NUM.indexOf(+z.slice(1)),a=i*Math.PI/10+dec*.02,r=z[0]==="X"?196:{S:135,s:60,T:103,D:166}[k];return{x:r*e*Math.sin(a),y:-r*e*Math.cos(a)}}
const points=z=>z==="B"?50:z==="25"?25:z[0]==="X"?0:+z.slice(1)*({T:3,D:2}[z[0]]||1);
// Figurines de l'appli Séances (figurines.js) ; {k:nom} animée, {k:nom,i:0} immobile, {pose:{…}} dessinée pour l'étape
const LIENS=[["S","E2",1],["E2","H2",1],["P","K2",1],["K2","F2",1],["S","P",0],["P","K",0],["K","F",0],["S","E",0],["E","H",0]];
function figurine({k,i,pose,l=300,prop,d}){const A=pose?{f:[pose],p:2,prop:prop||[]}:window.FIGURINES[k];let F=(i===undefined?A.f:[A.f[i]]).map(p=>{p={...p};for(const a of"EHKF")p[a+"2"]=p[a+"2"]||p[a];return p});
  const m=F.length,an=(attr,v)=>{v=[...v,v[0]];return new Set(v).size<2?"":`<animate attributeName="${attr}" dur="${d||A.p}s" repeatCount="indefinite" calcMode="spline" keyTimes="${v.map((_,j)=>(j/m).toFixed(3)).join(";")}" keySplines="${Array(m).fill(".4 0 .6 1").join(";")}" values="${v.join(";")}"/>`};
  let s=(A.prop||[]).map(p=>`<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}" stroke="#b8863a" stroke-width="3.500"/>`).join("")+'<path d="M8 104H152" stroke="#b9ab8e" stroke-width="2"/>';
  for(const[a,b,o]of LIENS)s+=`<line x1="${F[0][a][0]}" y1="${F[0][a][1]}" x2="${F[0][b][0]}" y2="${F[0][b][1]}" stroke="${o?"#8c93a3":"#1f2a44"}" stroke-width="6">${an("x1",F.map(p=>p[a][0]))}${an("y1",F.map(p=>p[a][1]))}${an("x2",F.map(p=>p[b][0]))}${an("y2",F.map(p=>p[b][1]))}</line>`;
  s+=`<circle cx="${F[0].head[0]}" cy="${F[0].head[1]}" r="8" fill="var(--c)">${an("cx",F.map(p=>p.head[0]))}${an("cy",F.map(p=>p.head[1]))}</circle>`;
  return `<svg width="${l}" height="${l*.7}" viewBox="0 0 160 112" style="position:absolute;left:${-l/2}px;top:${-l*.35}px;overflow:visible"><g fill="none" stroke-linecap="round">${s}</g></svg>`}

// Écriture d'un scénario : on pose des objets, on les déplace, « vue » photographie, « etape » referme l'étape
function Plateau(opt={}){
  const P={objets:{},etapes:[],chap:"",tete:null,opt},etat={};let images=[],ordre=0;
  P.add=(id,type,arg,p={},nom)=>{P.objets[id]={type,arg,nom};etat[id]={x:180,y:170,s:1,r:0,v:1,o:1,z:++ordre,c:"",t:"",...p};return id};
  P.m=(ids,p)=>{for(const id of[].concat(ids)){if(!etat[id])throw Error("objet inconnu "+id);Object.assign(etat[id],p)}return P};
  P.dessus=id=>P.m(id,{z:++ordre});P.cache=ids=>P.m(ids,{o:0});P.montre=ids=>P.m(ids,{o:1});P.lit=id=>etat[id];
  P.rang=(ids,cx,y,pas,s=1,p={})=>{ids.forEach((id,i)=>{P.m(id,{x:cx+(i-(ids.length-1)/2)*pas,y,s,z:++ordre,...p})});return P};
  P.vue=pause=>{images.push({o:JSON.parse(JSON.stringify(etat)),tete:P.tete&&JSON.parse(JSON.stringify(P.tete)),pause});return P};
  P.etape=(titre,texte,question)=>{if(!images.length)P.vue();else P.vue();P.etapes.push({chap:P.chap,titre:lie(titre),texte:texteHTML(texte),images,question});images=[];return P};
  // Fléchettes
  P.cible=(x=180,y=170,R=150)=>{P.C={x,y,R};P.add("cible","cible",{R},{x,y});for(const i of[1,2,3])P.add("fl"+i,"fleche",0,{o:0,x:330,y:360,s:1.6});return P};
  P.zone=(id,z)=>P.add(id,"zone",{z,R:P.C.R},{x:P.C.x,y:P.C.y,o:0},z);
  P.retirer=()=>P.m(["fl1","fl2","fl3"],{o:0,x:330,y:360,s:1.6});
  P.tir=(l,apres)=>{P.retirer();P.vue(350);l.forEach((z,i)=>{const p=viser(z,P.C.R,[0,2.600,-2.600][i]);P.m("fl"+(i+1),{o:1,x:P.C.x+p.x,y:P.C.y+p.y,s:P.C.R/190,z:++ordre});apres&&apres(z,i);P.vue(700)});return l.reduce((t,z)=>t+points(z),0)};
  return P;
}
function rendreP(haut,S,ctx){
  haut.innerHTML=`${S.etapes[0].images[0].tete?'<div class="pa-score"><div></div><span class="pa-atout vu"></span><div></div></div>':""}<div class="pa-table libre ${S.opt.fond||"vert"}" role="group" aria-label="${S.opt.nom||"La scène"}"><div class="pa-scene"></div></div>`;
  const table=haut.querySelector(".pa-table"),scene=haut.querySelector(".pa-scene"),E={},tete=haut.querySelector(".pa-score");
  for(const id in S.objets){const o=S.objets[id],d=E[id]=document.createElement("div");d.className="ob t-"+o.type;d.innerHTML=`<div class="ob-in">${TYPES[o.type](o.arg)}</div>`;ecouter(d,()=>d.classList.contains("choix")&&ctx.choisir(id));scene.append(d)}
  return{table,noeud:id=>E[id],dessiner(im,k){
    const e=Math.min(table.clientWidth/360,table.clientHeight/340);scene.style.transform=`translate(${(table.clientWidth-360*e)/2}px,${(table.clientHeight-340*e)/2}px) scale(${e})`;
    if(tete&&im.tete){const c=tete.children;[0,2].forEach(i=>{const x=im.tete[i];c[i].innerHTML=x?`${x[0]} <b>${x[1]}</b>`:""});c[1].innerHTML=im.tete[1]||"";c[1].classList.toggle("vu",!!im.tete[1])}
    for(const id in E){const d=E[id],o=im.o[id]||{...S.lit(id),o:0},oui=k&&k.choix.includes(id);d.className=`ob t-${S.objets[id].type} ${o.c}${o.v?" vue":""}`;d.style.transform=`translate(${o.x}px,${o.y}px) rotate(${o.r}deg) scale(${o.s})`;d.style.opacity=o.o;d.style.visibility=o.o?"visible":"hidden";d.style.zIndex=o.z+(oui?500:0);
      if(S.objets[id].type==="txt"&&d.dataset.t!==o.t){d.dataset.t=o.t;d.firstChild.innerHTML=lie(String(o.t))}
      if(S.objets[id].type==="de")d.dataset.de=o.t;
      cliquable(d,oui,S.objets[id].nom||o.t||id);oui||S.objets[id].type==="txt"&&o.o?d.removeAttribute("aria-hidden"):d.setAttribute("aria-hidden","true")}
  }};
}
Object.assign(window,{Etapes,Plateau,Mise:{NOM,VAL,nomCarte,motif,figure,faceFr,cliquable,ecouter,texteHTML,lie,points,viser,NUM},
  // Lance un scénario de plateau, ou l'exporte pour les vérifications
  Jouer(nom,P){(window.SCENARIOS=window.SCENARIOS||{})[nom]=P;if(typeof document!=="undefined")document.querySelectorAll(`[data-partie="${nom}"]`).forEach(e=>e.partie=Etapes(e,P,rendreP))}});
})();
