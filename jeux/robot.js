/* Le robot de la salle de jeux : échecs, dames, quatre à la suite, petits carrés. Il tourne à part (Worker) pour ne jamais figer l'écran ; sans Worker, choisirCoup() est appelé directement. */
if(typeof importScripts==='function'&&typeof ECHECS==='undefined'){importScripts('regles-plateau.js');onmessage=e=>postMessage(choisirCoup(e.data.jeu,e.data.histo,e.data.niveau))}
/* prof : coups calculés d'avance ; flou : hésitation, en centièmes de pion, qui le laisse choisir un coup moins bon ; ms : temps de réflexion au plus */
const NIVEAUX=[{nom:'Débutant',prof:1,flou:260,ms:400},{nom:'Facile',prof:2,flou:90,ms:600},{nom:'Moyen',prof:3,flou:25,ms:900},{nom:'Fort',prof:20,flou:0,ms:1500}];
const choisirCoup=(()=>{
 const STOP={};
 // valeur d'une case pour les Blancs, rangée du haut d'abord
 const T={p:'0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0',
  n:'-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50',
  b:'-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20',
  r:'0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0',
  q:'-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20',
  k:'-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20'};
 for(const k in T)T[k]=T[k].split(',').map(Number);
 const centre=i=>14-2*(Math.abs((i>>3)-3.5)+Math.abs((i&7)-3.5));
 /* Moteur d'échecs du robot : même règles que ECHECS, mais sur un seul échiquier modifié puis remis en place, bien plus rapide.
    Pièces : 1 pion, 2 cavalier, 3 fou, 4 tour, 5 dame, 6 roi, négatives pour les Noirs. Coup : départ + arrivée*64 + genre*4096 (1 en passant, 2 roque, 3 double pas, 4 dame). */
 const LETTRES=' pnbrqk',PX=[0,100,320,330,500,900,0],TAB=[null,...'pnbrq'].map(k=>k&&T[k]);
 const cases=(i,dirs,loin)=>dirs.map(([y,x])=>{const l=[];for(let r=(i>>3)+y,c=(i&7)+x;r>=0&&r<8&&c>=0&&c<8;r+=y,c+=x){l.push(r*8+c);if(!loin)break}return l});
 const D8=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]],RAYONS=[],SAUTS=[],AUTOUR=[];
 for(let i=0;i<64;i++){RAYONS.push(cases(i,D8,true));AUTOUR.push(cases(i,D8,false).flat());SAUTS.push(cases(i,[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],false).flat())}
 const DROITS=new Uint8Array(64).fill(15);DROITS[60]=12;DROITS[4]=3;DROITS[63]=14;DROITS[56]=13;DROITS[7]=11;DROITS[0]=7; // 1 K, 2 Q, 4 k, 8 q
 function moteurEchecs(limite){
  const b=new Int8Array(64),roi=[0,0];let t=1,q=0,ep=-1,v=0,gros=0,noeuds=0;const M={urgent:false},tueurs=[],histoire=new Int32Array(8192);
  const val=(p,i)=>p>0?PX[p]+(p<6?TAB[p][i]:0):-PX[-p]-(p>-6?TAB[-p][i^56]:0),poids=p=>{p=p<0?-p:p;return p>1&&p<6?PX[p]:0};
  M.charger=s=>{v=gros=0;for(let i=0;i<64;i++){const x=s.b[i],k=x?LETTRES.indexOf(x.toLowerCase()):0;b[i]=x>='a'?-k:k;if(k===6)roi[x>='a'?1:0]=i;if(k){v+=val(b[i],i);gros+=poids(k)}}t=s.t?-1:1;q=(s.q.includes('K')?1:0)|(s.q.includes('Q')?2:0)|(s.q.includes('k')?4:0)|(s.q.includes('q')?8:0);ep=s.ep};
  function attaquee(i,par){const c=i&7,r=par>0?i+8:i-8;
   if(r>=0&&r<64&&(c>0&&b[r-1]===par||c<7&&b[r+1]===par))return true;
   for(const j of SAUTS[i])if(b[j]===2*par)return true;for(const j of AUTOUR[i])if(b[j]===6*par)return true;
   const R=RAYONS[i];for(let d=0;d<8;d++){const l=R[d];for(let k=0;k<l.length;k++){const x=b[l[k]];if(x){if(x===5*par||x===(d<4?4:3)*par)return true;break}}}return false}
  const enEchec=()=>attaquee(roi[t>0?0:1],-t);
  function gen(prises){const L=[];for(let i=0;i<64;i++){const p=b[i]*t;if(p<=0)continue;
    if(p===1){const a=i-8*t,c=i&7,bout=a<8||a>55;if(!b[a]){if(bout)L.push(i|a<<6|4<<12);else if(!prises){L.push(i|a<<6);const d=a-8*t;if((i>>3)===(t>0?6:1)&&!b[d])L.push(i|d<<6|3<<12)}}
     if(c>0){const x=a-1;if(b[x]*t<0)L.push(i|x<<6|(bout?4<<12:0));else if(x===ep)L.push(i|x<<6|1<<12)}if(c<7){const x=a+1;if(b[x]*t<0)L.push(i|x<<6|(bout?4<<12:0));else if(x===ep)L.push(i|x<<6|1<<12)}continue}
    if(p===2||p===6){for(const a of p===2?SAUTS[i]:AUTOUR[i]){const x=b[a]*t;if(x<0||!prises&&!x)L.push(i|a<<6)}
     if(p===6&&!prises){const o=t>0?q:q>>2;if(o&&!attaquee(i,-t)){if(o&1&&!b[i+1]&&!b[i+2]&&!attaquee(i+1,-t))L.push(i|i+2<<6|2<<12);if(o&2&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!attaquee(i-1,-t))L.push(i|i-2<<6|2<<12)}}continue}
    const R=RAYONS[i];for(let d=p===3?4:0,f=p===4?4:8;d<f;d++){const l=R[d];for(let k=0;k<l.length;k++){const a=l[k],x=b[a]*t;if(x>0)break;if(x<0){L.push(i|a<<6);break}if(!prises)L.push(i|a<<6)}}}
   return L}
  // pose le coup ; rend false (et remet tout) s'il laisse le roi en échec
  function poser(m,S){const de=m&63,a=m>>6&63,g=m>>12,p=b[de],ou=g===1?a+8*t:a,x=b[ou];S.x=x;S.q=q;S.ep=ep;S.v=v;S.gros=gros;S.p=p;
   if(x){v-=val(x,ou);gros-=poids(x);b[ou]=0}v-=val(p,de);b[de]=0;const n=g===4?5*t:p;b[a]=n;v+=val(n,a);if(g===4)gros+=900;
   if(p===6*t)roi[t>0?0:1]=a;if(g===2){const c=a>de?a+1:a-2,d=a>de?a-1:a+1;v-=val(b[c],c);b[d]=b[c];b[c]=0;v+=val(b[d],d)}
   q&=DROITS[de]&DROITS[a];ep=g===3?de-8*t:-1;t=-t;if(attaquee(roi[t>0?1:0],t)){oter(m,S);return false}return true}
  function oter(m,S){t=-t;const de=m&63,a=m>>6&63,g=m>>12;if(g===2){const c=a>de?a+1:a-2,d=a>de?a-1:a+1;b[c]=b[d];b[d]=0}b[a]=0;b[de]=S.p;b[g===1?a+8*t:a]=S.x;if(S.p===6*t)roi[t>0?0:1]=de;q=S.q;ep=S.ep;v=S.v;gros=S.gros}
  function valeur(){let x=v;const A=roi[0],B=roi[1];
   // en finale, le roi va au centre et repousse l'autre vers le bord, sinon il reste à l'abri
   if(gros<2600){x+=2*(centre(A)-centre(B));if(x>300||x<-300){const d=Math.max(Math.abs((A>>3)-(B>>3)),Math.abs((A&7)-(B&7)));x+=(x>0?1:-1)*(28-4*d)}}else x+=T.k[A]-T.k[B^56];return x*t}
  function calme(a,z){if(M.urgent&&(++noeuds&1023)===0&&Date.now()>limite)throw STOP;let m0=valeur();if(m0>=z)return m0;if(m0>a)a=m0;
   const L=gen(true),O=L.map(m=>PX[Math.abs(b[m>>6&63])]*10-PX[Math.abs(b[m&63])]+(m>>12===4?9000:0)),S={};
   for(let k=0;k<L.length;k++){let j=k;for(let i=k+1;i<L.length;i++)if(O[i]>O[j])j=i;const m=L[j];L[j]=L[k];O[j]=O[k];if(!poser(m,S))continue;const x=-calme(-z,-a);oter(m,S);if(x>m0){m0=x;if(x>a)a=x;if(a>=z)break}}
   return m0}
  M.chercher=function chercher(prof,a,z,pli,nul){if(M.urgent&&(++noeuds&1023)===0&&Date.now()>limite)throw STOP;
   const ech=enEchec();if(ech&&pli<20)prof++;if(prof<=0)return calme(a,z);
   if(!nul&&!ech&&prof>=3&&gros>1300&&z<90000&&valeur()>=z){const e=ep;t=-t;ep=-1;let x;try{x=-chercher(prof-3,-z,-z+1,pli+1,true)}finally{t=-t;ep=e}if(x>=z)return x}
   const L=gen(false),T2=tueurs[pli]||(tueurs[pli]=[0,0]),O=L.map(m=>{const x=b[m>>6&63];return x||m>>12===4?1e8+PX[Math.abs(x)]*10-PX[Math.abs(b[m&63])]+(m>>12===4?9000:0):m===T2[0]?9e7:m===T2[1]?8e7:histoire[(t>0?0:4096)|m&4095]}),S={};let m0=-1e9,vus=0;
   for(let k=0;k<L.length;k++){let j=k;for(let i=k+1;i<L.length;i++)if(O[i]>O[j])j=i;const m=L[j],o=O[j];L[j]=L[k];O[j]=O[k];if(!poser(m,S))continue;vus++;let x;
    if(vus===1)x=-chercher(prof-1,-z,-a,pli+1);else{const moins=vus>4&&prof>=3&&!ech&&o<8e7?1:0;x=-chercher(prof-1-moins,-a-1,-a,pli+1);if(x>a&&(moins||x<z))x=-chercher(prof-1,-z,-a,pli+1)}
    oter(m,S);if(x>m0){m0=x;if(x>a)a=x;if(a>=z){if(o<1e8){if(T2[0]!==m){T2[1]=T2[0];T2[0]=m}histoire[(t>0?0:4096)|m&4095]+=prof*prof}break}}}
   return vus?m0:ech?-100000+pli:0};
  M.compter=n=>{if(!n)return 1;let c=0;const S={};for(const m of gen(false)){if(poser(m,S)){c+=M.compter(n-1);oter(m,S)}}return c};
  return M}
 function valeurDames(s){let v=0;for(let i=0;i<100;i++){const p=s.b[i];if(!p)continue;const n=p>='a',r=n?i/10|0:9-(i/10|0),c=i%10,x=p==='d'||p==='D'?320:100+r*2+(r===0?8:0)+(c>1&&c<8?3:0);v+=n?-x:x}return s.t?-v:v}
 function moteurDames(limite){let s=null,noeuds=0;const M={urgent:false,charger:x=>s=x};
  const va=(s,prof,a,z,pli)=>{if(M.urgent&&(++noeuds&127)===0&&Date.now()>limite)throw STOP;if(s.demi>=50)return 0;const L=DAMES.coups(s);if(!L.length)return -100000+pli;if(prof<=0&&!L[0].pris.length)return valeurDames(s);
   let m0=-1e9;for(const m of L){const x=-va(DAMES.jouer(s,m),prof-1,-z,-a,pli+1);if(x>m0)m0=x;if(x>a)a=x;if(a>=z)break}return m0};
  M.chercher=(prof,a,z,pli)=>va(s,prof,a,z,pli);return M}
 /* Quatre à la suite : {g:42 cases (-1 vide, 0 ou 1), t:camp}. Rend une colonne. */
 const LIGNES4=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [y,x] of [[0,1],[1,0],[1,1],[1,-1]])if(r+3*y<6&&c+3*x<7&&c+3*x>=0)LIGNES4.push([0,1,2,3].map(k=>(r+k*y)*7+c+k*x));
 const PAR_CASE=Array.from({length:42},(_,i)=>LIGNES4.filter(l=>l.includes(i)));
 function quatre({g:g0,t},niveau){const g=[...g0],N=[{p:1,f:70},{p:3,f:18},{p:5,f:6},{p:42,f:0}][niveau],limite=Date.now()+1200,ORDRE=[3,2,4,1,5,0,6],libre=c=>{for(let r=5;r>=0;r--)if(g[r*7+c]<0)return r*7+c;return -1};let noeuds=0,urgent=false;
  const gagne=(i,t)=>PAR_CASE[i].some(l=>l.every(j=>g[j]===t));
  const valeur=t=>{let v=0;for(const l of LIGNES4){let a=0,b=0;for(const j of l){if(g[j]===t)a++;else if(g[j]>=0)b++}if(a&&!b)v+=a*a*a;else if(b&&!a)v-=b*b*b}return v};
  const va=(prof,a,z,t,pli)=>{if(urgent&&(++noeuds&255)===0&&Date.now()>limite)throw STOP;let vus=0,m0=-1e9;if(prof<=0)return valeur(t);
   for(const c of ORDRE){const i=libre(c);if(i<0)continue;vus++;g[i]=t;const x=gagne(i,t)?1e5-pli:-va(prof-1,-z,-a,1-t,pli+1);g[i]=-1;if(x>m0)m0=x;if(x>a)a=x;if(a>=z)break}return vus?m0:0};
  let R=ORDRE.filter(c=>libre(c)>=0).map(c=>({c,v:0,h:Math.random()*N.f})),choix=R[0].c;const places=g0.filter(x=>x<0).length;
  try{for(let p=1;p<=Math.min(N.p,places);p++){let mieux=-1e9;for(const r of R){const i=libre(r.c);g[i]=t;r.v=gagne(i,t)?1e5:-va(p-1,-1e9,-(mieux-N.f-1),1-t,1);g[i]=-1;if(r.v>mieux)mieux=r.v}
    R=R.map(r=>[r,r.v+r.h]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);choix=R[0].c;if(Math.abs(mieux)>9e4&&(mieux>0||p>=N.p))break;urgent=true}}catch(e){if(e!==STOP)throw e}
  return choix}
 /* Les petits carrés : {cotes:les 4 traits de chaque carré, restent:traits libres}. Rend un trait. */
 function carres({cotes,restent},niveau){const au=l=>l[Math.random()*l.length|0],libres=new Set(restent),par={};restent.forEach(e=>par[e]=cotes.filter(c=>c.includes(e)));
  const manque=c=>c.filter(e=>libres.has(e)).length,ferme=restent.filter(e=>par[e].some(c=>manque(c)===1)),sur=restent.filter(e=>par[e].every(c=>manque(c)>2));
  if(niveau===0)return ferme.length&&Math.random()<.6?au(ferme):au(restent);if(niveau===1)return au(ferme.length?ferme:Math.random()<.5&&sur.length?sur:restent);
  // fin de partie calculée jusqu'au bout : masque des traits libres, valeur = carrés d'avance à venir pour celui qui joue
  if(niveau===3&&restent.length<=20){const n=restent.length,rang={};restent.forEach((e,i)=>rang[e]=i);const M=restent.map(e=>par[e].map(c=>c.reduce((m,x)=>x in rang?m|1<<rang[x]:m,0))),vu=new Int8Array(1<<n).fill(-100);
   const apres=(m,i)=>{let k=0;for(const c of M[i])if((c&m)===1<<i)k++;const v=va(m^1<<i);return k?k+v:-v};
   const va=m=>{if(!m)return 0;if(vu[m]>-100)return vu[m];let x=-99;for(let i=0;i<n;i++)if(m&1<<i){const v=apres(m,i);if(v>x)x=v}return vu[m]=x};
   let x=-99,bons=[];for(let i=0;i<n;i++){const v=apres(2**n-1,i);if(v>x){x=v;bons=[]}if(v===x)bons.push(restent[i])}return au(bons)}
  if(ferme.length)return au(ferme);if(sur.length)return au(sur);
  // plus de trait sans risque : donner le plus petit groupe
  const donne=e=>{const L=new Set(libres);L.delete(e);let k=0,encore=true;while(encore){encore=false;for(const c of cotes){const f=c.filter(x=>L.has(x));if(f.length===1){L.delete(f[0]);k++;encore=true}}}return k};
  const D=restent.map(e=>[e,donne(e)]),min=Math.min(...D.map(d=>d[1]));return au(D.filter(d=>d[1]===min))[0]}
 const choisir=function(jeu,histo,niveau){
  if(jeu==='quatre')return quatre(histo,niveau);if(jeu==='carres')return carres(histo,niveau);
  const ech=jeu==='echecs',J=ech?ECHECS:DAMES,N={...NIVEAUX[niveau]},s0=histo[histo.length-1],limite=Date.now()+N.ms;if(histo.length<9)N.flou=Math.max(N.flou,30); // des débuts de partie variés
  const M=ech?moteurEchecs(limite):moteurDames(limite);
  const memes=s=>histo.some(x=>x.t===s.t&&x.b.every((p,i)=>p===s.b[i]));
  let R=J.coups(s0).map(m=>({m,s:J.jouer(s0,m),v:0,h:Math.random()*N.flou}));if(R.length<2)return R[0]&&R[0].m;
  R.forEach(r=>r.deja=memes(r.s)||r.s.demi>=(ech?100:50));let choix=R[0].m;
  try{for(let p=1;p<=N.prof;p++){let mieux=-1e9;
    for(const r of R){if(r.deja)r.v=0;else{M.charger(r.s);r.v=-M.chercher(p-1,-1e9,-(mieux-N.flou-1),1)}if(r.v>mieux)mieux=r.v}
    R=R.map(r=>[r,r.v+r.h]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);choix=R[0].m;if(mieux>90000)break;M.urgent=true}}
  catch(e){if(e!==STOP)throw e}
  return choix};
 choisir.compter=(s,n)=>{const M=moteurEchecs(0);M.charger(s);return M.compter(n)};
 return choisir})();
