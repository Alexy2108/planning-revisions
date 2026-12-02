# Planning de révisions

Webapp personnelle de planning de révisions (1er décembre 2026 – 22 janvier 2027) : un seul fichier HTML autonome, sans dépendance ni backend.

- Ouvre `index.html` dans Safari ; sur iPhone/iPad, Partager > Sur l'écran d'accueil.
- Vues : Aujourd'hui (Maintenant / Ensuite, timeline), Semaine, Examens (comptes à rebours).
- Les blocs cochés sont stockés dans `localStorage` du navigateur, par appareil. Une coche est liée à la date, au créneau et au type du bloc : renommer un bloc garde sa coche. Onglet Examens, tout en bas : copier / coller la progression d'un appareil à l'autre.
- Carte « À rattraper » : blocs de travail passés et pas cochés (ignorés une fois l'examen concerné passé).
- Reporter un bloc : dans sa fiche, « Prochain créneau libre » (même durée, avant l'examen de la matière, hors repas et jours d'examen) ou un jour et une heure au choix ; « Remettre à sa place » annule. Les reports sont synchronisés comme les coches.
- Bilan du soir : 1 h avant la mélatonine, ce qui est fait, ce qui reste (avec « Reporter » / « Tout reporter ») et le début de demain.
- Mode focus : minuteur plein écran sombre pendant un bloc de travail, écran gardé allumé ; son à chaque changement de phase (bouton « Son »).
- Taille du texte : suit le réglage iOS (Réglages > Luminosité et affichage > Taille du texte).
- Version GitHub Pages : `manifest.webmanifest`, `sw.js` et les icônes permettent l'icône d'écran d'accueil et l'ouverture hors ligne. L'app s'ouvre tout de suite depuis la copie gardée sur l'appareil, sans attendre le réseau ; la dernière version est téléchargée en arrière-plan et s'affiche à l'ouverture suivante (ou aussitôt si l'écran de chargement est encore là).
- Écran de chargement : l'icône de l'app, dessinée par le HTML seul avant le script, puis la citation ou l'app. Sur iPhone / iPad (app sur l'écran d'accueil), une image de lancement identique est générée aux dimensions de l'appareil.
- Retours au toucher : coche qui rebondit avec une petite gerbe de confettis, son bref et vibration ; confettis et accord quand la journée est bouclée ; compteurs et anneaux animés ; anneau d'avancement autour de chaque jour de la bande ; entrée des cartes en cascade. Réglages dans l'onglet Examens (Sons, Vibrations, Confettis). Tout respecte « Réduire les animations » ; les sons suivent le bouton silencieux. Vibrations sur iPhone : iOS 18 ou plus.
- Citation de motivation en plein écran à chaque ouverture (et au retour dans l'app après 15 min), façon « study motivation » : 100 phrases en anglais, 9 styles (papier surligné, blanc, noir lumineux, majuscules…), jamais deux fois la même avant d'avoir tout vu. En bas : le prochain examen et le travail restant du jour. Touche pour continuer ; se coupe dans l'onglet Examens.
- Notifications push (version GitHub Pages ajoutée à l'écran d'accueil, iOS 16.4+, synchro Gist activée) : onglet Examens > Notifications. L'app écrit la clé d'envoi, les abonnements et les rappels des 7 prochains jours dans le Gist (`planning-revisions-push.json`) ; l'action `.github/workflows/notifications.yml` passe toutes les 5 min et envoie ce qui arrive à échéance. Secret du repo à créer une fois : `GIST_TOKEN` (le jeton « Gists : Read and write »).
- Pomodoro 50/10 à la seconde, « Relancer un focus » si tu commences en retard, option « Écran allumé » pendant les blocs de travail.
- Les couleurs des types de blocs sont des variables CSS (`--t-cours`, `--t-salle`…), une valeur par thème.
- Réveil, mélatonine, coucher et créneau loisirs sont calculés depuis `REGLES` (réveil 7h, 1 h avant de partir, 15 min de trajet).
- Onglet Santé : pesée du jour (une par jour, modifiable) avec moyenne sur 7 jours, rythme en kg par semaine comparé à la prise conseillée (+0,25 à +0,5 kg), cible modifiable et graphique ; menu proposé chaque jour (petit-déj, midi, collation, soir, et un en-cas si besoin pour viser 2 500 kcal et 120 g de protéines), qui change d'un jour à l'autre, avec une coche « mangé » par repas et une autre idée en un toucher ; créatine à cocher (aussi sur la page du jour, à côté de la mélatonine, elle-même cochable) avec un rappel push réglable, par défaut à l'heure de la mélatonine, dont le toucher coche la créatine ; séances de salle (même coche que dans le planning) ; vue hebdo (poids moyen, kcal et protéines moyennes, séances, créatine). Ces données passent par la même synchro que les coches (valeur par valeur, la plus récente gagne), avec export / import JSON en plus.
- Pour modifier le planning, édite le tableau `PLANNING` (et `EXAMENS`, `REGLES`) en haut du script.

## Widget motivation (écran d'accueil iPhone / iPad)

Une app web ne peut pas créer de widget iOS elle-même. Le widget passe donc par l'app gratuite **Scriptable**, qui lit les mêmes citations que l'app dans `quotes.json` (servi par GitHub Pages).

1. Installer **Scriptable** depuis l'App Store.
2. Dans Scriptable : **+**, coller tout le contenu de [`widget/motivation.js`](widget/motivation.js), renommer le script « Motivation », puis ▶︎ pour voir un aperçu.
3. Écran d'accueil : appui long > **+** > Scriptable > choisir la taille > Ajouter le widget.
4. Appui long sur le widget > **Modifier le widget** : Script = Motivation ; Paramètre (facultatif) = `noir`, `blanc`, `papier` ou `or` (vide = un style différent à chaque fois).

Le widget change de citation environ toutes les 30 min (iOS décide du moment exact) et fonctionne hors ligne avec la dernière liste reçue. Il marche aussi sur l'écran verrouillé (widget Scriptable rectangulaire). Toucher le widget ouvre le planning.

Pour modifier les citations : changer la liste `QUOTES` dans `index.html`, puis `node tools/quotes.mjs` pour régénérer `quotes.json`.
