/* Échecs et dames jouables à deux : le plateau, les gestes et la partie gardée. Les règles sont dans regles-plateau.js */
const CAMPS={noms:['Les Blancs','Les Noirs'],cols:['#fbf3e2','#241c2b']};
const PIED='<path d="M20 48h24q8 1 8 7 0 3-3 3H15q-3 0-3-3 0-6 8-7z"/>';
const DESSINS={
 p:PIED+'<circle cx="32" cy="22" r="9.5"/><path d="M27 29h10q1 11 8 20H19q7-9 8-20z"/><rect x="22" y="29" width="20" height="5" rx="2.5"/>',
 r:PIED+'<path d="M16 10q0-2 2-2h5q2 0 2 2v4h4v-4q0-2 2-2h2q2 0 2 2v4h4v-4q0-2 2-2h5q2 0 2 2v11q0 2-2 3l-3 2 2 23H19l2-23-3-2q-2-1-2-3z"/><path class="t" d="M22 27h20"/>',
 n:PIED+'<path d="M19 49c0-12 10-15 11-22-4 5-9 5-12 8-3 2-8-1-7-5 1-5 6-8 8-13 1-4 4-6 7-7l1-5q1-2 3 0l4 4c12 2 18 14 14 40z"/><circle class="o" cx="26" cy="18.500" r="2.200"/><path class="t" d="M38 16c5 5 7 13 6 24"/>',
 b:PIED+'<circle cx="32" cy="8" r="4"/><path d="M32 10c9 6 13 13 13 20 0 5-3 8-6 9l3 10H22l3-10c-3-1-6-4-6-9 0-7 4-14 13-20z"/><path class="t" d="M32 19v12M26.500 25h11M25 40h14"/>',
 q:PIED+'<circle cx="32" cy="9" r="4"/><circle cx="12" cy="17" r="3.800"/><circle cx="52" cy="17" r="3.800"/><path d="M11 18q1-1 2 0l9 11 8-18q2-2 4 0l8 18 9-11q1-1 2 0l-8 24 2 7H17l2-7z"/><path class="t" d="M20 41h24"/>',
 k:PIED+'<path d="M29.500 3h5v5h5v5h-5v6h-5v-6h-5V8h5z"/><path d="M32 23c4-6 20-6 20 5 0 7-6 11-7 14l1 7H18l1-7c-1-3-7-7-7-14 0-11 16-11 20-5z"/><path class="t" d="M32 25v13M20 41h24"/>'};
const PIECE_NOM={p:'pion',r:'tour',n:'cavalier',b:'fou',q:'dame',k:'roi',d:'dame'},VALEUR={p:1,n:3,b:3,r:5,q:9};
const dessin=(p,c)=>`<svg class="pc c${c}" viewBox="0 0 64 64" aria-hidden="true">${DESSINS[p.toLowerCase()]}</svg>`;
const jeton=(dame,c)=>`<svg class="pc jt c${c}" viewBox="0 0 64 64" aria-hidden="true"><circle class="b" cx="32" cy="35" r="26"/><circle cx="32" cy="30" r="26"/><circle class="t" cx="32" cy="30" r="17"/>${dame?'<path class="cour" d="M17 21l7.500 7L32 17l7.500 11 7.500-7-3 19H20z"/>':''}</svg>`;

