# Planning de révisions

Webapp personnelle de planning de révisions (1er décembre 2026 – 22 janvier 2027) : un seul fichier HTML autonome, sans dépendance ni backend.

- Ouvre `index.html` dans Safari ; sur iPhone/iPad, Partager > Sur l'écran d'accueil.
- Vues : Aujourd'hui (Maintenant / Ensuite, timeline), Semaine, Examens (comptes à rebours).
- Les blocs cochés sont stockés dans `localStorage` du navigateur.
- Réveil, mélatonine, coucher et créneau loisirs sont calculés depuis `REGLES` (réveil 7h, 1 h avant de partir, 15 min de trajet).
- Pour modifier le planning, édite le tableau `PLANNING` (et `EXAMENS`, `REGLES`) en haut du script.
