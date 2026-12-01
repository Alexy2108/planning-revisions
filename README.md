# Planning de révisions

Webapp personnelle de planning de révisions (1er décembre 2026 – 22 janvier 2027) : un seul fichier HTML autonome, sans dépendance ni backend.

- Ouvre `index.html` dans Safari ; sur iPhone/iPad, Partager > Sur l'écran d'accueil.
- Vues : Aujourd'hui (Maintenant / Ensuite, timeline), Semaine, Examens (comptes à rebours).
- Les blocs cochés sont stockés dans `localStorage` du navigateur, par appareil. Une coche est liée à la date, au créneau et au type du bloc : renommer un bloc garde sa coche. Onglet Examens, tout en bas : copier / coller la progression d'un appareil à l'autre.
- Carte « À rattraper » : blocs de travail passés et pas cochés (ignorés une fois l'examen concerné passé).
- Pomodoro 50/10 à la seconde, « Relancer un focus » si tu commences en retard, option « Écran allumé » pendant les blocs de travail.
- Les couleurs des types de blocs sont des variables CSS (`--t-cours`, `--t-salle`…), une valeur par thème.
- Réveil, mélatonine, coucher et créneau loisirs sont calculés depuis `REGLES` (réveil 7h, 1 h avant de partir, 15 min de trajet).
- Pour modifier le planning, édite le tableau `PLANNING` (et `EXAMENS`, `REGLES`) en haut du script.
