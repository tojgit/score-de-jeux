/* Leçons des échecs et des dames : une position, des coups à trouver, une explication.
   etapes : dit (la consigne), coup (de-à, plusieurs acceptés, ou seulement la case de départ), aide (si on se trompe), bien (après le bon coup), puis (réponse de l'autre camp), pos (nouvelle position).
   Échecs : cases e2e4 et positions FEN. Dames : numéros de case « départ-arrivée », p/P pion et d/D dame, majuscules pour les Blancs. */
const LECONS={echecs:[
 {t:'Bien commencer',d:'Les trois réflexes des premiers coups',etapes:[
  {dit:'Premier réflexe : le centre. Avancez de deux cases le pion devant votre roi.',coup:'e2e4',aide:'C’est le pion juste devant le roi, la pièce avec une croix.',bien:'Ce pion tient le centre et ouvre la route au fou et à la dame.',puis:'e7e5'},
  {dit:'Deuxième réflexe : sortir vos pièces. Amenez le cavalier de droite vers le centre, en menaçant le pion noir.',coup:'g1f3',aide:'Le cavalier de droite saute par-dessus les pions, vers le centre.',bien:'Il attaque le pion noir, qui doit être défendu.',puis:'b8c6'},
  {dit:'Le fou à côté du roi maintenant. Placez-le pour viser le pion noir voisin du roi, le point faible du début.',coup:'f1c4',aide:'Le fou part en diagonale et s’arrête à trois cases de là, sur la même rangée que votre pion avancé.',bien:'Il vise le pion que seul le roi noir défend.',puis:'f8c5'},
  {dit:'Troisième réflexe : le roi à l’abri. Faites le petit roque : le roi avance de deux cases vers la tour.',coup:'e1g1',aide:'Touchez le roi, puis la case deux cases à sa droite.',bien:'Centre, pièces sorties, roi à l’abri. Avec ces trois réflexes, vous commencez bien toutes vos parties.'}]},
 {t:'Éviter le mat du berger',d:'Le piège que tout le monde essaie',camp:1,pos:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0',etapes:[
  {dit:'Vous avez les Noirs. La dame et le fou blancs visent ensemble le pion en diagonale de votre roi : ils menacent mat. Chassez la dame avec un pion.',coup:'g7g6',aide:'Avancez d’une case le pion placé devant votre cavalier, du côté de la dame blanche.',bien:'La dame est attaquée, elle doit partir.',puis:'h5f3'},
  {dit:'Elle menace encore le même mat, par la colonne. Bouchez-la en sortant une pièce.',coup:'g8f6',aide:'Votre cavalier à côté du roi peut se mettre entre la dame et le pion.',bien:'Plus de danger, et vos pièces sont sorties. La dame blanche, elle, a perdu du temps.'}]},
 {t:'La fourchette',d:'Attaquer deux pièces d’un coup',pos:'4k3/1q6/8/8/4N3/8/5PPP/6K1 w - - 0',etapes:[
  {dit:'Le cavalier peut attaquer deux pièces à la fois. Trouvez la case d’où il menace le roi et la dame.',coup:'e4d6',aide:'Cherchez un échec avec le cavalier.',bien:'Échec ! Le roi doit bouger, la dame reste en prise.',puis:'e8e7'},
  {dit:'Prenez la dame.',coup:'d6b7',aide:'Le cavalier prend la dame noire.',bien:'Une dame gagnée grâce à un seul coup.'},
  {dit:'Un simple pion sait le faire aussi. Attaquez la tour et le cavalier.',pos:'4k3/8/8/2r1n3/8/3P4/4KPP1/8 w - - 0',coup:'d3d4',aide:'Avancez votre pion d’une case, entre les deux pièces.',bien:'Les Noirs ne peuvent en sauver qu’une. Avant chaque coup, cherchez deux pièces adverses à attaquer ensemble.'}]},
 {t:'Le clouage',d:'Empêcher une pièce de bouger',pos:'4k3/5ppp/2n5/8/3P4/8/5PPP/4KB2 w - - 0',etapes:[
  {dit:'Une pièce clouée ne peut plus bouger, car son roi serait en échec. Clouez le cavalier noir avec votre fou.',coup:'f1b5',aide:'Placez le fou sur la diagonale qui passe par le cavalier et le roi.',bien:'Le cavalier est coincé devant son roi.',puis:'e8d7'},
  {dit:'Une pièce clouée est une cible. Attaquez-la avec votre pion.',coup:'d4d5',aide:'Avancez le pion du centre.',bien:'Le cavalier ne peut pas fuir.',puis:'g7g6'},
  {dit:'Prenez-le.',coup:['d5c6','b5c6'],aide:'Le pion prend en diagonale.',bien:'Clouer, puis attaquer avec une pièce moins chère : la recette marche à tous les niveaux.'}]},
 {t:'L’enfilade',d:'Le roi s’écarte, la pièce derrière tombe',pos:'8/8/8/q2k4/8/8/5P1P/6RK w - - 0',etapes:[
  {dit:'Le roi et la dame noirs sont sur la même rangée. Donnez échec avec la tour sur cette rangée.',coup:'g1g5',aide:'Montez la tour jusqu’à la rangée du roi noir.',bien:'Le roi doit s’écarter, et la dame est derrière.',puis:'d5c4'},
  {dit:'La route est libre. Prenez la dame.',coup:'g5a5',aide:'La tour file tout au bout de la rangée.',bien:'Roi et dame alignés : pensez tout de suite à une tour, un fou ou une dame.'}]},
 {t:'L’attaque à la découverte',d:'Une pièce part, celle de derrière attaque',pos:'4k3/q4ppp/8/4N3/8/8/5PPP/4R1K1 w - - 0',etapes:[
  {dit:'Si le cavalier s’en va, la tour donne échec. Profitez-en pour attaquer la dame avec le cavalier.',coup:'e5c6',aide:'Cherchez la case d’où le cavalier menace la dame noire.',bien:'Deux attaques d’un coup : la tour sur le roi, le cavalier sur la dame.',puis:'e8f8'},
  {dit:'Le roi s’est sauvé. À vous.',coup:'c6a7',aide:'Le cavalier prend la dame.',bien:'Quand deux de vos pièces sont alignées vers l’adversaire, cherchez où celle de devant ferait le plus de dégâts.'}]},
 {t:'Le mat du couloir',d:'Le roi enfermé derrière ses pions',pos:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0',etapes:[
  {dit:'Le roi noir est enfermé par ses propres pions. Terminez la partie en un coup.',coup:'d1d8',aide:'La tour va tout au bout de sa colonne.',bien:'Échec et mat. Le roi n’a aucune case.'},
  {dit:'Cette fois, c’est votre roi qui risque le même mat. Ouvrez-lui une sortie avec un pion.',pos:'3r2k1/5ppp/8/8/8/8/P4PPP/6K1 w - - 0',coup:['h2h3','h2h4','g2g3','g2g4','f2f3','f2f4'],aide:'Avancez un des trois pions devant votre roi.',bien:'Le roi peut respirer. Un petit coup de pion comme celui-ci évite bien des défaites.'}]},
 {t:'Mater avec la dame',d:'Dame et roi contre roi seul',pos:'4k3/1Q6/8/4K3/8/8/8/8 w - - 0',etapes:[
  {dit:'Votre dame garde le roi noir au bord. Seule, elle ne peut pas mater : approchez votre roi.',coup:'e5e6',aide:'Avancez le roi tout droit, face au roi noir.',bien:'Les deux rois sont face à face, à une case l’un de l’autre.',puis:'e8f8'},
  {dit:'Posez la dame juste devant le roi noir, protégée par votre roi.',coup:'b7f7',aide:'La dame va sur la case devant le roi noir, à côté du vôtre.',bien:'Échec et mat. Attention au pat : si le roi noir n’est pas en échec et ne peut plus bouger, la partie est nulle.'}]},
 {t:'Amener un pion à dame',d:'Le roi ouvre la route',pos:'4k3/8/4K3/4P3/8/8/8/8 w - - 0',etapes:[
  {dit:'Le pion veut avancer, mais le roi noir est devant. Décalez votre roi vers la gauche en montant pas à pas : d’abord sur le côté.',coup:'e6d6',aide:'Le roi va d’une case à gauche, sur la même rangée.',bien:'La route du pion s’ouvre.',puis:'e8d8'},
  {dit:'Avancez le pion.',coup:'e5e6',aide:'Le pion avance d’une case.',puis:'d8e8'},
  {dit:'Encore une case.',coup:'e6e7',aide:'Le pion avance d’une case.',bien:'Le roi noir doit s’écarter.',puis:'e8f7'},
  {dit:'Votre roi protège la dernière case. Montez-le.',coup:'d6d7',aide:'Le roi avance tout droit, à côté du pion.',puis:'f7g7'},
  {dit:'Plus rien n’arrête le pion. Faites une dame.',coup:'e7e8',aide:'Avancez le pion et choisissez la dame.',bien:'Le roi marche devant, le pion suit : c’est la finale la plus utile à connaître.'}]},
 {t:'Le mat étouffé',d:'Donner sa dame pour gagner',pos:'3r2k1/5Npp/8/8/2Q5/8/5PPP/6K1 w - - 0',etapes:[
  {dit:'Un grand classique. Le cavalier cache la dame : déplacez-le pour donner deux échecs à la fois.',coup:'f7h6',aide:'Le cavalier va vers le bord droit, tout près du roi.',bien:'Échec par le cavalier et par la dame.',puis:'g8h8'},
  {dit:'Maintenant, donnez votre dame juste à côté du roi.',coup:'c4g8',aide:'La dame va tout au bout de sa diagonale, collée au roi.',bien:'Le roi ne peut pas la prendre, le cavalier la protège. La tour est obligée.',puis:'d8g8'},
  {dit:'Le roi est étouffé par ses propres pièces. Terminez.',coup:'h6f7',aide:'Le cavalier revient d’où il vient.',bien:'Échec et mat avec un seul cavalier. Bravo !'}]}
],dames:[
 {t:'Bien commencer',d:'Occuper le centre sans laisser de trou',etapes:[
  {dit:'Au début, jouez vers le centre. Avancez le deuxième pion en partant de la gauche de votre première ligne, vers la droite.',coup:'63-54',aide:'C’est le deuxième pion de la ligne la plus avancée. Il va en haut à droite.',bien:'Au centre, un pion a plus de choix qu’au bord.',puis:'32-41'},
  {dit:'Votre pion a laissé un trou derrière lui. Bouchez-le avec un pion de la ligne suivante.',coup:['72-63','74-63'],aide:'Avancez un pion de derrière sur la case que le premier a quittée.',bien:'Vos pions se protègent les uns les autres. Gardez aussi longtemps que possible ceux du fond : ils empêchent l’adversaire d’aller à dame.'}]},
 {t:'Boucher les trous',d:'Protéger un pion menacé',pos:{54:'P',72:'P',74:'P',90:'P',45:'p',36:'p',16:'p'},etapes:[
  {dit:'Votre pion avancé va être pris, car la case derrière lui est vide. Bouchez-la.',coup:['72-63','74-63'],aide:'La prise se termine sur la case juste derrière votre pion. Remplissez-la.',bien:'On ne peut prendre que si la case derrière est libre. Des pions serrés ne craignent rien.'}]},
 {t:'La rafle',d:'Plusieurs prises à la suite',pos:{72:'P',89:'P',63:'p',45:'p',27:'p',78:'p'},etapes:[
  {dit:'Prendre est obligatoire, et il faut prendre le plus de pions possible. Trouvez la prise de trois pions.',coup:'72-18',aide:'Une seule pièce entourée peut en prendre trois.',bien:'Trois pions d’un coup. L’autre pion n’avait pas le droit de prendre, car il n’en prenait qu’un.'}]},
 {t:'Donner un pour prendre deux',d:'Le sacrifice, l’arme des dames',pos:{63:'P',72:'P',76:'P',81:'P',87:'P',45:'p',43:'p',16:'p',18:'p'},etapes:[
  {dit:'L’adversaire est obligé de prendre : servez-vous-en. Offrez votre pion le plus avancé entre les deux pions noirs.',coup:'63-54',aide:'Le pion du haut avance vers la droite, au contact des deux noirs.',bien:'Il doit prendre, il n’a pas le choix.',puis:'45-63'},
  {dit:'À vous de prendre deux pions.',coup:'72-32',aide:'Le pion juste à côté de celui qui vient de prendre.',bien:'Un pion donné, deux pris. Avant chaque coup, demandez-vous : si je donne ce pion, où l’adversaire arrive-t-il ?'}]},
 {t:'Percer jusqu’à la dame',d:'Donner un pion pour ouvrir la route',pos:{23:'P',34:'P',45:'P',1:'p',14:'p',5:'p',29:'p'},etapes:[
  {dit:'La route est gardée. Offrez votre pion le plus avancé pour attirer le gardien hors de sa case.',coup:'23-12',aide:'Le pion de devant avance vers la gauche.',bien:'Le gardien doit prendre et quitte sa dernière rangée.',puis:'1-23'},
  {dit:'Reprenez.',coup:'34-12',aide:'Le pion suivant prend celui qui vient d’arriver.',puis:'29-38'},
  {dit:'La dernière rangée est ouverte. Allez à dame.',coup:['12-1','12-3'],aide:'Avancez votre pion sur la dernière rangée.',bien:'Une dame vaut bien plus que le pion donné.'}]},
 {t:'Se servir de la dame',d:'Elle prend de loin',pos:{12:'P',56:'p',76:'p',29:'p'},etapes:[
  {dit:'Amenez votre pion à dame, sur la case de gauche.',coup:'12-1',aide:'La case du haut à gauche du pion.',bien:'La dame se déplace d’autant de cases qu’elle veut en diagonale.',puis:'29-38'},
  {dit:'Elle prend aussi de loin et peut tourner après chaque prise. Prenez les deux pions.',coup:'1',aide:'Suivez la grande diagonale, puis tournez.',bien:'Une dame sur la grande diagonale surveille tout le plateau : c’est sa meilleure place.'}]}
]};
