/* Règles des échecs et des dames, sans affichage. Une position n'est jamais modifiée : jouer() en rend une nouvelle.
   Cases numérotées de gauche à droite et de haut en bas ; camp 0 = Blancs (en bas), camp 1 = Noirs. */
const ECHECS=(()=>{
 const CAV=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],DROIT=[[0,1],[1,0],[0,-1],[-1,0]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]],TOUS=[...DROIT,...DIAG];
 const camp=p=>p===''?-1:p<'a'?0:1,dedans=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
 // roque : droits restants, KQ pour les Blancs, kq pour les Noirs ; ep : case de prise en passant ; demi : demi-coups sans prise ni pion
 const debut=()=>lire('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0');
 function lire(fen){const [b,t,q,e,d]=fen.split(' ');return {b:[...b.replace(/\//g,'').replace(/\d/g,n=>'.'.repeat(+n))].map(x=>x==='.'?'':x),t:t==='w'?0:1,q:q==='-'?'':q,ep:e==='-'?-1:(8-+e[1])*8+e.charCodeAt(0)-97,demi:+d||0}}
 function attaquee(b,i,par){const r=i>>3,c=i&7,p=x=>par?x:x.toUpperCase();
  const a=(y,x,q)=>dedans(y,x)&&b[y*8+x]===p(q),av=par?-1:1; // un pion blanc attaque vers le haut, donc vient d'en dessous
  if(a(r+av,c-1,'p')||a(r+av,c+1,'p')||CAV.some(([y,x])=>a(r+y,c+x,'n'))||TOUS.some(([y,x])=>a(r+y,c+x,'k')))return true;
  const loin=(dirs,q)=>dirs.some(([y,x])=>{for(let k=1;dedans(r+y*k,c+x*k);k++){const v=b[(r+y*k)*8+c+x*k];if(v)return v===p(q)||v===p('q')}return false});
  return loin(DROIT,'r')||loin(DIAG,'b')}
 const roi=(b,t)=>b.indexOf(t?'k':'K'),echec=s=>attaquee(s.b,roi(s.b,s.t),1-s.t);
 function jouer(s,m){const b=s.b.slice(),p=b[m.de],t=s.t,pris=m.ep?m.a+(t?-8:8):m.a,prise=b[pris];b[pris]='';b[m.de]='';b[m.a]=m.promo?(t?m.promo:m.promo.toUpperCase()):p;
  if(m.roque){const [x,y]=m.roque;b[y]=b[x];b[x]=''}
  let q=s.q;const perd=(i,l)=>{if(m.de===i||m.a===i)q=[...q].filter(x=>!l.includes(x)).join('')};perd(60,'KQ');perd(4,'kq');perd(63,'K');perd(56,'Q');perd(7,'k');perd(0,'q');
  const pion=p.toLowerCase()==='p';
  return {b,t:1-t,q,ep:pion&&Math.abs(m.a-m.de)===16?(m.a+m.de)/2:-1,demi:pion||prise?0:s.demi+1}}
 function coups(s){const {b,t}=s,L=[],mettre=(de,a,x)=>{const m={de,a,...x};if(!attaquee(jouer(s,m).b,roi(jouer(s,m).b,t),1-t))L.push(m)};
  b.forEach((p,i)=>{if(camp(p)!==t)return;const r=i>>3,c=i&7,k=p.toLowerCase();
   if(k==='p'){const d=t?1:-1,fin=r+d===(t?7:0),va=(a,x)=>fin?['q','r','b','n'].forEach(promo=>mettre(i,a,{promo})):mettre(i,a,x);
    if(!b[i+d*8]){va(i+d*8);if(r===(t?1:6)&&!b[i+d*16])mettre(i,i+d*16)}
    for(const x of [-1,1])if(dedans(r+d,c+x)){const a=i+d*8+x;if(camp(b[a])===1-t)va(a);else if(a===s.ep)mettre(i,a,{ep:true})}
    return}
   const court=k==='n'||k==='k';for(const [y,x] of k==='n'?CAV:k==='r'?DROIT:k==='b'?DIAG:TOUS)for(let n=1;dedans(r+y*n,c+x*n);n++){const a=(r+y*n)*8+c+x*n;if(camp(b[a])===t)break;mettre(i,a);if(b[a]||court)break}
   if(k==='k'&&!attaquee(b,i,1-t)){const h=t?0:56;
    if(s.q.includes(t?'k':'K')&&!b[h+5]&&!b[h+6]&&!attaquee(b,h+5,1-t))mettre(i,h+6,{roque:[h+7,h+5]});
    if(s.q.includes(t?'q':'Q')&&!b[h+1]&&!b[h+2]&&!b[h+3]&&!attaquee(b,h+3,1-t))mettre(i,h+2,{roque:[h,h+3]})}});
  return L}
 const cle=s=>s.b.map(x=>x||'.').join('')+s.t+s.q+(coups(s).some(m=>m.ep)?s.ep:'');
 function materielInsuffisant(b){const r=[];b.forEach((p,i)=>{if(p&&p.toLowerCase()!=='k')r.push([p.toLowerCase(),((i>>3)+(i&7))%2])});
  return !r.length||r.length===1&&'bn'.includes(r[0][0])||r.every(x=>x[0]==='b'&&x[1]===r[0][1])}
 // null tant que la partie continue, sinon {g: camp gagnant ou -1, motif}
 function fin(histo){const s=histo[histo.length-1];
  if(!coups(s).length)return echec(s)?{g:1-s.t,motif:'Échec et mat'}:{g:-1,motif:`Pat : les ${s.t?'Noirs':'Blancs'} ne peuvent plus jouer`};
  if(materielInsuffisant(s.b))return {g:-1,motif:'Plus assez de pièces pour faire mat'};
  if(s.demi>=100)return {g:-1,motif:'50 coups sans prise ni pion avancé'};
  if(s.demi>=8){const k=cle(s);if(histo.filter(x=>x.t===s.t&&cle(x)===k).length>=3)return {g:-1,motif:'Trois fois la même position'}}
  return null}
 return {N:8,debut,lire,camp,coups,jouer,echec,roi,fin}})();

/* Dames françaises : 100 cases, prise obligatoire et majoritaire, dame volante. p/P : pion et dame blancs en majuscules (P, D), noirs en minuscules (p, d) */
const DAMES=(()=>{
 const DIAG=[[-1,-1],[-1,1],[1,-1],[1,1]],camp=p=>p===''?-1:p<'a'?0:1,dedans=(r,c)=>r>=0&&r<10&&c>=0&&c<10,dame=p=>p==='D'||p==='d';
 const debut=()=>({b:Array.from({length:100},(_,i)=>{const r=i/10|0;return (r+i%10)%2?(r<4?'p':r>5?'P':''):''}),t:0,demi:0,finale:0});
 // toutes les rafles d'une pièce : chemin des cases d'arrivée et pièces prises (retirées seulement à la fin)
 function rafles(b,de){const p=b[de],t=camp(p),L=[],vide=i=>b[i]===''||i===de;
  (function suite(i,par,pris){const r=i/10|0,c=i%10;let encore=false;
   for(const [y,x] of DIAG){let k=1;if(dame(p))while(dedans(r+y*k,c+x*k)&&vide((r+y*k)*10+c+x*k))k++;
    if(!dedans(r+y*k,c+x*k))continue;const v=(r+y*k)*10+c+x*k;if(vide(v)||camp(b[v])!==1-t||pris.includes(v))continue;
    for(let n=k+1;dedans(r+y*n,c+x*n)&&vide((r+y*n)*10+c+x*n);n++){encore=true;suite((r+y*n)*10+c+x*n,[...par,(r+y*n)*10+c+x*n],[...pris,v]);if(!dame(p))break}}
   if(!encore&&pris.length)L.push({de,par,pris,a:i})})(de,[],[]);
  return L}
 function coups(s){const {b,t}=s;let R=[];b.forEach((p,i)=>{if(camp(p)===t)R.push(...rafles(b,i))});
  if(R.length){const max=Math.max(...R.map(m=>m.pris.length));return R.filter(m=>m.pris.length===max)}
  const L=[];b.forEach((p,i)=>{if(camp(p)!==t)return;const r=i/10|0,c=i%10;
   for(const [y,x] of DIAG){if(!dame(p)&&y!==(t?1:-1))continue;for(let k=1;dedans(r+y*k,c+x*k)&&!b[(r+y*k)*10+c+x*k];k++){const a=(r+y*k)*10+c+x*k;L.push({de:i,par:[a],pris:[],a});if(!dame(p))break}}});
  return L}
 // finales réduites : une dame seule contre une à trois pièces, dont une dame au moins
 function limite(b){const n=[[0,0],[0,0]];b.forEach(p=>{if(p)n[camp(p)][dame(p)?1:0]++});
  for(const t of [0,1]){const [p,d]=n[t],[q,e]=n[1-t];if(!p&&d===1&&e){if(q+e<=2)return 10;if(q+e===3)return 32}}return 0}
 function jouer(s,m){const b=s.b.slice(),p=b[m.de],r=m.a/10|0;b[m.de]='';m.pris.forEach(i=>b[i]='');b[m.a]=p==='P'&&r===0?'D':p==='p'&&r===9?'d':p;
  const l=limite(b);return {b,t:1-s.t,demi:!dame(p)||m.pris.length?0:s.demi+1,finale:l&&l===limite(s.b)?s.finale+1:0}}
 const cle=s=>s.b.map(x=>x||'.').join('')+s.t;
 function fin(histo){const s=histo[histo.length-1];
  if(!s.b.some(p=>camp(p)===s.t))return {g:1-s.t,motif:'Toutes les pièces sont prises'};
  if(!coups(s).length)return {g:1-s.t,motif:`Les ${s.t?'Noirs':'Blancs'} sont bloqués`};
  if(s.demi>=50)return {g:-1,motif:'25 coups de dames sans prise'};
  const l=limite(s.b);if(l&&s.finale>=l)return {g:-1,motif:'Trop peu de pièces pour gagner'};
  if(s.demi>=8){const k=cle(s);if(histo.filter(x=>cle(x)===k).length>=3)return {g:-1,motif:'Trois fois la même position'}}
  return null}
 return {N:10,debut,camp,dame,coups,jouer,fin}})();
