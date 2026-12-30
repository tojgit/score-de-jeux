/* Le robot des échecs et des dames. Il tourne à part (Worker) pour ne jamais figer l'écran ; sans Worker, choisirCoup() est appelé directement. */
if(typeof importScripts==='function'&&typeof ECHECS==='undefined'){importScripts('regles-plateau.js');onmessage=e=>postMessage(choisirCoup(e.data.jeu,e.data.histo,e.data.niveau))}
/* prof : coups calculés d'avance ; flou : hésitation, en centièmes de pion, qui le laisse choisir un coup moins bon ; ms : temps de réflexion au plus */
const NIVEAUX=[{nom:'Débutant',prof:1,flou:260,ms:400},{nom:'Facile',prof:2,flou:90,ms:600},{nom:'Moyen',prof:3,flou:25,ms:900},{nom:'Fort',prof:9,flou:0,ms:1500}];
const choisirCoup=(()=>{
 const PRIX={p:100,n:320,b:330,r:500,q:900,k:0},STOP={};
 // valeur d'une case pour les Blancs, rangée du haut d'abord
 const T={p:'0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0',
  n:'-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50',
  b:'-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20',
  r:'0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0',
  q:'-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20',
  k:'-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20'};
 for(const k in T)T[k]=T[k].split(',').map(Number);
 const centre=i=>14-2*(Math.abs((i>>3)-3.5)+Math.abs((i&7)-3.5));
 function valeurEchecs(s){let v=0,gros=0;const rois=[0,0];
  for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const n=p>='a',k=n?p:p.toLowerCase();if(k==='k'){rois[n?1:0]=i;continue}if(k!=='p')gros+=PRIX[k];const x=PRIX[k]+T[k][n?i^56:i];v+=n?-x:x}
  // en finale, le roi va au centre et repousse l'autre vers le bord, sinon il reste à l'abri
  if(gros<2600){const [a,b]=rois,d=Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7)));v+=2*(centre(a)-centre(b));if(Math.abs(v)>300)v+=(v>0?1:-1)*(14-2*d)*2}else v+=T.k[rois[0]]-T.k[rois[1]^56];
  return s.t?-v:v}
 function valeurDames(s){let v=0;for(let i=0;i<100;i++){const p=s.b[i];if(!p)continue;const n=p>='a',r=n?i/10|0:9-(i/10|0),c=i%10,x=p==='d'||p==='D'?320:100+r*2+(r===0?8:0)+(c>1&&c<8?3:0);v+=n?-x:x}return s.t?-v:v}
 return function(jeu,histo,niveau){
  const ech=jeu==='echecs',J=ech?ECHECS:DAMES,N={...NIVEAUX[niveau]},valeur=ech?valeurEchecs:valeurDames,s0=histo[histo.length-1],limite=Date.now()+N.ms;if(histo.length<9)N.flou=Math.max(N.flou,30); // des débuts de partie variés
  let noeuds=0,urgent=false;
  const prise=(s,m)=>ech?(m.ep?100:s.b[m.a]?PRIX[s.b[m.a].toLowerCase()]*10-PRIX[s.b[m.de].toLowerCase()]:0)+(m.promo==='q'?9000:0):m.pris.length;
  const trier=(s,L)=>L.map(m=>[prise(s,m),m]).sort((a,b)=>b[0]-a[0]);
  function chercher(s,prof,a,b,pli){if(urgent&&(++noeuds&127)===0&&Date.now()>limite)throw STOP;
   if(s.demi>=(ech?100:50))return 0;
   const L=J.coups(s),echec=ech&&(prof<=0||!L.length)&&J.echec(s);
   if(!L.length)return ech&&!echec?0:-100000+pli;
   let O=trier(s,L),m0=-1e9;
   if(prof<=0){const force=ech?echec&&prof>-3:L[0].pris.length>0;if(!force){m0=valeur(s);if(!ech||m0>=b||prof<-6)return m0;if(m0>a)a=m0;O=O.filter(x=>x[0]);if(!O.length)return m0}}
   for(const [,m] of O){const v=-chercher(J.jouer(s,m),prof-1,-b,-a,pli+1);if(v>m0)m0=v;if(v>a)a=v;if(a>=b)break}
   return m0}
  const memes=s=>histo.some(x=>x.t===s.t&&x.b.every((p,i)=>p===s.b[i]));
  let R=trier(s0,J.coups(s0)).map(x=>({m:x[1],s:J.jouer(s0,x[1]),v:0,h:Math.random()*N.flou}));if(R.length<2)return R[0]&&R[0].m;
  R.forEach(r=>r.deja=memes(r.s));let choix=R[0].m;
  try{for(let p=1;p<=N.prof;p++){let mieux=-1e9;
    for(const r of R){r.v=r.deja?0:-chercher(r.s,p-1,-1e9,-(mieux-N.flou-1),1);if(r.v>mieux)mieux=r.v}
    R=R.map(r=>[r,r.v+r.h]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);choix=R[0].m;if(mieux>90000)break;urgent=true}}
  catch(e){if(e!==STOP)throw e}
  return choix}})();