function plateau(t,J,nom,cleGarde){
 const dames=J===DAMES,N=J.N,up=header(nom,CAMPS),lire=k=>{try{return localStorage.getItem(k)}catch(e){return null}},garder=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 A.classList.add('plat');A.classList.toggle('sans-pris',dames);
 A.insertAdjacentHTML('beforeend',`<div class="pris haut"></div><div class="plt" style="--n:${N}"><div class="cases"></div><div class="pieces"></div></div><div class="pris bas"></div><div class="outils"><button data-o="annuler"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3"/></svg>Annuler</button><button data-o="tourner" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10V2M8.500 5.500 12 2l3.500 3.500M12 14v8M8.500 18.500 12 22l3.500-3.500M3 12h18"/></svg>Face à face</button><button data-o="neuf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/></svg><span>Recommencer</span></button></div>`);
 const $a=q=>A.querySelector(q),plt=$a('.plt'),cases=$a('.cases'),pieces=$a('.pieces');
 let histo=[J.debut()],joues=[],L=[],sel=-1,hop=0,occupe=false,fini=false,els={},mot='';
 const s=()=>histo[histo.length-1],ici=i=>`translate(${i%N*100}%,${(i/N|0)*100}%)`,code=m=>dames?[m.de,...m.par].join('.')+(m.pris.length?'x'+m.pris.join('.'):''):m.de+'.'+m.a+(m.promo||'');
 for(let i=0;i<N*N;i++){const b=document.createElement('button');b.dataset.i=i;b.className=((i/N|0)+i%N)%2?'n':'';cases.append(b)}
 const poser=(i,p)=>{const e=document.createElement('i');e.innerHTML=dames?jeton(J.dame(p),J.camp(p)):dessin(p,J.camp(p));e.style.transform=ici(i);pieces.append(e);els[i]=e};
 const replacer=()=>{pieces.innerHTML='';els={};s().b.forEach((p,i)=>{if(p)poser(i,p)})};
 const bouge=(de,a)=>{const e=els[de];if(!e||de===a)return;pieces.append(e);e.style.transform=ici(a);delete els[de];if(els[a])els[a].remove();els[a]=e};
 // coups encore possibles pour la pièce choisie, compte tenu des sauts déjà faits dans une rafle
 let chemin=[];
 const possibles=()=>L.filter(m=>m.de===sel&&(!dames||chemin.every((x,k)=>m.par[k]===x)));
 const arrivees=()=>{const o=new Map();for(const m of possibles()){if(dames){if(!o.has(m.par[hop]))o.set(m.par[hop],m)}else o.set(m.a,m)}
  if(dames)for(const m of possibles())if(!o.has(m.a))o.set(m.a,m);return o};
 function peindre(){const d=joues[joues.length-1],o=sel<0?new Map():arrivees(),force=dames&&L.length&&L[0].pris.length&&!chemin.length,debut=new Set(L.map(m=>m.de)),x=s(),mat=!dames&&J.echec(x)?J.roi(x.b,x.t):-1,ou=chemin.length?chemin[chemin.length-1]:sel;
  [...cases.children].forEach((b,i)=>{const p=x.b[i],c=b.classList;c.toggle('sel',i===ou);c.toggle('va',o.has(i));c.toggle('prend',o.has(i)&&!dames&&!!(p||o.get(i).ep));c.toggle('der',!!d&&(d.de===i||d.a===i));c.toggle('oblige',force&&debut.has(i)&&sel<0);c.toggle('echec',i===mat);
   b.setAttribute('aria-label',`Rangée ${N-(i/N|0)}, colonne ${i%N+1}${p?`, ${PIECE_NOM[p.toLowerCase()]} ${J.camp(p)?'noir':'blanc'}`:''}${o.has(i)?', coup possible':''}`)});
  const tour=CAMPS.noms[x.t].replace('Les ','aux ').replace(/^./,l=>l.toUpperCase())+' de jouer';
  up(x.t,compte(),mot||(mat>=0?'Échec ! '+tour:force?'Prise obligatoire. '+tour:tour));
  $a('[data-o=annuler]').disabled=!joues.length&&!chemin.length;$a('[data-o=neuf]').disabled=!joues.length}
 function compte(){const b=s().b;if(dames)return [1,0].map(c=>20-b.filter(p=>J.camp(p)===c).length);
  // pièces perdues par chaque camp, montrées du côté de celui qui les a prises
  const perdues=[0,1].map(c=>Object.entries({q:1,r:2,b:2,n:2,p:8}).map(([k,n])=>k.repeat(Math.max(0,n-b.filter(p=>p===(c?k:k.toUpperCase())).length))).join('')),force=c=>b.reduce((a,p)=>a+(J.camp(p)===c?VALEUR[p.toLowerCase()]||0:0),0),e=force(0)-force(1);
  [['.bas',1,e],['.haut',0,-e]].forEach(([q,c,v])=>$a('.pris'+q).innerHTML=[...perdues[c]].map(k=>dessin(k,c)).join('')+(v>0?`<b>+${v}</b>`:''));return ['','']}
 function etat(){L=J.coups(s());sel=-1;hop=0;chemin=[];const f=J.fin(histo);
  if(f){fini=true;occupe=true;garder(cleGarde,null);mot=f.motif;peindre();if(!dames&&f.motif.startsWith('Échec'))BRUIT.cloche();t.later(()=>t.end(f.g,{noms:CAMPS.noms,titre:f.g<0?'':CAMPS.noms[f.g]+' gagnent !',motif:f.motif}),1500);return}
  garder(cleGarde,joues.length?joues.map(code).join(' '):null);peindre()}
 function valider(m){const avant=s();mot='';histo.push(J.jouer(avant,m));joues.push(m);
  if(!dames){const p=m.ep?m.a+(avant.t?-8:8):m.a,prise=avant.b[p];if(m.ep&&els[p]){els[p].remove();delete els[p]}bouge(m.de,m.a);if(m.roque)bouge(m.roque[0],m.roque[1]);
   if(m.promo){els[m.a].remove();poser(m.a,s().b[m.a])}prise?BRUIT.choc():BRUIT.jeton()}
  else{m.pris.forEach(i=>{if(els[i]){els[i].remove();delete els[i]}});if(s().b[m.a]!==avant.b[m.de]){els[m.a].remove();poser(m.a,s().b[m.a]);BRUIT.piece()}}
  etat()}
 // une rafle avance saut par saut, et continue seule dès qu'il n'y a plus qu'un chemin
 function sauter(vers){const de=chemin.length?chemin[chemin.length-1]:sel;bouge(de,vers);chemin.push(vers);hop++;const P=possibles(),m=P[0];(m.pris.length?BRUIT.choc:BRUIT.jeton)();
  if(m.pris[hop-1]!==undefined&&els[m.pris[hop-1]])els[m.pris[hop-1]].classList.add('prise');
  occupe=true;peindre();t.later(()=>{occupe=false;if(hop===m.par.length){valider(m);return}
   const seul=P.every(x=>x.a===m.a&&[...x.pris].sort().join()===[...m.pris].sort().join());if(seul||vise>=0)return sauter((vise>=0&&P.find(x=>x.a===vise)||m).par[hop]);peindre()},220)}
 let vise=-1;
 function aller(i){const m=arrivees().get(i);if(!m)return false;
  if(dames){const direct=possibles().some(x=>x.par[hop]===i);vise=direct?-1:i;sauter(direct?i:m.par[hop])}
  else if(m.promo)promotion(m);else valider(m);return true}
 function promotion(m){occupe=true;const c=s().t,e=document.createElement('div');e.className='promo'+(c&&A.classList.contains('face')?' tete':'');e.innerHTML=`<b>Votre pion devient</b><div>${['q','r','b','n'].map(k=>`<button data-k="${k}" aria-label="${PIECE_NOM[k]}">${dessin(k,c)}</button>`).join('')}</div>`;A.append(e);
  e.onclick=v=>{const b=v.target.closest('[data-k]');if(!b&&v.target!==e)return;e.remove();occupe=false;if(b)valider(L.find(x=>x.de===m.de&&x.a===m.a&&x.promo===b.dataset.k));else{sel=-1;replacer();peindre()}}}
 function toucher(i){if(occupe||fini)return;if(sel>=0&&aller(i))return;if(chemin.length)return;
  if(J.camp(s().b[i])!==s().t){sel=-1;peindre();return}
  if(sel===i){sel=-1;peindre();return}
  if(!L.some(m=>m.de===i)){sel=-1;mot=dames&&L[0].pris.length?'Il faut prendre avec une pièce entourée':!dames&&J.echec(s())?'Votre roi est en échec, protégez-le':'Cette pièce ne peut pas bouger';BRUIT.bande();peindre();mot='';return}
  BRUIT.tap(360);sel=i;peindre()}
 let glisse=null,avale=false;
 const caseSous=e=>{const r=cases.getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/r.width*N),l=Math.floor((e.clientY-r.top)/r.height*N);return c<0||l<0||c>=N||l>=N?-1:l*N+c};
 plt.onpointerdown=e=>{avale=false;const i=caseSous(e);if(glisse||occupe||fini||i<0||J.camp(s().b[i])!==s().t||chemin.length||!L.some(m=>m.de===i))return;glisse={i,x:e.clientX,y:e.clientY,id:e.pointerId,actif:false}};
 plt.onpointermove=e=>{const g=glisse;if(!g||g.id!==e.pointerId)return;const x=e.clientX-g.x,y=e.clientY-g.y;
  if(!g.actif){if(Math.hypot(x,y)<9)return;g.actif=true;try{plt.setPointerCapture(e.pointerId)}catch(z){}sel=g.i;pieces.append(els[g.i]);els[g.i].classList.add('tenue');peindre()}
  els[g.i].style.transform=`translate(${x}px,${y}px) ${ici(g.i)}`};
 plt.onpointerup=plt.onpointercancel=e=>{const g=glisse;if(!g||g.id!==e.pointerId)return;glisse=null;if(!g.actif)return;avale=true;const el=els[g.i];el.classList.remove('tenue');const i=e.type==='pointerup'?caseSous(e):-1;
  if(i===g.i||i<0||!aller(i)){el.style.transform=ici(g.i);if(i!==g.i){sel=-1;peindre()}}};
 plt.addEventListener('click',e=>{if(avale){avale=false;return}const b=e.target.closest('[data-i]');if(b)toucher(+b.dataset.i)});
 $a('[data-o=annuler]').onclick=()=>{if(occupe||fini)return;if(!chemin.length){histo.pop();joues.pop()}mot='';BRUIT.trait();replacer();etat()};
 const face=on=>{A.classList.toggle('face',on);$a('[data-o=tourner]').setAttribute('aria-pressed',on)};
 $a('[data-o=tourner]').onclick=()=>{const on=!A.classList.contains('face');face(on);garder('scores-face',on?'1':null);BRUIT.tap()};face(lire('scores-face')==='1');
 const neuf=$a('[data-o=neuf]'),txt=neuf.querySelector('span');let sur=false;
 neuf.onclick=()=>{if(occupe||fini)return;if(!sur){sur=true;txt.textContent='Effacer ?';neuf.classList.add('sur');t.later(()=>{sur=false;txt.textContent='Recommencer';neuf.classList.remove('sur')},2500);return}garder(cleGarde,null);launch(dames?jeuDames:jeuEchecs)};
 // partie laissée en cours : on rejoue les coups gardés
 for(const c of (lire(cleGarde)||'').split(' ').filter(Boolean)){const m=J.coups(s()).find(x=>code(x)===c);if(!m)break;histo.push(J.jouer(s(),m));joues.push(m)}
 replacer();if(joues.length)mot='Partie reprise. '+CAMPS.noms[s().t].replace('Les ','Aux ')+' de jouer';etat();if(!fini)mot=''}
function jeuEchecs(t){plateau(t,ECHECS,'Échecs','scores-echecs')}
function jeuDames(t){plateau(t,DAMES,'Dames','scores-dames')}
