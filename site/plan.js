// Carte du site. Une mission devient jouable quand site/missions/<id>.js existe et est listé dans index.html.
const PLAN={
 "mondes": [
  "Outils de probabilité",
  "Le brownien",
  "Intégrale stochastique et EDS",
  "Deux théorèmes clés",
  "Le marché",
  "Black-Scholes",
  "La route discrète"
 ],
 "missions": [
  {
   "id": "gaussiens",
   "m": 0,
   "t": "Décorrélés, donc indépendants ?",
   "q": "Quand une covariance nulle suffit-elle à prouver l'indépendance ?",
   "dep": []
  },
  {
   "id": "convergences",
   "m": 0,
   "t": "Converger, mais en quel sens ?",
   "q": "Une suite de variables se rapproche d'une limite. Pour qui, et à quel point ?",
   "dep": [
    "gaussiens"
   ]
  },
  {
   "id": "esperance-cond",
   "m": 0,
   "t": "La meilleure prévision",
   "q": "Que prévoir pour un prix futur avec l'information d'aujourd'hui ?",
   "dep": [
    "gaussiens"
   ]
  },
  {
   "id": "information",
   "m": 0,
   "t": "Que sait-on à la date t ?",
   "q": "Comment empêcher mathématiquement un trader de lire l'avenir ?",
   "dep": [
    "esperance-cond",
    "convergences"
   ]
  },
  {
   "id": "martingales",
   "m": 0,
   "t": "Un prix sans tendance",
   "q": "Qu'est-ce qu'un marché où aucune prévision ne fait gagner en moyenne ?",
   "dep": [
    "information"
   ]
  },
  {
   "id": "densite",
   "m": 0,
   "t": "Changer les poids",
   "q": "Peut-on changer la loi d'une variable sans toucher à ses valeurs ?",
   "dep": [
    "gaussiens"
   ]
  },
  {
   "id": "brownien",
   "m": 1,
   "t": "Le hasard continu",
   "q": "Quel processus continu a des chocs indépendants et stationnaires ?",
   "dep": [
    "gaussiens",
    "information"
   ]
  },
  {
   "id": "fabriquer-brownien",
   "m": 1,
   "t": "Fabriquer un brownien",
   "q": "Comment prouver qu'il existe, et le simuler sur ordinateur ?",
   "dep": [
    "brownien"
   ]
  },
  {
   "id": "reconnaitre",
   "m": 1,
   "t": "Reconnaître un brownien",
   "q": "Comment prouver qu'un processus est un brownien avec des martingales seulement ?",
   "dep": [
    "brownien",
    "martingales"
   ]
  },
  {
   "id": "transformations",
   "m": 1,
   "t": "Le même hasard, déguisé",
   "q": "Quelles transformations d'un brownien donnent encore un brownien ?",
   "dep": [
    "brownien"
   ]
  },
  {
   "id": "trajectoires",
   "m": 1,
   "t": "Une courbe sans pente",
   "q": "Pourquoi l'intégrale classique échoue-t-elle contre un brownien ?",
   "dep": [
    "brownien",
    "convergences"
   ]
  },
  {
   "id": "markov",
   "m": 1,
   "t": "Oublier le passé",
   "q": "Faut-il l'historique complet d'un prix pour prévoir la suite ?",
   "dep": [
    "brownien",
    "esperance-cond"
   ]
  },
  {
   "id": "gbm",
   "m": 1,
   "t": "Un prix toujours positif",
   "q": "Quel processus a des rendements aléatoires et reste positif ?",
   "dep": [
    "reconnaitre"
   ]
  },
  {
   "id": "wiener",
   "m": 1,
   "t": "Une stratégie fixée d'avance",
   "q": "Quelle est la loi du gain quand la quantité détenue est déterministe ?",
   "dep": [
    "brownien",
    "trajectoires"
   ]
  },
  {
   "id": "retour-moyenne",
   "m": 1,
   "t": "Le retour à la moyenne",
   "q": "Comment modéliser un taux qui revient toujours vers un niveau ?",
   "dep": [
    "wiener"
   ]
  },
  {
   "id": "isometrie",
   "m": 2,
   "t": "Le risque d'un portefeuille",
   "q": "Comment mesurer le risque d'un gain sans simuler toutes les trajectoires ?",
   "dep": [
    "wiener",
    "martingales"
   ]
  },
  {
   "id": "prolonger",
   "m": 2,
   "t": "Réajuster en continu",
   "q": "Comment définir le gain d'une stratégie réajustée à chaque instant ?",
   "dep": [
    "isometrie",
    "information"
   ]
  },
  {
   "id": "tendance-bruit",
   "m": 2,
   "t": "Séparer la tendance du bruit",
   "q": "Peut-on lire sans ambiguïté la tendance et la volatilité d'un prix ?",
   "dep": [
    "prolonger",
    "martingales"
   ]
  },
  {
   "id": "ito",
   "m": 2,
   "t": "Le terme en trop",
   "q": "Pourquoi $d(B_t^2)$ n'est-il pas $2B_t\\,dB_t$ ?",
   "dep": [
    "prolonger",
    "trajectoires"
   ]
  },
  {
   "id": "local",
   "m": 2,
   "t": "Un risque infini",
   "q": "Que perd-on quand la variance d'un gain est infinie ?",
   "dep": [
    "prolonger"
   ]
  },
  {
   "id": "ito-general",
   "m": 2,
   "t": "Composer et multiplier",
   "q": "Quelle est la dynamique d'une fonction de prix, ou d'un produit de deux prix ?",
   "dep": [
    "ito",
    "tendance-bruit",
    "local"
   ]
  },
  {
   "id": "eds-bs",
   "m": 2,
   "t": "Une seule solution ?",
   "q": "Comment être sûr que l'équation du prix n'a pas deux solutions ?",
   "dep": [
    "ito-general",
    "gbm"
   ]
  },
  {
   "id": "point-fixe",
   "m": 2,
   "t": "Exister sans formule",
   "q": "Comment prouver qu'une solution existe quand on ne sait pas l'écrire ?",
   "dep": [
    "eds-bs"
   ]
  },
  {
   "id": "diffusion-markov",
   "m": 2,
   "t": "Seul le prix actuel compte",
   "q": "Pourquoi le prix d'une option est-il une fonction de $t$ et de $S_t$ ?",
   "dep": [
    "point-fixe",
    "markov"
   ]
  },
  {
   "id": "girsanov",
   "m": 3,
   "t": "Effacer une tendance",
   "q": "Peut-on rendre un prix sans tendance sans toucher à ses trajectoires ?",
   "dep": [
    "ito-general",
    "reconnaitre",
    "densite"
   ]
  },
  {
   "id": "novikov",
   "m": 3,
   "t": "Quand la masse se perd",
   "q": "Que faut-il vérifier avant d'appliquer Girsanov ?",
   "dep": [
    "girsanov",
    "local"
   ]
  },
  {
   "id": "representation",
   "m": 3,
   "t": "Tout payoff se couvre-t-il ?",
   "q": "Toute variable qui ne dépend que du prix est-elle le gain d'une stratégie ?",
   "dep": [
    "isometrie",
    "ito-general",
    "martingales"
   ]
  },
  {
   "id": "autofinancement",
   "m": 4,
   "t": "Ni apport, ni retrait",
   "q": "Que vaut un portefeuille que l'on réajuste sans ajouter d'argent ?",
   "dep": [
    "ito-general"
   ]
  },
  {
   "id": "arbitrage",
   "m": 4,
   "t": "Gagner à coup sûr",
   "q": "Comment prouver que c'est impossible, pour toutes les stratégies à la fois ?",
   "dep": [
    "autofinancement",
    "densite",
    "martingales"
   ]
  },
  {
   "id": "risque-neutre",
   "m": 5,
   "t": "Le rendement qui disparaît",
   "q": "Pourquoi le rendement moyen de l'action n'entre-t-il pas dans le prix de l'option ?",
   "dep": [
    "girsanov",
    "arbitrage",
    "eds-bs"
   ]
  },
  {
   "id": "completude",
   "m": 5,
   "t": "Livrer quoi qu'il arrive",
   "q": "Comment investir la prime pour livrer le contrat dans tous les scénarios ?",
   "dep": [
    "representation",
    "risque-neutre"
   ]
  },
  {
   "id": "edp",
   "m": 5,
   "t": "Le prix comme solution d'une équation",
   "q": "Comment passer d'une espérance à une équation aux dérivées partielles, et lire la couverture ?",
   "dep": [
    "completude",
    "diffusion-markov"
   ]
  },
  {
   "id": "formule-bs",
   "m": 5,
   "t": "Le prix d'un call",
   "q": "Que vaut le droit d'acheter à $K$ dans un an ?",
   "dep": [
    "edp"
   ]
  },
  {
   "id": "grecques",
   "m": 5,
   "t": "Piloter le risque",
   "q": "De combien bouge le prix quand le marché bouge ?",
   "dep": [
    "formule-bs"
   ]
  },
  {
   "id": "calculer",
   "m": 5,
   "t": "Calculer en vrai",
   "q": "Comment obtenir un prix quand il n'y a pas de formule ?",
   "dep": [
    "grecques"
   ]
  },
  {
   "id": "volatilite",
   "m": 5,
   "t": "Quelle volatilité ?",
   "q": "Le modèle demande un seul $\\sigma$. Où le trouver, et que révèle le marché ?",
   "dep": [
    "formule-bs"
   ]
  },
  {
   "id": "arbre",
   "m": 6,
   "t": "Deux scénarios suffisent",
   "q": "Peut-on retrouver tout Black-Scholes avec un arbre à deux branches ?",
   "dep": [
    "esperance-cond"
   ]
  },
  {
   "id": "arbre-limite",
   "m": 6,
   "t": "De l'arbre à la formule",
   "q": "Que devient le prix quand le nombre de périodes tend vers l'infini ?",
   "dep": [
    "arbre",
    "formule-bs",
    "convergences"
   ]
  }
 ],
 // Tri « Pour apprendre » : une mission n'utilise jamais une notion établie après elle. Chaque mission y est une fois, et une seule.
 "parcours": [
  ["Les outils de probabilité", ["gaussiens", "convergences", "esperance-cond", "information", "martingales", "densite"]],
  ["Le brownien", ["brownien", "fabriquer-brownien", "reconnaitre", "transformations", "trajectoires", "markov", "gbm"]],
  ["Intégrer contre un brownien", ["wiener", "retour-moyenne", "isometrie", "prolonger", "tendance-bruit", "local", "ito", "ito-general"]],
  ["Un marché sans arbitrage", ["autofinancement", "arbitrage"]],
  ["L'équation d'un prix", ["eds-bs", "point-fixe", "diffusion-markov"]],
  ["Changer de probabilité, reproduire un payoff", ["girsanov", "novikov", "representation"]],
  ["Black-Scholes", ["risque-neutre", "completude", "edp", "formule-bs", "grecques", "calculer", "volatilite"]],
  ["La route discrète", ["arbre", "arbre-limite"]]
 ]
};
