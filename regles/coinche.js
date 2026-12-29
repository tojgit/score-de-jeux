// Une donne de Coinche : les enchères, le coinché, puis les deux façons de compter
(function(){const P=Plateau({fond:"vert",nom:"La table de Coinche"});
const main=["VS","9S","AS","RS","AH","XH","8D","7C"],J=[["Toi",180,218],["Karim",322,120],["Josiane",180,18],["Gérard",38,120]];
main.forEach(c=>P.add(c,"carte",c,{o:0,v:0,x:180,y:130,s:.8},"Le "+Mise.nomCarte(c)));for(let p=1;p<4;p++)for(let i=0;i<8;i++)P.add("d"+p+i,"dos",0,{v:0,o:0,x:180,y:130,s:.5});
J.forEach((j,i)=>P.add("j"+i,"txt",0,{x:j[1],y:j[2],t:j[0],c:"nom",z:800}));for(let p=0;p<4;p++)P.add("b"+p,"txt",0,{x:[180,264,180,96][p],y:[182,144,110,144][p],o:0,c:"bulle",z:900});
const dit=(p,t)=>P.m("b"+p,t?{t,o:1}:{o:0}),tete=(g,c,d)=>P.tete=[g,c,d];
P.chap="La donne";tete(["Nous",0],"",["Eux",0]);P.vue(400);P.rang(main,180,282,42,.86,{o:1,v:1});for(let i=0;i<8;i++){P.m("d1"+i,{o:1,x:336,y:148+i*9});P.m("d2"+i,{o:1,x:128+i*15,y:56});P.m("d3"+i,{o:1,x:24,y:148+i*9})}
P.etape("Huit cartes tout de suite",["Comme à la Belote, tu joues avec Josiane contre Gérard et Karim. Mais ici, toutes les cartes sont données <b>avant de parler</b>.","Pas de carte retournée : c’est à toi de proposer l’atout."]);
P.chap="Les enchères";dit(2,"Je passe");P.vue(1100);dit(3,"80 cœur");tete(["Nous",0],"80 ♥",["Eux",0]);
P.etape("Gérard ouvre à 80",["Une annonce, c’est un <b>nombre de points</b> et une <b>couleur d’atout</b>. On commence à 80 et on monte de 10 en 10.","Gérard pense faire au moins 80 points avec l’atout cœur."]);
P.add("p1","txt",0,{x:82,y:184,t:"80 pique",c:"pastille",z:950},"Dire 80 pique");P.add("p2","txt",0,{x:180,y:184,t:"100 pique",c:"pastille",z:950},"Dire 100 pique");P.add("p3","txt",0,{x:281,y:184,t:"100 trèfle",c:"pastille",z:950},"Dire 100 trèfle");P.m(["VS","9S","AS","RS"],{y:272});
P.etape("À toi de parler",["Tu as le valet, le 9, l’as et le roi de pique, plus deux belles cartes à cœur.","<b>Que dis-tu ?</b>"],{choix:["p1","p2","p3"],bon:"p2",non:{p1:"Il faut dépasser l’annonce précédente : 80 ne suffit plus.",p3:"Avec un seul trèfle, et le plus petit, ce serait risqué. Regarde tes piques."}});
P.cache(["p1","p2","p3"]);P.m(main,{y:282});dit(0,"100 pique");tete(["Nous",0],"100 ♠",["Eux",0]);P.vue(1000);
P.etape("Tu annonces 100 à pique",["À l’atout, le valet vaut 20 et le 9 vaut 14. Avec l’as et le roi en plus, ton jeu est solide.","Ton équipe s’engage à faire <b>au moins 100 points</b>."]);
dit(1,"Coinché !");tete(["Nous",0],"100 ♠ coinché",["Eux",0]);P.etape("Et si Karim n’y croit pas ?",["Il peut dire <b>« coinché »</b> : l’enjeu est doublé et les enchères s’arrêtent. Si tu es sûr de toi, réponds « surcoinché » : il est multiplié par quatre."]);
dit(1,"Je passe");dit(2,"Je passe");dit(3,"Je passe");dit(0,"100 pique");tete(["Nous",0],"100 ♠",["Eux",0]);P.etape("Ici, tout le monde passe",["Trois « je passe » de suite : les enchères s’arrêtent, et le pique devient l’atout.","Les huit plis se jouent comme à la Belote : fournir, couper, monter."]);
P.chap="Le compte";for(let p=0;p<4;p++)dit(p);for(let p=1;p<4;p++)for(let i=0;i<8;i++)P.cache("d"+p+i);P.cache(main);P.cache(["j0","j1","j2","j3"]);
P.add("tab","txt",0,{x:180,y:165,c:"papier",s:1.25,t:'<table><tr><td></td><td>Nous</td><td>Eux</td></tr><tr><td>Plis</td><td>112</td><td>50</td></tr><tr><td>Contrat</td><td>+ 100</td><td></td></tr><tr class="on"><td>Total</td><td>212</td><td>50</td></tr></table>'});tete(["Nous",212],"100 ♠",["Eux",50]);
P.etape("Contrat réussi",["Tu fais 112 points, plus que les 100 annoncés. Ton équipe marque ses points <b>plus la valeur du contrat</b> : 112 + 100 = 212.","L’autre équipe marque les points de ses plis : 50."]);
P.m("tab",{t:'<table><tr><td></td><td>Nous</td><td>Eux</td></tr><tr><td>Plis</td><td>95</td><td>67</td></tr><tr><td>Contrat</td><td>chuté</td><td>160 + 100</td></tr><tr class="on"><td>Total</td><td>0</td><td>260</td></tr></table>'});tete(["Nous",0],"100 ♠",["Eux",260]);
P.etape("Et avec seulement 95 points ?",["Le contrat serait <b>chuté</b> : 0 pour toi, et 160 + 100 = 260 pour les autres.","On joue souvent en 2000 points. Les façons de compter varient : mettez-vous d’accord avant."]);
Jouer("coinche",P)})();
