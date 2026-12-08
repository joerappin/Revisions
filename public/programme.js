"use strict";
// ================= Programme classé comme un manuel scolaire =================
// Chaque matière est découpée en chapitres numérotés (Chapitre 2) et en leçons (2.1, 2.2…), d'après le
// Programme de formation de l'école québécoise et la Progression des apprentissages (aucun manuel recopié).
// Le titre de la leçon est le « sujet » enregistré : les titres des leçons intégrées (sciences 1er cycle,
// CCQ 2e secondaire, géographie, drapeaux, costumes…) sont gardés tels quels pour qu'elles restent reconnues.
// [regex de la matière, niveaux (P1…P6, S1…S5), chapitres : [titre, [leçons]]]. La première ligne qui correspond gagne.
const PRIMAIRE = ["P1", "P2", "P3", "P4", "P5", "P6"], SECONDAIRE = ["S1", "S2", "S3", "S4", "S5"];
const PROGRAMME = [
  // ---------- Mathématique ----------
  [/math/i, ["P1", "P2"], [
    ["Les nombres jusqu'à 1000", ["Compter et dénombrer", "Lire et écrire les nombres", "La valeur de position (unités, dizaines, centaines)", "Comparer et ordonner des nombres", "Les nombres pairs et impairs"]],
    ["L'addition et la soustraction", ["Le sens de l'addition et de la soustraction", "Le calcul mental", "Additionner avec retenue", "Soustraire avec emprunt", "Résoudre des problèmes"]],
    ["La géométrie", ["Se repérer dans l'espace", "Les figures planes", "Les solides", "Les frises et la symétrie"]],
    ["La mesure", ["Mesurer des longueurs", "Lire l'heure", "Le calendrier", "La monnaie"]],
    ["La statistique et la probabilité", ["Faire un sondage", "Lire un diagramme", "Certain, possible ou impossible"]],
  ]],
  [/math/i, ["P3", "P4"], [
    ["Les nombres naturels", ["Les nombres jusqu'à 100 000", "La valeur de position", "Arrondir un nombre", "Comparer et ordonner des nombres"]],
    ["Les opérations", ["Additionner et soustraire de grands nombres", "Les tables de multiplication", "Multiplier un nombre", "Le sens de la division", "Diviser un nombre", "Résoudre des problèmes à étapes"]],
    ["Les fractions et les nombres décimaux", ["Le sens de la fraction", "Les fractions équivalentes", "Les nombres décimaux (dixièmes et centièmes)", "Additionner et soustraire des nombres décimaux"]],
    ["La géométrie", ["Les polygones", "Les quadrilatères", "Les angles", "La symétrie et la réflexion", "Le plan cartésien", "Les solides et leurs développements"]],
    ["La mesure", ["Les unités de longueur", "Le périmètre", "L'aire", "Le volume", "Le temps et la durée"]],
    ["La statistique et la probabilité", ["Les tableaux et les diagrammes", "Le diagramme à bandes", "Les probabilités"]],
  ]],
  [/math/i, ["P5", "P6"], [
    ["Les nombres", ["Les nombres naturels jusqu'à 1 000 000", "Les nombres premiers et composés", "Les exposants", "Les nombres entiers (positifs et négatifs)", "La priorité des opérations"]],
    ["Les fractions, les décimaux et les pourcentages", ["Les fractions équivalentes et irréductibles", "Additionner et soustraire des fractions", "Multiplier une fraction par un nombre", "Les nombres décimaux", "Multiplier et diviser des nombres décimaux", "Les pourcentages"]],
    ["La géométrie", ["Le plan cartésien (4 quadrants)", "Les triangles", "Les quadrilatères", "Les angles en degrés", "Les solides", "La translation et la réflexion", "Les frises et les dallages"]],
    ["La mesure", ["Les unités de mesure et les conversions", "Le périmètre", "L'aire", "Le volume", "La capacité et la masse"]],
    ["La statistique et la probabilité", ["Le diagramme à ligne brisée et le diagramme circulaire", "La moyenne arithmétique", "Les probabilités"]],
  ]],
  // Carrément MATH 1 et 2 (ERPI, C. Morin, J.-F. Pouliot et coll.) : titres exacts de la table des matières officielle
  // publiée par l'éditeur (Carrement-math-1/2-Table-des-matieres.pdf).
  [/math/i, ["S1"], [
    ["Les nombres naturels", ["Les nombres naturels et la valeur de position", "Les opérations sur les nombres naturels", "L’approximation", "Les multiples et les diviseurs"], [1, [2, 5, 17, 21], 26]],
    ["Les nombres entiers", ["Les nombres entiers et l’écart entre deux nombres", "Le plan cartésien", "L’addition et la soustraction des nombres entiers", "La multiplication et la division des nombres entiers", "La notation exponentielle", "Les chaînes d’opérations et la priorité des opérations"], [33, [34, 38, 42, 48, 52, 56], 61]],
    ["Des nombres rationnels : les fractions", ["Les fractions", "L’addition et la soustraction des fractions", "La multiplication et la division des fractions"], [69, [70, 80, 87], 95]],
    ["Des nombres rationnels : les nombres décimaux et les pourcentages", ["La notation décimale et les nombres décimaux", "L’addition et la soustraction des nombres décimaux", "La multiplication et la division des nombres décimaux", "Les pourcentages"], [103, [104, 114, 119, 129], 136]],
    ["Les angles et les droites", ["Les droites et les angles", "Les relations entre les angles", "La justification des affirmations"], [143, [144, 149, 156], 162]],
    ["Les polygones", ["Les triangles", "Les quadrilatères", "Les polygones à cinq côtés et plus", "Le périmètre", "L’aire"], [169, [170, 180, 188, 196, 206], 211]],
    ["Les transformations géométriques", ["Les figures isométriques", "La translation", "La rotation", "La réflexion"], [219, [220, 226, 234, 242], 250]],
    ["La statistique", ["Les études statistiques", "L’organisation des données", "L’étendue et la moyenne"], [257, [258, 262, 271], 277]],
    ["Les probabilités", ["Les expériences aléatoires à une étape", "Les expériences aléatoires à plusieurs étapes"], [285, [286, 295], 306]],
  ], "Carrément MATH – 1re secondaire (ERPI)", 313],
  [/math/i, ["S2"], [
    ["Les rapports, les taux et les proportions", ["Les rapports et les taux", "Les proportions", "Les pourcentages"], [1, [2, 8, 14], 20]],
    ["Les situations de proportionnalité et les suites", ["Reconnaître des situations de proportionnalité", "Représenter des situations de proportionnalité", "Les suites"], [27, [28, 34, 42], 47]],
    ["Introduction à l’algèbre", ["De l’arithmétique à l’algèbre", "Les conventions de l’algèbre", "Les opérations sur les expressions algébriques"], [53, [54, 58, 62], 79]],
    ["La résolution des problèmes algébriques", ["Les équations algébriques à une inconnue", "Les problèmes de comparaison (ax + b = c)", "Les problèmes de mise en égalité (ax + b = cx + d)", "Les problèmes comportant une transformation", "Les problèmes comportant des taux"], [87, [88, 100, 106, 117, 120], 125]],
    ["Les polygones", ["Les polygones", "Les polygones réguliers", "L’aire des polygones décomposables", "Les mesures manquantes dans un polygone"], [133, [134, 142, 153, 157], 163]],
    ["Le cercle", ["Le vocabulaire du cercle et du disque", "La circonférence d’un cercle", "La longueur d’un arc de cercle", "L’aire d’un disque", "L’aire d’un secteur"], [171, [172, 174, 179, 184, 189], 194]],
    ["Les solides", ["Les solides et leurs développements", "L’aire d’un solide", "Les mesures manquantes dans un solide", "L’aire d’un solide décomposable"], [201, [202, 206, 219, 224], 228]],
    ["Les figures semblables et l’homothétie", ["Les figures isométriques et les figures semblables", "L’homothétie"], [235, [236, 247], 252]],
    ["Les études statistiques", ["Les types d’études statistiques", "Les sources de biais", "L’organisation des données"], [257, [258, 262, 266], 273]],
    ["Les probabilités", ["Les expériences aléatoires", "La probabilité théorique et la probabilité fréquentielle", "Les expériences aléatoires non équiprobables"], [279, [280, 287, 290], 304]],
  ], "Carrément MATH – 2e secondaire (ERPI)", 311],
  [/math/i, ["S3"], [
    ["Les nombres réels", ["Les ensembles de nombres", "Exposants et racines", "La notation scientifique"]],
    ["L'algèbre", ["Les polynômes", "Multiplier et diviser des polynômes", "La factorisation par mise en évidence", "Les inéquations du 1er degré"]],
    ["Les fonctions", ["La notion de fonction", "Les propriétés d'une fonction", "La fonction affine et la fonction linéaire", "Le taux de variation et la valeur initiale", "La fonction de variation inverse"]],
    ["Les systèmes d'équations", ["Résoudre un système d'équations graphiquement", "Résoudre un système d'équations par comparaison, substitution ou réduction"]],
    ["La géométrie", ["Théorème de Pythagore", "Les unités d'aire, de volume et de capacité", "L'aire des solides", "Le volume des solides", "Les solides semblables"]],
    ["Les statistiques et les probabilités", ["L'histogramme et le diagramme à tige et à feuilles", "Les mesures de tendance centrale", "Les probabilités géométriques et les chances"]],
  ]],
  [/math.*cst/i, ["S4"], [
    ["Les systèmes d'équations et d'inéquations", ["Résoudre un système d'équations du 1er degré", "Les inéquations à deux variables"]],
    ["Les fonctions", ["Les fonctions polynomiales de degré 0 et 1", "La fonction polynomiale de degré 2", "La fonction exponentielle", "Les fonctions périodique, en escalier et définie par parties"]],
    ["La géométrie analytique", ["La distance entre deux points", "Le point milieu et le point de partage", "La pente et l'équation d'une droite", "Les droites parallèles et perpendiculaires"]],
    ["La trigonométrie", ["Les rapports trigonométriques", "La loi des sinus", "L'aire d'un triangle et la formule de Héron"]],
    ["Les figures isométriques et semblables", ["Les triangles isométriques", "Les triangles semblables"]],
    ["Les statistiques", ["Les mesures de dispersion et le rang centile", "Les distributions à deux variables", "La corrélation et la droite de régression"]],
  ]],
  [/math/i, ["S4"], [
    ["L'algèbre", ["Les produits remarquables", "La factorisation", "Les fractions rationnelles"]],
    ["La fonction quadratique", ["Fonction quadratique", "Les formes canonique, générale et factorisée", "Résoudre une équation du 2e degré", "Les inéquations du 2e degré"]],
    ["Les systèmes", ["Systèmes d'équations", "Les systèmes avec une équation du 2e degré", "Inéquations"]],
    ["La géométrie analytique", ["Géométrie analytique", "La distance et le point de partage", "Les droites parallèles et perpendiculaires"]],
    ["La trigonométrie", ["Trigonométrie", "La loi des sinus", "La loi des cosinus"]],
    ["Les triangles isométriques et semblables", ["Les conditions minimales d'isométrie", "Les conditions minimales de similitude", "Les relations métriques dans le triangle rectangle"]],
    ["Les statistiques", ["Les distributions à deux variables", "La corrélation et la droite de régression"]],
  ]],
  [/math.*cst/i, ["S5"], [
    ["L'optimisation", ["Les systèmes d'inéquations", "Le polygone de contraintes", "La fonction à optimiser"]],
    ["La théorie des graphes", ["Les graphes : sommets et arêtes", "Les chemins et les circuits", "Les arbres et le chemin critique", "Les graphes pondérés et orientés"]],
    ["Les probabilités", ["La probabilité conditionnelle", "L'espérance mathématique et l'équité", "Probabilités et prise de décision"]],
    ["Les procédures de vote", ["Les procédures de vote"]],
    ["La géométrie", ["Les figures équivalentes"]],
  ]],
  [/math/i, ["S5"], [
    ["Les fonctions", ["Les opérations sur les fonctions et la réciproque", "La fonction valeur absolue", "La fonction racine carrée", "La fonction rationnelle", "La fonction exponentielle", "La fonction logarithmique et les logarithmes"]],
    ["La trigonométrie", ["Le cercle trigonométrique", "Les identités trigonométriques", "Les fonctions sinus, cosinus et tangente"]],
    ["Les vecteurs", ["Les vecteurs et leurs opérations", "La combinaison linéaire et le produit scalaire"]],
    ["Les coniques", ["Le cercle", "L'ellipse", "L'hyperbole", "La parabole"]],
    ["L'optimisation", ["Le polygone de contraintes", "La fonction à optimiser"]],
  ]],

  // ---------- Français ----------
  [/fran/i, ["P1", "P2"], [
    ["Lire", ["Les lettres et les sons", "Les syllabes", "Les mots fréquents", "Comprendre une histoire"]],
    ["La phrase", ["La phrase : majuscule et point", "Le nom et le déterminant", "L'adjectif", "Le verbe"]],
    ["L'orthographe", ["Le masculin et le féminin", "Le singulier et le pluriel", "Les sons difficiles (ou, on, an, in)"]],
    ["Écrire", ["Écrire une phrase", "Raconter une histoire"]],
  ]],
  [/fran/i, PRIMAIRE, [
    ["La phrase et les classes de mots", ["La phrase de base", "Les types et formes de phrases", "Classes de mots", "Le nom et le déterminant", "L'adjectif", "Le pronom", "Le verbe"]],
    ["Les accords", ["Accords dans le groupe du nom", "L'accord du verbe avec le sujet", "Le féminin et le pluriel des noms et des adjectifs"]],
    ["La conjugaison", ["Le présent de l'indicatif", "L'imparfait", "Le futur simple", "Le passé composé", "Conjugaison"]],
    ["L'orthographe", ["Homophones", "La ponctuation", "Les mots invariables"]],
    ["Le lexique", ["Utiliser le dictionnaire", "Les synonymes et les antonymes", "Les préfixes et les suffixes", "Les familles de mots"]],
    ["Lire et écrire des textes", ["Compréhension de lecture", "Texte narratif", "Texte descriptif", "Le poème"]],
  ]],
  [/fran/i, ["S1", "S2"], [
    ["La grammaire de la phrase", ["La phrase de base et les manipulations syntaxiques", "Les types et formes de phrases", "La coordination et la juxtaposition"]],
    ["Les classes de mots", ["Classes de mots", "Le nom et le déterminant", "L'adjectif et l'adverbe", "Le pronom", "Le verbe", "La préposition et la conjonction"]],
    ["Les groupes et les fonctions", ["Fonctions syntaxiques", "Le sujet et le prédicat", "Le complément de phrase", "Les compléments du verbe", "Le complément du nom", "L'attribut du sujet"]],
    ["Les accords", ["Accords dans le groupe du nom", "L'accord du verbe avec le sujet", "L'accord de l'attribut du sujet", "Accord du participe passé"]],
    ["La conjugaison", ["Le présent de l'indicatif", "L'imparfait et le passé simple", "Le passé composé", "Le futur et le conditionnel", "L'impératif et le subjonctif présent"]],
    ["L'orthographe et la ponctuation", ["Homophones", "Ponctuation", "La virgule"]],
    ["Le lexique", ["La formation des mots", "Le sens propre et le sens figuré", "Les synonymes, les antonymes et le champ lexical"]],
    ["Lire et écrire des textes", ["Compréhension de lecture", "Texte narratif", "Le schéma narratif", "Texte descriptif", "Texte justificatif", "La poésie", "Figures de style"]],
  ]],
  [/fran/i, ["S3", "S4", "S5"], [
    ["La phrase complexe", ["La subordonnée relative", "La subordonnée complétive", "La subordonnée circonstancielle", "La coordination et la juxtaposition"]],
    ["Les accords", ["Accord du participe passé", "Le participe passé des verbes pronominaux", "Le participe passé suivi d'un infinitif", "Les accords difficiles"]],
    ["La conjugaison", ["Les temps de l'indicatif", "Le subjonctif", "La concordance des temps"]],
    ["La grammaire du texte", ["La cohérence textuelle", "La reprise de l'information", "Les marqueurs de relation et les organisateurs textuels", "Le discours rapporté", "Le point de vue et la modalisation"]],
    ["Le texte argumentatif", ["Texte argumentatif", "La thèse et les arguments", "Les stratégies argumentatives", "La réfutation et la concession", "La lettre ouverte"]],
    ["Le texte explicatif", ["La séquence explicative", "Les procédés explicatifs"]],
    ["La littérature", ["Texte narratif", "L'univers narratif et les personnages", "La poésie et les figures de style", "Le théâtre", "L'analyse littéraire"]],
    ["L'orthographe et la ponctuation", ["Homophones", "Ponctuation", "La virgule"]],
  ]],

  // ---------- Langues ----------
  [/angl/i, PRIMAIRE, [
    ["Hello!", ["Greetings and introductions", "Colours and numbers", "The alphabet"]],
    ["My world", ["My family", "My body", "Animals", "Food", "Clothes"]],
    ["Time", ["Days, months and seasons", "Telling time", "The weather"]],
    ["At school", ["Classroom objects", "Classroom instructions"]],
    ["Grammar", ["Simple present", "Present progressive", "Asking questions", "Vocabulary"]],
    ["Communication", ["Reading comprehension", "Listening comprehension", "Pronunciation"]],
  ]],
  [/angl/i, SECONDAIRE, [
    ["Verb tenses", ["Simple present", "Present progressive", "Simple past", "Irregular verbs", "Past progressive", "Future (will / going to)", "Present perfect"]],
    ["Building sentences", ["Questions and negative sentences", "Pronouns and possessives", "Comparatives and superlatives", "Modals", "Prepositions", "Connectors"]],
    ["Vocabulary", ["Vocabulary", "Phrasal verbs", "Idioms and expressions"]],
    ["Communication", ["Reading comprehension", "Listening comprehension", "Writing a text", "Pronunciation", "Oral interaction"]],
  ]],
  [/espagnol/i, null, [
    ["¡Hola!", ["Saludos y presentaciones", "El alfabeto y la pronunciación", "Números"]],
    ["Mi mundo", ["La familia", "Los colores y la ropa", "La comida", "La escuela", "Vocabulario"]],
    ["Gramática", ["Los artículos y el género", "Verbos ser y estar", "Presente de indicativo", "Los verbos irregulares", "Las preguntas"]],
  ]],

  // ---------- Sciences ----------
  [/science|techno/i, PRIMAIRE, [
    ["L'univers matériel", ["Les états de la matière", "Les propriétés des objets et des matériaux", "Les mélanges", "Les sources d'énergie", "Les forces et les mouvements", "Les machines simples"]],
    ["La Terre et l'espace", ["Le jour et la nuit", "Les saisons", "Le système solaire", "Le cycle de l'eau", "Les roches et les minéraux", "La Terre et l'Univers"]],
    ["L'univers vivant", ["Les besoins des êtres vivants", "Le cycle de vie", "Les habitats et l'adaptation", "Le corps humain", "Les chaînes alimentaires"]],
  ]],
  [/science|techno/i, ["S1", "S2"], [
    ["L'univers matériel", ["Propriétés de la matière", "Mélanges et solutions", "Changements physiques et chimiques", "Atome et tableau périodique"]],
    ["L'univers vivant", ["La cellule", "Écologie", "La reproduction des êtres vivants", "Le corps humain"]],
    ["La Terre et l'espace", ["La Terre et l'Univers", "La structure de la Terre", "L'atmosphère et l'hydrosphère"]],
    ["L'univers technologique", ["Le langage des lignes et le dessin technique", "Les fonctions mécaniques élémentaires", "Les mouvements et les mécanismes", "Les matériaux"]],
  ]],
  [/science|techno|\bATS\b|\bSTE\b/i, ["S3", "S4"], [
    ["L'être humain", ["Le corps humain", "La nutrition et le système digestif", "Les systèmes respiratoire et circulatoire", "Le système excréteur", "Le système nerveux et les sens", "Le système musculosquelettique", "La reproduction humaine"]],
    ["L'univers matériel", ["Atome et tableau périodique", "Les molécules et les ions", "Les solutions et la concentration", "Changements physiques et chimiques", "Électricité", "Énergie"]],
    ["La Terre, l'espace et l'environnement", ["Écologie", "Les cycles biogéochimiques", "Les ressources énergétiques"]],
    ["L'univers vivant", ["Génétique", "Les populations et les communautés"]],
    ["L'univers technologique", ["Ingénierie mécanique", "L'ingénierie électrique", "Les matériaux et leurs contraintes", "Forces et mouvement"]],
  ]],
  [/chimie/i, null, [
    ["Les gaz", ["Les propriétés des gaz", "Les lois des gaz", "La loi des gaz parfaits"]],
    ["L'aspect énergétique des transformations", ["Les réactions endothermiques et exothermiques", "La chaleur de réaction"]],
    ["La vitesse de réaction", ["La vitesse de réaction", "Les facteurs qui influencent la vitesse"]],
    ["L'équilibre chimique", ["L'équilibre chimique", "Le principe de Le Chatelier", "Les acides et les bases (pH)"]],
    ["La stœchiométrie", ["Stœchiométrie", "La mole et la masse molaire"]],
  ]],
  [/^physique$/i, null, [
    ["La cinématique", ["Cinématique", "Le mouvement rectiligne uniforme", "Le mouvement accéléré", "La chute libre"]],
    ["La dynamique", ["Forces et mouvement", "Les lois de Newton", "Le frottement et le plan incliné"]],
    ["L'énergie mécanique", ["Le travail et la puissance", "L'énergie cinétique et potentielle", "La conservation de l'énergie"]],
    ["L'optique", ["Ondes et lumière", "La réflexion et les miroirs", "La réfraction", "Les lentilles"]],
  ]],

  // ---------- Univers social ----------
  [/univers social|g[ée]ograph.*hist/i, null, [
    ["Les outils", ["Lire une carte et une ligne du temps", "Les régions du Québec", "Les continents et les océans", "Les océans du monde"]],
    ["Les premiers peuples", ["Les premiers occupants", "Les Iroquoiens vers 1500", "Les Algonquiens vers 1500", "Les Incas et les Iroquoiens", "Les Micmacs et les Inuits", "Les territoires autochtones"]],
    ["La Nouvelle-France", ["La Nouvelle-France vers 1645", "La société canadienne vers 1745", "La Conquête et le Régime britannique"]],
    ["Le Québec d'hier à aujourd'hui", ["La société canadienne vers 1820", "La société québécoise vers 1905", "Le Québec de 1960 à 1980", "Les territoires et la population", "La démocratie et les droits"]],
    ["Le monde : pays, drapeaux et cultures", ["Drapeaux et capitales d'Europe", "Drapeaux et capitales des Amériques", "Drapeaux et capitales d'Afrique", "Les drapeaux du monde", "Les costumes traditionnels du monde"]],
    ["L'histoire du monde", ["La Renaissance et l'humanisme", "Les costumes à travers l'histoire"]],
  ]],
  [/g[ée]ograph/i, null, [
    ["Les outils du géographe", ["Lire une carte", "Les continents et les océans", "Les océans du monde"]],
    ["Le territoire urbain", ["Les territoires urbains", "Les risques naturels"]],
    ["Le territoire région", ["Les régions touristiques", "Les régions industrielles et énergétiques", "Environnement"]],
    ["Le territoire agricole", ["Les territoires agricoles"]],
    ["Le territoire autochtone", ["Les territoires autochtones"]],
    ["Le territoire protégé", ["Les parcs nationaux et les territoires protégés"]],
    ["La population", ["Population"]],
    ["Le monde : pays, drapeaux et cultures", ["Drapeaux et capitales d'Europe", "Drapeaux et capitales des Amériques", "Drapeaux et capitales d'Afrique", "Les drapeaux du monde", "Les costumes traditionnels du monde"]],
  ]],
  [/histoire.*qu[ée]bec/i, null, [
    ["Des origines à 1608 : l'expérience des Autochtones", ["Premiers occupants", "Les premiers contacts avec les Européens"]],
    ["1608-1760 : la Nouvelle-France", ["La Nouvelle-France", "La société coloniale et le régime seigneurial", "Le commerce des fourrures"]],
    ["1760-1791 : la Conquête et le changement d'empire", ["La Conquête et le Régime britannique", "L'Acte de Québec"]],
    ["1791-1840 : les luttes nationales", ["L'Acte constitutionnel de 1791", "Les rébellions de 1837-1838"]],
    ["1840-1896 : la formation du régime fédéral", ["L'Acte d'Union", "La Confédération", "L'industrialisation"]],
    ["1896-1945 : nationalismes et autonomie du Canada", ["Les guerres mondiales et la conscription", "La crise des années 1930"]],
    ["1945-1980 : la modernisation du Québec", ["La Grande Noirceur", "La Révolution tranquille"]],
    ["1980 à nos jours : les choix de société", ["Les référendums", "Le Québec contemporain"]],
  ]],
  [/histoire/i, null, [
    ["La sédentarisation", ["La sédentarisation"]],
    ["L'émergence d'une civilisation", ["La Mésopotamie et l'écriture", "L'Égypte ancienne"]],
    ["L'Antiquité", ["L'Antiquité", "Athènes : une première expérience de démocratie", "La romanisation"]],
    ["Le Moyen Âge", ["La christianisation de l'Occident", "L'essor urbain et commercial"]],
    ["La Renaissance et les explorations", ["La Renaissance et l'humanisme", "La Renaissance", "L'expansion européenne dans le monde"]],
    ["Les révolutions", ["Les révolutions américaine et française", "L'industrialisation", "L'impérialisme"]],
    ["Le monde d'aujourd'hui", ["La reconnaissance des libertés et des droits civils"]],
    ["Les costumes et les cultures", ["Les costumes à travers l'histoire", "Les costumes traditionnels du monde"]],
  ]],
  [/monde contemporain/i, null, [
    ["L'environnement", ["Environnement", "Les changements climatiques"]],
    ["La population", ["Population", "Les migrations"]],
    ["Le pouvoir", ["Les États et les organisations internationales", "La souveraineté des États"]],
    ["La richesse", ["La répartition de la richesse", "La mondialisation de l'économie"]],
    ["Les tensions et les conflits", ["Les tensions et les conflits", "Les interventions internationales"]],
  ]],
  [/financ/i, null, [
    ["Consommer des biens et des services", ["La consommation", "Le budget", "Les droits et responsabilités du consommateur"]],
    ["Intégrer le monde du travail", ["Le monde du travail", "Le salaire et les déductions", "Les impôts"]],
    ["Poursuivre des études", ["Financer ses études", "L'épargne", "Le crédit"]],
  ]],

  // ---------- Culture et citoyenneté québécoise ----------
  [/culture|citoy/i, PRIMAIRE, [
    ["Moi et les autres", ["Les identités", "Les relations interpersonnelles", "L'autonomie"]],
    ["Vivre ensemble", ["Le vivre-ensemble", "L'interdépendance", "Les droits et libertés", "La démocratie"]],
    ["Le dialogue", ["Le dialogue"]],
  ]],
  [/culture|citoy/i, SECONDAIRE, [
    ["L'individu", ["L'autonomie", "Les identités", "Les relations interpersonnelles", "Les relations intimes à l'adolescence"]],
    ["La société", ["L'interdépendance", "La solidarité sociale", "L'ordre social", "La société québécoise"]],
    ["La démocratie et les droits", ["Les institutions démocratiques du Québec et du Canada", "Droits et responsabilités"]],
    ["Le dialogue", ["Le dialogue et la pensée critique"]],
  ]],

  // ---------- Arts et éducation physique ----------
  [/arts/i, null, [
    ["Le langage plastique", ["Les couleurs", "Les éléments du langage plastique", "Les formes et les textures", "La perspective"]],
    ["Les techniques", ["Le dessin", "La peinture", "Le modelage et la sculpture", "Le collage"]],
    ["Apprécier des œuvres", ["Histoire de l'art", "Les artistes québécois"]],
  ]],
  [/musique/i, null, [
    ["Le langage musical", ["Les notes de musique", "Le rythme", "Les nuances et le tempo"]],
    ["Les instruments", ["Les instruments", "Les familles d'instruments"]],
    ["Apprécier la musique", ["Les styles musicaux", "Histoire de la musique"]],
  ]],
  [/éducation physique|education physique/i, null, [
    ["Agir", ["Les habiletés motrices", "Les sports individuels"]],
    ["Interagir", ["Les sports collectifs", "L'esprit sportif"]],
    ["Adopter un mode de vie sain", ["La condition physique", "Les saines habitudes de vie", "La sécurité"]],
  ]],
];

