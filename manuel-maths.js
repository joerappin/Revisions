// Leçons d'algèbre qui suivent le manuel « Carrément MATH – 2e secondaire » (ERPI), chapitres 3 et 4 :
// mêmes titres de leçons, même découpage en pages (notions), contenu rédigé d'après le programme (rien de recopié).
// Chaque page a ses propres questions, générées avec de nouveaux nombres à chaque lecture :
// la question affichée en bas d'une page porte toujours sur CETTE page.
const ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nb = (n) => (n < 0 ? `−${-n}` : `${n}`);
const signe = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
const coef = (n) => (n === 1 ? "" : n === -1 ? "−" : nb(n));
const melange = (a) => { const t = [...a]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
const base = (type, enonce, reponse, explication, extra = {}) => ({ type, enonce, choix: [], reponse: String(reponse), reponses_acceptees: [], tolerance: 0, explication, image_url: "", image_svg: "", ...extra });
const qcm = (enonce, bonne, fausses, explication) =>
  base("qcm", enonce, bonne, explication, { choix: melange([String(bonne), ...[...new Set(fausses.map(String))].filter((f) => f !== String(bonne)).slice(0, 3)]) });
const vf = (enonce, vrai, explication) => base("vrai_faux", `Vrai ou faux ? ${enonce}`, vrai ? "Vrai" : "Faux", explication, { choix: ["Vrai", "Faux"] });
const num = (enonce, rep, explication) => base("numerique", enonce, rep, explication);
const ecrire = (enonce, rep, explication, acceptees = []) => base("ouverte", enonce, rep, explication, { reponses_acceptees: acceptees });
const MOTS = ["", "", "Le double", "Le triple", "Le quadruple"];

const LECONS = {
  // ---------- Chapitre 3 · Introduction à l'algèbre ----------
  "De l'arithmétique à l'algèbre": {
    titre: "De l'arithmétique à l'algèbre : la lettre entre en scène !",
    intro: "En arithmétique, on calcule avec des nombres connus. En algèbre, on utilise une lettre pour représenter un nombre qu'on ne connaît pas encore ou qui peut changer.",
    pages: [
      { titre: "La variable : une lettre pour un nombre", visuel: "expression",
        explication: "Une variable est une lettre (x, n, a…) qui représente un nombre inconnu ou un nombre qui peut prendre plusieurs valeurs. On choisit souvent une lettre qui rappelle ce qu'on cherche (p pour un prix, n pour un nombre).",
        exemple: "« Le nombre d'élèves dans la classe » → n.\nSi chaque élève a 3 cahiers, le nombre de cahiers est 3n.",
        questions: [
          () => { const k = ent(2, 9); return qcm(`Chaque boîte contient ${k} crayons. Il y a b boîtes. Quelle expression donne le nombre total de crayons ?`, `${k}b`, [`b + ${k}`, `${k} + b + b`, `b/${k}`], `Pour b boîtes de ${k} crayons, on multiplie : ${k} × b = ${k}b.`); },
          () => vf("Dans une expression algébrique, une lettre représente un nombre.", true, "Oui : la lettre (la variable) remplace un nombre inconnu ou qui peut changer."),
          () => { const p = ent(2, 12); return qcm(`Un billet coûte ${p} $. Quelle expression donne le prix de n billets ?`, `${p}n`, [`n + ${p}`, `${p} + n`, `n − ${p}`], `n billets à ${p} $ chacun : ${p} × n = ${p}n.`); },
        ] },
      { titre: "Traduire une phrase en expression algébrique", visuel: "probleme",
        explication: "On traduit chaque mot en symbole : « le double » = 2x, « le triple » = 3x, « augmenté de » ou « de plus » = +, « diminué de » ou « de moins » = −, « la moitié » = x/2.",
        exemple: "« Le triple d'un nombre, diminué de 4 » → 3x − 4.\n« La moitié d'un nombre, augmentée de 7 » → x/2 + 7.",
        questions: [
          () => { const k = ent(2, 4), b = ent(1, 9); return qcm(`Traduis : « ${MOTS[k]} d'un nombre, augmenté de ${b} ».`, `${k}x + ${b}`, [`${k}(x + ${b})`, `x + ${k} + ${b}`, `${b}x + ${k}`], `${MOTS[k]} d'un nombre = ${k}x; augmenté de ${b} = + ${b}. Réponse : ${k}x + ${b}.`); },
          () => { const b = ent(2, 9); return qcm(`Traduis : « Un nombre diminué de ${b} ».`, `x − ${b}`, [`${b} − x`, `x + ${b}`, `${b}x`], `« Diminué de ${b} » : on enlève ${b} au nombre → x − ${b}.`); },
          () => { const b = ent(1, 9); return ecrire(`Écris l'expression : « La moitié d'un nombre, augmentée de ${b} » (utilise x).`, `x/2 + ${b}`, `La moitié de x = x/2, puis + ${b}.`, [`${b} + x/2`, `0.5x + ${b}`]); },
        ] },
      { titre: "Calculer la valeur d'une expression", visuel: "expression",
        explication: "Pour trouver la valeur numérique d'une expression, on remplace la lettre par le nombre donné, puis on respecte la priorité des opérations (× et ÷ avant + et −).",
        exemple: "Si x = 4 : 3x + 5 = 3 × 4 + 5 = 12 + 5 = 17.",
        questions: [
          () => { const a = ent(2, 9), b = ent(1, 12), x = ent(1, 8); return num(`Calcule la valeur de ${a}x + ${b} si x = ${x}.`, a * x + b, `${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}.`); },
          () => { const a = ent(2, 6), b = ent(1, 9), x = ent(2, 7); return num(`Calcule la valeur de ${a}(x + ${b}) si x = ${x}.`, a * (x + b), `Parenthèses d'abord : ${x} + ${b} = ${x + b}, puis ${a} × ${x + b} = ${a * (x + b)}.`); },
          () => { const a = ent(3, 9), x = ent(2, 6), b = ent(1, a * x - 1); return num(`Calcule la valeur de ${a}n − ${b} si n = ${x}.`, a * x - b, `${a} × ${x} − ${b} = ${a * x} − ${b} = ${a * x - b}.`); },
        ] },
    ],
    astuces: ["Lis la phrase morceau par morceau et traduis chaque mot.", "Remplace toujours la lettre entre parenthèses quand le nombre est négatif."],
    pieges: ["« Le double d'un nombre augmenté de 3 » (2x + 3) n'est pas « le double de (un nombre augmenté de 3) » (2(x + 3)).", "3x veut dire 3 × x, pas « 3 et x » collés."],
  },
  "Les conventions de l'algèbre": {
    titre: "Les conventions de l'algèbre : parler la langue des maths !",
    intro: "Pour que tout le monde écrive l'algèbre de la même façon, on suit des règles d'écriture et on utilise un vocabulaire précis.",
    pages: [
      { titre: "Terme, coefficient, variable et constante", visuel: "expression",
        explication: "Une expression est formée de termes séparés par + ou −. Dans un terme comme 5x, 5 est le coefficient et x la variable. Un terme sans lettre est une constante.",
        exemple: "Dans 4x − 7 + 2y : les termes sont 4x, −7 et 2y. Le coefficient de x est 4, celui de y est 2, la constante est −7.",
        questions: [
          () => { const a = ent(2, 9), b = ent(1, 12); return qcm(`Dans l'expression ${a}x + ${b}, quel est le coefficient de x ?`, a, [b, "x", a + b], `Le coefficient est le nombre devant la lettre : ${a}. ${b} est la constante.`); },
          () => { const a = ent(2, 9), b = ent(1, 15); return qcm(`Dans l'expression ${a}y − ${b}, quelle est la constante ?`, `−${b}`, [a, `${a}y`, b + a], `La constante est le terme sans lettre, avec son signe : −${b}.`); },
          () => { const a = ent(2, 7), b = ent(2, 7), c = ent(1, 9); return num(`Combien de termes contient l'expression ${a}x + ${b}y − ${c} ?`, 3, `Les termes sont ${a}x, ${b}y et −${c} : il y en a 3.`); },
        ] },
      { titre: "Les règles d'écriture", visuel: "expression",
        explication: "On n'écrit pas le signe × entre un nombre et une lettre : 3 × x s'écrit 3x. On n'écrit pas le coefficient 1 : 1x s'écrit x (et −1x s'écrit −x). x × x s'écrit x². Le nombre se place avant la lettre : x3 s'écrit 3x.",
        exemple: "4 × a = 4a ; 1 × y = y ; n × n = n² ; −1 × b = −b.",
        questions: [
          () => qcm("Comment écrit-on 1x selon les conventions ?", "x", ["1x", "x1", "1"], "Le coefficient 1 ne s'écrit pas : 1x = x."),
          () => { const k = ent(2, 9); return qcm(`Comment écrit-on ${k} × a ?`, `${k}a`, [`a${k}`, `${k} + a`, `${k}×a`], `On enlève le × et on place le nombre devant : ${k}a.`); },
          () => qcm("Comment écrit-on n × n ?", "n²", ["2n", "nn", "n + n"], "Un nombre multiplié par lui-même s'écrit au carré : n × n = n²."),
          () => vf("−1y s'écrit −y.", true, "Le coefficient −1 s'écrit seulement avec le signe : −y."),
        ] },
      { titre: "Les termes semblables", visuel: "semblables",
        explication: "Des termes semblables ont exactement la même partie littérale : même(s) lettre(s) avec le même exposant. Les constantes sont semblables entre elles.",
        exemple: "3x et −5x sont semblables. 2a et 2b ne le sont pas. x et x² ne le sont pas.",
        questions: [
          () => { const a = ent(2, 9), k = ent(2, 9); return qcm(`Lequel de ces termes est semblable à ${a}x ?`, `${k}x`, [`${k}y`, `${k}x²`, `${k}`], `Même lettre et même exposant : ${k}x.`); },
          () => vf("4a et 4a² sont des termes semblables.", false, "Non : l'exposant n'est pas le même (a et a²)."),
          () => vf("7 et −2 sont des termes semblables.", true, "Oui : deux constantes sont toujours semblables."),
        ] },
    ],
    astuces: ["Entoure chaque terme avec son signe avant de répondre.", "Coefficient = nombre devant la lettre, constante = nombre seul."],
    pieges: ["La constante garde son signe : dans 3x − 8, la constante est −8.", "x et x² ne sont PAS semblables."],
  },
  "Les opérations sur les expressions algébriques": {
    titre: "Les opérations sur les expressions algébriques : simplifier comme un pro !",
    intro: "On peut additionner, soustraire, multiplier et diviser des expressions algébriques, à condition de respecter quelques règles.",
    pages: [
      { titre: "Additionner et soustraire (réduire)", visuel: "semblables",
        explication: "Réduire une expression, c'est regrouper les termes semblables en additionnant (ou soustrayant) leurs coefficients. Les termes non semblables restent séparés.",
        exemple: "4x + 3 + 2x − 1 = 6x + 2.\n5a + 2b − a = 4a + 2b.",
        questions: [
          () => { const a = ent(2, 8), c = ent(1, 7), b = ent(1, 9); return ecrire(`Réduis : ${a}x + ${b} + ${coef(c)}x`, `${a + c}x + ${b}`, `${a}x + ${c}x = ${a + c}x; le ${b} reste seul.`); },
          () => { const a = ent(4, 9), c = ent(1, a - 1), b = ent(5, 12), d = ent(1, 4); return ecrire(`Réduis : ${a}x + ${b} − ${coef(c)}x − ${d}`, `${coef(a - c)}x + ${b - d}`, `Les x : ${a}x − ${c}x = ${coef(a - c)}x. Les nombres : ${b} − ${d} = ${b - d}.`); },
          () => { const a = ent(3, 8), b = ent(1, 6), d = ent(1, 6); return qcm(`Réduis : ${a}a + ${coef(b)}b − a + ${coef(d)}b`, `${a - 1}a + ${b + d}b`, [`${a + b + d - 1}ab`, `${a + 1}a + ${b + d}b`, `${a}a + ${b + d}b`], `Les a : ${a}a − a = ${a - 1}a; les b : ${b}b + ${d}b = ${b + d}b.`); },
        ] },
      { titre: "Multiplier une expression par un nombre", visuel: "expression",
        explication: "Pour multiplier un terme par un nombre, on multiplie le coefficient par ce nombre : la partie littérale ne change pas. Pour deux monômes, on multiplie les coefficients et les lettres (x × x = x²).",
        exemple: "4 × 3x = 12x ; 2x × 5x = 10x².",
        questions: [
          () => { const a = ent(2, 9), b = ent(2, 9); return ecrire(`Calcule : ${a} × ${b}x`, `${a * b}x`, `On multiplie les coefficients : ${a} × ${b} = ${a * b}, donc ${a * b}x.`); },
          () => { const a = ent(2, 6), b = a === 2 ? ent(3, 6) : ent(2, 6); return qcm(`Calcule : ${a}x × ${b}x`, `${a * b}x²`, [`${a * b}x`, `${a + b}x²`, `${a + b}x`], `${a} × ${b} = ${a * b} et x × x = x² : ${a * b}x².`); },
        ] },
      { titre: "La distributivité", visuel: "distributivite",
        explication: "Pour enlever les parenthèses, on multiplie le nombre devant la parenthèse par CHAQUE terme à l'intérieur. Un nombre négatif devant change le signe de chaque terme.",
        exemple: "3(x + 4) = 3x + 12.\n−2(x − 5) = −2x + 10.",
        questions: [
          () => { const a = ent(2, 7), b = ent(1, 9); return ecrire(`Développe : ${a}(x + ${b})`, `${a}x + ${a * b}`, `${a} × x = ${a}x et ${a} × ${b} = ${a * b}.`); },
          () => { const a = ent(2, 6), b = ent(1, 9); return qcm(`Développe : −${a}(x − ${b})`, `−${a}x + ${a * b}`, [`−${a}x − ${a * b}`, `${a}x − ${a * b}`, `−${a}x − ${b}`], `−${a} × x = −${a}x et −${a} × (−${b}) = +${a * b}.`); },
        ] },
      { titre: "Diviser une expression par un nombre", visuel: "expression",
        explication: "Pour diviser une expression par un nombre, on divise CHAQUE terme par ce nombre.",
        exemple: "(6x + 9) ÷ 3 = 2x + 3.",
        questions: [
          () => { const k = ent(2, 5), a = ent(1, 6), b = ent(1, 7); return ecrire(`Calcule : (${k * a}x + ${k * b}) ÷ ${k}`, `${coef(a)}x + ${b}`, `On divise chaque terme par ${k} : ${k * a}x ÷ ${k} = ${coef(a)}x et ${k * b} ÷ ${k} = ${b}.`); },
          () => { const k = ent(2, 6), a = ent(2, 8); return ecrire(`Calcule : ${k * a}x ÷ ${k}`, `${a}x`, `${k * a} ÷ ${k} = ${a}, donc ${a}x.`); },
        ] },
    ],
    astuces: ["Souligne les termes semblables d'une même couleur avant de réduire.", "Avec la distributivité, trace des flèches du nombre vers chaque terme."],
    pieges: ["On n'additionne jamais des x avec des nombres : 3x + 2 ne fait pas 5x.", "Moins par moins donne plus : −2 × (−5) = +10."],
  },
  // ---------- Chapitre 4 · La résolution des problèmes algébriques ----------
  "Les équations algébriques à une inconnue": {
    titre: "Les équations à une inconnue : trouve la valeur cachée !",
    intro: "Une équation est une égalité qui contient une inconnue. Résoudre l'équation, c'est trouver la valeur de l'inconnue qui rend l'égalité vraie.",
    pages: [
      { titre: "Qu'est-ce qu'une équation ?", visuel: "balance",
        explication: "Une équation est une égalité (avec un signe =) qui contient au moins une inconnue. Elle a deux membres : celui de gauche et celui de droite. La solution est la valeur de l'inconnue qui rend les deux membres égaux.",
        exemple: "2x + 3 = 11 est une équation. Sa solution est x = 4, car 2 × 4 + 3 = 11.",
        questions: [
          () => { const a = ent(2, 9), b = ent(1, 9); return vf(`${a}x + ${b} est une équation.`, false, "Non : il n'y a pas de signe =, c'est une expression algébrique."); },
          () => { const a = ent(2, 9), x = ent(1, 9), b = ent(1, 9); return vf(`${a}x + ${b} = ${a * x + b} est une équation.`, true, "Oui : c'est une égalité (signe =) qui contient une inconnue."); },
          () => qcm("Dans l'équation 3x − 2 = 10, quel est le membre de droite ?", "10", ["3x − 2", "3x", "x"], "Le membre de droite est ce qui est à droite du signe = : 10."),
        ] },
      { titre: "Vérifier une solution", visuel: "balance",
        explication: "Pour vérifier si un nombre est solution, on le remplace dans l'équation et on calcule chaque membre. Si les deux membres donnent le même résultat, c'est une solution.",
        exemple: "x = 5 est-il solution de 3x − 4 = 11 ? 3 × 5 − 4 = 11 ✔ Oui.",
        questions: [
          () => { const a = ent(2, 7), x = ent(2, 9), b = ent(1, 9); return vf(`x = ${x} est solution de ${a}x + ${b} = ${a * x + b}.`, true, `${a} × ${x} + ${b} = ${a * x + b} ✔ Les deux membres sont égaux.`); },
          () => { const a = ent(2, 7), x = ent(2, 9), b = ent(1, 9); return vf(`x = ${x + 1} est solution de ${a}x + ${b} = ${a * x + b}.`, false, `${a} × ${x + 1} + ${b} = ${a * (x + 1) + b}, pas ${a * x + b}. La solution est x = ${x}.`); },
          () => { const a = ent(2, 5), x = ent(2, 8), b = ent(1, 9); return qcm(`Quelle valeur est solution de ${a}x + ${b} = ${a * x + b} ?`, x, [x + 1, x - 1, a * x], `On essaie : ${a} × ${x} + ${b} = ${a * x + b} ✔`); },
        ] },
      { titre: "La balance : les règles de transformation", visuel: "balance",
        explication: "Une équation est comme une balance en équilibre : on peut ajouter, soustraire, multiplier ou diviser les deux membres par le même nombre (sauf diviser par 0) sans changer la solution. On fait l'opération inverse pour isoler x.",
        exemple: "x + 7 = 12 → on soustrait 7 des deux côtés → x = 5.\n4x = 20 → on divise les deux côtés par 4 → x = 5.",
        questions: [
          () => { const b = ent(2, 15), x = ent(2, 20); return num(`Résous : x + ${b} = ${x + b}`, x, `On soustrait ${b} des deux côtés : x = ${x + b} − ${b} = ${x}.`); },
          () => { const a = ent(2, 9), x = ent(2, 12); return num(`Résous : ${a}x = ${a * x}`, x, `On divise les deux côtés par ${a} : x = ${a * x} ÷ ${a} = ${x}.`); },
          () => { const b = ent(2, 12), x = ent(b + 1, 25); return num(`Résous : x − ${b} = ${x - b}`, x, `On ajoute ${b} des deux côtés : x = ${x - b} + ${b} = ${x}.`); },
        ] },
      { titre: "Résoudre une équation en deux étapes", visuel: "balance",
        explication: "Pour ax + b = c : 1) on défait d'abord l'addition ou la soustraction (on enlève b des deux côtés); 2) on défait la multiplication (on divise par a). On vérifie toujours la réponse.",
        exemple: "2x + 3 = 11 → 2x = 8 → x = 4. Vérification : 2 × 4 + 3 = 11 ✔",
        questions: [
          () => { const a = ent(2, 9), x = ent(-4, 10), b = ent(1, 15); return num(`Résous : ${a}x + ${b} = ${nb(a * x + b)}`, x, `${a}x = ${nb(a * x + b)} − ${b} = ${nb(a * x)}, puis x = ${nb(a * x)} ÷ ${a} = ${nb(x)}.`); },
          () => { const a = ent(2, 9), x = ent(1, 10), b = ent(1, 15); return num(`Résous : ${a}x − ${b} = ${nb(a * x - b)}`, x, `${a}x = ${nb(a * x - b)} + ${b} = ${a * x}, puis x = ${a * x} ÷ ${a} = ${x}.`); },
          () => qcm("Pour résoudre 5x + 4 = 29, quelle est la première étape ?", "Soustraire 4 des deux côtés", ["Diviser par 5 seulement à gauche", "Ajouter 4 des deux côtés", "Multiplier par 5 des deux côtés"], "On défait d'abord le + 4 : on soustrait 4 des deux membres (5x = 25), puis on divise par 5."),
        ] },
    ],
    astuces: ["Ce que tu fais d'un côté de la balance, fais-le de l'autre.", "Vérifie toujours en remplaçant x dans l'équation de départ."],
    pieges: ["Ne divise pas seulement un terme : tout le membre est divisé.", "x + 7 = 12 ne donne pas x = 19 : on fait l'opération INVERSE (− 7)."],
  },
  "Les problèmes de comparaison (ax + b = c)": {
    titre: "Les problèmes de comparaison : de plus, de moins, fois plus !",
    intro: "Dans un problème de comparaison, plusieurs quantités sont comparées à une même inconnue. On les exprime toutes avec la même lettre, puis on écrit une équation de la forme ax + b = c.",
    pages: [
      { titre: "Choisir l'inconnue et exprimer les quantités", visuel: "probleme",
        explication: "On choisit x pour la quantité à laquelle les autres sont comparées. « 5 de plus que » = x + 5; « 3 fois plus que » = 3x; « 2 de moins que » = x − 2.",
        exemple: "Léa a 4 ans de plus que Tom : Tom = x, Léa = x + 4.",
        questions: [
          () => { const e = ent(2, 9); return qcm(`Ana a ${e} billes de plus que Ben. Si Ben a x billes, combien en a Ana ?`, `x + ${e}`, [`${e}x`, `x − ${e}`, `${e} − x`], `« ${e} de plus que » : x + ${e}.`); },
          () => { const k = ent(2, 5); return qcm(`Zoé a ${k} fois plus de cartes que Max. Si Max a x cartes, combien en a Zoé ?`, `${k}x`, [`x + ${k}`, `x/${k}`, `${k} + x`], `« ${k} fois plus » : ${k} × x = ${k}x.`); },
        ] },
      { titre: "Écrire l'équation", visuel: "probleme",
        explication: "On additionne les expressions des quantités et on les égale au total donné : on obtient une équation ax + b = c.",
        exemple: "Tom = x, Léa = x + 4, ensemble 30 ans → x + x + 4 = 30 → 2x + 4 = 30.",
        questions: [
          () => { const e = ent(2, 9), t = ent(8, 16), tot = 2 * t + e; return qcm(`Léa a ${e} ans de plus que Tom. Ensemble, ils ont ${tot} ans. Quelle équation convient (Tom = x) ?`, `2x + ${e} = ${tot}`, [`x + ${e} = ${tot}`, `2x = ${tot} + ${e}`, `${e}x = ${tot}`], `x + (x + ${e}) = ${tot}, donc 2x + ${e} = ${tot}.`); },
          () => { const k = ent(2, 4), x = ent(3, 12); return qcm(`Sam a ${k} fois plus de livres que Lou. Ensemble, ils en ont ${(k + 1) * x}. Quelle équation convient (Lou = x) ?`, `${k + 1}x = ${(k + 1) * x}`, [`${k}x = ${(k + 1) * x}`, `x + ${k} = ${(k + 1) * x}`, `${k}x + 1 = ${(k + 1) * x}`], `x + ${k}x = ${k + 1}x, donc ${k + 1}x = ${(k + 1) * x}.`); },
        ] },
      { titre: "Résoudre et répondre", visuel: "balance",
        explication: "On résout l'équation, puis on répond à la question par une phrase complète en trouvant chaque quantité. On vérifie que le total est bon.",
        exemple: "2x + 4 = 30 → 2x = 26 → x = 13. Tom a 13 ans, Léa 17 ans (13 + 17 = 30 ✔).",
        questions: [
          () => { const e = ent(2, 9), t = ent(8, 16), tot = 2 * t + e; return num(`Léa a ${e} ans de plus que Tom. Ensemble, ils ont ${tot} ans. Quel âge a Tom ?`, t, `2x + ${e} = ${tot} → 2x = ${tot - e} → x = ${t}. Tom a ${t} ans.`); },
          () => { const k = ent(2, 4), b = ent(3, 20), x = ent(3, 25); return num(`« ${MOTS[k]} d'un nombre, augmenté de ${b}, vaut ${k * x + b}. » Quel est ce nombre ?`, x, `${k}x + ${b} = ${k * x + b} → ${k}x = ${k * x} → x = ${x}.`); },
        ] },
    ],
    astuces: ["Pose toujours « x = … » en mots avant d'écrire l'équation.", "Termine par une phrase réponse et une vérification."],
    pieges: ["« 3 de plus que » se traduit par + 3, pas par × 3.", "Ne t'arrête pas à x : la question demande parfois l'autre quantité."],
  },
  "Les problèmes de mise en égalité (ax + b = cx + d)": {
    titre: "La mise en égalité : quand deux situations se rejoignent !",
    intro: "Dans un problème de mise en égalité, deux situations dépendent de la même inconnue et on cherche quand elles sont égales. On obtient une équation avec l'inconnue des deux côtés : ax + b = cx + d.",
    pages: [
      { titre: "Deux expressions à égaler", visuel: "probleme",
        explication: "On écrit une expression pour chaque situation (souvent un montant de départ + un montant par unité), puis on les égale.",
        exemple: "Club A : 21 $ + 5 $ par séance → 5x + 21. Club B : 8 $ par séance → 8x. Même coût quand 5x + 21 = 8x.",
        questions: [
          () => { const a = ent(10, 30), p = ent(2, 6), q = p + ent(2, 5); return qcm(`Club A : ${a} $ d'inscription + ${p} $ par séance. Club B : ${q} $ par séance. Quelle équation donne le nombre de séances x où les coûts sont égaux ?`, `${p}x + ${a} = ${q}x`, [`${p}x = ${q}x + ${a}`, `${p + q}x = ${a}`, `${p}x + ${q}x = ${a}`], `Coût A = ${p}x + ${a}, coût B = ${q}x. On les égale.`); },
        ] },
      { titre: "Regrouper les x d'un même côté", visuel: "balance",
        explication: "On enlève le plus petit terme en x des deux côtés pour regrouper les x d'un seul côté, puis on regroupe les nombres de l'autre côté.",
        exemple: "5x + 21 = 8x → on soustrait 5x des deux côtés → 21 = 3x.",
        questions: [
          () => { const c = ent(1, 5), a = c + ent(1, 5), x = ent(-3, 8), b = ent(1, 12), d = (a - c) * x + b; return qcm(`Dans ${a}x + ${b} = ${coef(c)}x ${signe(d)}, on soustrait ${coef(c)}x des deux côtés. On obtient :`, `${coef(a - c)}x + ${b} = ${nb(d)}`, [`${a + c}x + ${b} = ${nb(d)}`, `${coef(a - c)}x = ${nb(d + b)}`, `${a}x + ${b} = ${nb(d - c)}`], `${a}x − ${c}x = ${coef(a - c)}x; le reste ne bouge pas.`); },
        ] },
      { titre: "Résoudre et vérifier", visuel: "balance",
        explication: "Une fois les x d'un côté, on résout comme d'habitude, puis on vérifie en calculant les DEUX membres de départ avec la solution trouvée.",
        exemple: "5x + 21 = 8x → 21 = 3x → x = 7. Vérification : 5 × 7 + 21 = 56 et 8 × 7 = 56 ✔ Après 7 séances, les deux clubs coûtent 56 $.",
        questions: [
          () => { const c = ent(1, 5), a = c + ent(1, 5), x = ent(-3, 9), b = ent(-9, 12), d = (a - c) * x + b; return num(`Résous : ${a}x ${signe(b)} = ${coef(c)}x ${signe(d)}`, x, `${a - c}x = ${nb(d)} ${signe(-b)} = ${nb(d - b)}, donc x = ${nb(x)}.`); },
          () => { const p = ent(2, 6), q = p + ent(2, 4), x = ent(3, 12), a = (q - p) * x; return num(`Club A : ${a} $ + ${p} $ par séance. Club B : ${q} $ par séance. Après combien de séances les coûts sont-ils égaux ?`, x, `${p}x + ${a} = ${q}x → ${a} = ${q - p}x → x = ${x} séances.`); },
        ] },
    ],
    astuces: ["Enlève le plus petit terme en x pour garder un coefficient positif.", "Vérifie avec les deux situations de départ."],
    pieges: ["En déplaçant un terme, il faut faire l'opération des DEUX côtés.", "Ne mélange pas le montant fixe et le montant par unité."],
  },
  "Les problèmes comportant une transformation": {
    titre: "Les problèmes de transformation : avant, après !",
    intro: "Dans ces problèmes, une quantité inconnue subit un changement (on ajoute, on enlève, on double…) et on connaît le résultat final. On écrit l'équation qui relie l'avant et l'après.",
    pages: [
      { titre: "Repérer la transformation", visuel: "probleme",
        explication: "On note x la quantité de départ, puis on applique la transformation décrite : « on ajoute 6 » → x + 6; « on double » → 2x; « on enlève le tiers » → x − x/3.",
        exemple: "Marc avait x $. Il en dépense 15 → il lui reste x − 15.",
        questions: [
          () => { const b = ent(3, 20); return qcm(`Julie avait x $. Elle reçoit ${b} $. Combien a-t-elle maintenant ?`, `x + ${b}`, [`x − ${b}`, `${b}x`, `${b} − x`], `Elle reçoit ${b} $ : on ajoute → x + ${b}.`); },
          () => { const b = ent(3, 20); return qcm(`Un réservoir contient x litres. On le double puis on retire ${b} litres. Quelle expression convient ?`, `2x − ${b}`, [`2(x − ${b})`, `x + 2 − ${b}`, `2x + ${b}`], `On double : 2x, puis on retire ${b} : 2x − ${b}.`); },
        ] },
      { titre: "Écrire et résoudre l'équation", visuel: "balance",
        explication: "On égale l'expression transformée au résultat final connu, puis on résout en défaisant les transformations dans l'ordre inverse.",
        exemple: "On double un nombre puis on retire 5 : on obtient 23. 2x − 5 = 23 → 2x = 28 → x = 14.",
        questions: [
          () => { const x = ent(5, 30), b = ent(2, 15); return num(`On double un nombre puis on retire ${b}. On obtient ${2 * x - b}. Quel est le nombre de départ ?`, x, `2x − ${b} = ${2 * x - b} → 2x = ${2 * x} → x = ${x}.`); },
          () => { const x = ent(20, 50), b = ent(3, 15); return num(`Marc avait un montant. Après avoir dépensé ${b} $, il lui reste ${x - b} $. Combien avait-il au départ ?`, x, `x − ${b} = ${x - b} → on ajoute ${b} des deux côtés : x = ${x}.`); },
        ] },
    ],
    astuces: ["Écris l'histoire en une ligne : départ → transformation → résultat.", "Pour remonter au départ, défais les étapes à l'envers."],
    pieges: ["« Doubler puis retirer 5 » (2x − 5) n'est pas « retirer 5 puis doubler » (2(x − 5)).", "Vérifie que ta réponse a du sens (un montant n'est pas négatif)."],
  },
  "Les problèmes comportant des taux": {
    titre: "Les problèmes de taux : forfaits, vitesses et prix !",
    intro: "Un taux compare deux quantités de natures différentes : un prix par article, des kilomètres par heure, des dollars par mois… Beaucoup de problèmes donnent une équation montant fixe + taux × quantité.",
    pages: [
      { titre: "Le taux", visuel: "probleme",
        explication: "Un taux s'exprime avec deux unités différentes (ex. 12 $/h, 80 km/h). Le taux unitaire est la valeur pour UNE unité.",
        exemple: "45 $ pour 3 h → 45 ÷ 3 = 15 $/h.",
        questions: [
          () => { const t = ent(8, 25), h = ent(2, 6); return num(`Tu gagnes ${t * h} $ en ${h} heures. Quel est ton taux horaire (en $ par heure) ?`, t, `${t * h} ÷ ${h} = ${t} $/h.`); },
          () => { const v = ent(5, 12) * 10, h = ent(2, 5); return num(`Une voiture roule ${v * h} km en ${h} h à vitesse constante. Quelle est sa vitesse en km/h ?`, v, `${v * h} ÷ ${h} = ${v} km/h.`); },
        ] },
      { titre: "Forfait + taux : l'équation", visuel: "probleme",
        explication: "Quand il y a un montant fixe (forfait) et un montant par unité (taux), le total s'écrit : total = taux × x + forfait.",
        exemple: "Forfait 15 $ + 2 $ par Go : total = 2x + 15. Si on paie 27 $ : 2x + 15 = 27 → x = 6 Go.",
        questions: [
          () => { const f = ent(10, 30), t = ent(2, 6), x = ent(2, 10); return num(`Un forfait coûte ${f} $ par mois plus ${t} $ par Go. Le mois dernier, tu as payé ${f + t * x} $. Combien de Go as-tu utilisés ?`, x, `${t}x + ${f} = ${f + t * x} → ${t}x = ${t * x} → x = ${x} Go.`); },
          () => { const f = ent(5, 20), t = ent(2, 9); return qcm(`Location de vélo : ${f} $ + ${t} $ par heure. Quelle expression donne le coût pour h heures ?`, `${t}h + ${f}`, [`${f}h + ${t}`, `(${f} + ${t})h`, `${f + t}h`], `Taux × heures + montant fixe : ${t}h + ${f}.`); },
        ] },
    ],
    astuces: ["Repère les unités : ce qui est « par » est le taux.", "Le montant fixe ne se multiplie pas par x."],
    pieges: ["Ne divise pas le total par le taux avant d'avoir enlevé le forfait.", "Garde les mêmes unités (minutes ou heures) partout."],
  },
};
const cle = (s) => String(s || "").replace(/[’']/g, "'").trim().toLowerCase();
const INDEX = new Map(Object.entries(LECONS).map(([t, l]) => [cle(t), l]));
export const aLeconManuel = (matiere, sujet) => /math/i.test(matiere || "") && INDEX.has(cle(sujet));
// { fiche, generateurs } : la fiche (une notion = une page) et, pour chaque page, ses générateurs de questions.
export function leconManuel(matiere, sujet, visuels = {}) {
  if (!aLeconManuel(matiere, sujet)) return null;
  const l = INDEX.get(cle(sujet));
  return {
    fiche: {
      titre: l.titre, intro: l.intro,
      notions: l.pages.map((p) => ({ titre: p.titre, explication: p.explication, exemple: p.exemple, visuel_svg: visuels[p.visuel] || "", audio: [] })),
      astuces: l.astuces, pieges: l.pieges,
    },
    generateurs: l.pages.map((p) => p.questions),
  };
}
