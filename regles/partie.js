// Table à quatre joueurs pour les mises en scène de cartes (Belote…), dessinée pour le châssis etapes.js.
// État d'une image : mains[4], pli[], tas[2], pioche[], retourne, points[2], dit, actif, atout, valeurs, compte…
// Places : 0 vous (en bas), 1 à droite, 2 en face, 3 à gauche. On joue dans le sens inverse des aiguilles d'une montre.
(function(){
const {nomCarte,faceFr,cliquable,ecouter}=Mise;
function rendre(el,S,ctx){
  let ouvert=false;
  el.innerHTML=`<div class="pa-score"><div>Nous <b>0</b></div><span class="pa-atout"></span><div>Eux <b>0</b></div></div>
<div class="pa-table" role="group" aria-label="La table de jeu"><div class="pa-camp">Eux</div><div class="pa-camp">Nous</div>${S.joueurs.map(j=>`<div class="pa-nom">${j}<small></small></div>`).join("")}<div class="pa-dit"></div>
<button class="pa-oeil" type="button" aria-pressed="false" aria-label="Voir toutes les mains" title="Voir toutes les mains"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>`;
  const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)];
  const table=q(".pa-table"),noms=qa(".pa-nom"),dit=q(".pa-dit"),oeil=q(".pa-oeil"),scores=qa(".pa-score b"),camps=qa(".pa-camp");
  const E={};
  for(const c of S.cartes){const d=E[c]=document.createElement("div");d.className="pa-carte";
    d.innerHTML=`<div>${faceFr(c)}<div class="pa-dos"></div></div><div class="pa-pts"></div>`;ecouter(d,()=>d.classList.contains("choix")&&ctx.choisir(c));table.append(d)}
  function dessiner(s,question){
    const W=table.clientWidth,H=table.clientHeight,L=60,T=87,gr=W<600;
    const k0=gr?Math.min(1,W/370):1.2,k1=gr?.62:.74,kp=gr?.9:1.05,cx=W/2,cy=H*(gr?.46:.47);
    const pos={};let z=1;const met=(c,x,y,k,vue,o={})=>{pos[c]={x:x-L*k/2,y,k,vue,z:z++,...o}};
    s.pioche.forEach((c,i)=>met(c,s.retourne?cx-L*.62:cx-i*.25,cy-T/2*kp-i*.3,kp,false));
    if(s.retourne)met(s.retourne,cx+L*.62,cy-T/2*kp,kp,true);
    const rang=T*k1+(gr?14:22),haut=[(gr?36:46)+2*rang+(gr?26:34),gr?36:46];
    if(s.compte){[1,0].forEach(e=>{const l=S.trier(s.tas[e],s.atout),par=Math.min(10,Math.ceil(l.length/2)),pas=Math.min((W-24-L*k1)/(par-1),L*k1+8),y0=haut[e];
        l.forEach((c,i)=>{const r=Math.floor(i/par),nb=Math.min(par,l.length-r*par);met(c,cx+(i%par-(nb-1)/2)*pas,y0+r*rang,k1,true,{pts:true})})})}
    else s.tas.forEach((l,e)=>l.forEach((c,i)=>met(c,(e?26:W*(gr?.24:.2))+i*.4,(e?12:H-T*k0-(gr?54:66))-i*.3,.42,false)));
    s.mains.forEach((m,p)=>{const l=S.trier(m,s.atout),nb=l.length;l.forEach((c,i)=>{const v=ouvert||!p;
      if(!p){const pas=Math.min(L*k0+4,(W-20-L*k0)/Math.max(1,nb-1));met(c,cx+(i-(nb-1)/2)*pas,H-T*k0-(s.valeurs?18:10),k0,true,{pts:s.valeurs,choix:!!question})}
      else if(p===2){const pas=gr?15:32;met(c,cx+(i-(nb-1)/2)*pas,36,k1,v)}
      else{const pas=gr?14.5:23;met(c,p===1?W-8-L*k1/2:8+L*k1/2,H*(gr?.27:.22)+i*pas,k1,v,{cote:true})}})});
    const DEC=[[0,.36],[.98,0],[0,-.36],[-.98,0]];
    s.pli.forEach(([p,c])=>met(c,cx+DEC[p][0]*L*kp,cy-T/2*kp+DEC[p][1]*T*kp,kp,true,{gagne:s.gagnant===p}));
    for(const c in E){const d=E[c],o=pos[c];if(!o)continue;d.style.transform=`translate(${o.x}px,${o.y}px) scale(${o.k})`;d.style.transformOrigin="0 0";d.style.zIndex=o.z+(o.gagne?40:0);
      d.classList.toggle("vue",!!o.vue);d.classList.toggle("gagne",!!o.gagne);d.classList.toggle("pts",!!o.pts);d.classList.toggle("cote",!!o.cote);
      if(o.pts){const v=S.valeur(c,s.atout);d.lastChild.textContent=v;d.classList.toggle("nul",!v)}
      cliquable(d,o.choix,"Jouer le "+nomCarte(c));
      if(o.vue)d.removeAttribute("aria-hidden");else d.setAttribute("aria-hidden","true")}
    noms.forEach((e,p)=>{e.style.display=s.compte?"none":"";e.classList.toggle("actif",s.actif===p);e.lastChild.textContent=p===s.preneur?"a pris":p===S.donneur?"donneur":"";
      const w=e.offsetWidth,h=e.offsetHeight,x=[cx-w/2,W-8-w,cx-w/2,8][p],y=[H-T*k0-(s.valeurs?18:10)-h-7,H*(gr?.27:.22)-h-6,7,H*(gr?.27:.22)-h-6][p];e.style.left=x+"px";e.style.top=y+"px"});
    dit.classList.toggle("vu",!!s.dit);if(s.dit){const[p,t]=s.dit;dit.textContent=t;const w=dit.offsetWidth;dit.style.left=[cx-w/2,W-w-L*k1-16,cx-w/2,L*k1+16][p]+"px";dit.style.top=[H-T*k0-86,H*.36,36+T*k1+6,H*.36][p]+"px"}
    camps.forEach((e,i)=>{e.classList.toggle("vu",!!s.compte);e.style.top=haut[1-i]-25+"px"});
    scores.forEach((e,i)=>e.textContent=s.points[i]);
    const a=q(".pa-atout");a.classList.toggle("vu",!!s.atout);if(s.atout)a.innerHTML=`Atout <i>${{H:"♥",D:"♦",S:"♠",C:"♣"}[s.atout]}</i>`;
    oeil.style.display=s.compte?"none":"";
  }
  oeil.onclick=()=>{ouvert=!ouvert;oeil.setAttribute("aria-pressed",ouvert);ctx.redessiner()};
  return{table,dessiner,noeud:c=>E[c]};
}
window.Partie=(el,S)=>Etapes(el,S,rendre);
})();