// "1re année du primaire" → "P1", "3e secondaire" → "S3".
const niveauDeAnnee = (annee) => (/secondaire/.test(annee || "") ? "S" : "P") + (parseInt(annee, 10) || 1);
// Les chapitres numérotés d'une matière pour une année : [{ no, titre, lecons: [{ no, titre }] }].
// Sans programme pour la matière, les sujets habituels forment un seul chapitre.
function programmePour(matiere, annee) {
  const nv = niveauDeAnnee(annee);
  const ligne = PROGRAMME.find(([re, niveaux]) => re.test(matiere || "") && (!niveaux || niveaux.includes(nv)));
  const chapitres = ligne ? ligne[2] : (typeof sujetsPour === "function" && sujetsPour(matiere).length ? [["Leçons", sujetsPour(matiere)]] : []);
  // Pages du manuel : une leçon va jusqu'à la leçon suivante (ou aux exercices supplémentaires),
  // un chapitre jusqu'au chapitre suivant (ou aux annexes) : « p. 28-33 ».
  const fin = ligne?.[4];
  const pp = (a, b) => (a == null ? "" : b != null && b > a ? `p. ${a}-${b}` : `p. ${a}`);
  return chapitres.map(([titre, lecons, pg], i) => {
    const suivant = chapitres[i + 1]?.[2]?.[0] ?? fin;
    return {
      no: i + 1, titre, pages: pg ? pp(pg[0], suivant != null ? suivant - 1 : null) : "",
      lecons: lecons.map((t, j) => ({ no: `${i + 1}.${j + 1}`, titre: t, chapitre: i + 1,
        pages: pg ? pp(pg[1][j], (pg[1][j + 1] ?? pg[2]) - 1) : "" })),
    };
  });
}
// Nom du manuel recopié (ex. « Carrément MATH – 2e secondaire (ERPI) »), ou "" si les chapitres viennent du programme.
function manuelPour(matiere, annee) {
  const nv = niveauDeAnnee(annee);
  return PROGRAMME.find(([re, niveaux]) => re.test(matiere || "") && (!niveaux || niveaux.includes(nv)))?.[3] || "";
}
// Numéro « 2.1 » d'une leçon (ou "" si elle a été écrite à la main).
function numeroLecon(matiere, annee, sujet) {
  const s = String(sujet || "").toLowerCase();
  for (const c of programmePour(matiere, annee)) for (const l of c.lecons) if (l.titre.toLowerCase() === s) return l.no;
  return "";
}
