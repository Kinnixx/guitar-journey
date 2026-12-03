# Guitar Journey : feuille de route de reprise

Ce document croise le cahier des charges du 8 septembre et le chantier web de novembre. Le besoin fonctionnel de septembre reste utile ; le cap le plus récent est un site web avec des comptes privés et Supabase. Tauri/SQLite n’est plus un préalable à la V1. Pas de fonctions sociales en V1. Les suggestions ci-dessous ne valent pas validation d’une règle produit.

## 1. Fondation et premier parcours privé

- Conserver le dépôt, l’identité visuelle et le parcours existant. Séparer journal personnel et démo. Les comptes neufs démarrent vides.
- Next.js/React/TypeScript, couche serveur, Supabase Auth, PostgreSQL, validation, accès par compte, migrations et CI. Inscription, confirmation, connexion, déconnexion, création de morceau et de séance, édition/suppression de séance et relecture après reconnexion.
- À vérifier sur Supabase de développement : historique de migration, lien de confirmation, lecture/écriture et séparation réelle de deux comptes. Reste à compléter : récupération du compte, profil, navigation vers les vues sur des routes distinctes et extraction progressive des composants/domaine. Ne rien fusionner avec une intégration non vérifiée.

## 2. Journal et morceaux au quotidien

- Modifier et archiver les morceaux, gérer les statuts, rechercher et filtrer. Suppressions explicites : présenter leurs conséquences sur les séances. Historique daté et trié, filtres, notes, détail d’un morceau et courbes de tempo, maîtrise et temps de pratique.
- Validation cohérente, états vides et erreurs lisibles. Autoriser les séances rétroactives et plusieurs séances le même jour. Refuser les dates futures. Pour l’état d’un morceau, prendre la dernière séance par date, puis par identifiant à égalité ; distinguer BPM initial et BPM observé.

## 3. Statistiques et dates

- Semaine du lundi au dimanche, date calendaire locale, rafraîchissement au changement de jour. Totaux, jours uniques, série en cours (dernière pratique aujourd’hui ou hier) et record calculés depuis les séances admissibles. Une séance admissible dure au moins une minute, n’est pas future et référence un morceau existant.
- Carte d’activité sur 35 jours, comparaison hebdomadaire, maîtrise et motivation sur des périmètres cohérents, graphiques et états « données insuffisantes ». Ne jamais afficher de tendance inventée.
- À arbitrer : pondération et comparaison de la maîtrise, période et seuil de motivation, seuils de la carte, définition du morceau le plus travaillé, focus conseillé et prochain palier BPM. En attendant : libellés neutres et aucune recommandation calculée fictive.

## 4. Données et expérience

- Profil, nom d’affichage, préférences et objectif hebdomadaire configurable/désactivable, avec messages selon l’avancement. Définir les valeurs par défaut et le sens de « presque atteint ».
- Export et import validés, format versionné, sauvegarde et restauration sans écrasement silencieux. Ne pas importer automatiquement le journal local. Traiter les données invalides ou orphelines.
- Démo isolée, accueil et prise en main, mobile, accessibilité clavier, adaptation anglaise et décisions de formatage (dont l’année des dates). Option desktop à reconsidérer après la V1 web.

## 5. Recette et lancement

- Tests métier, composants et navigateur ; accès anonymes et isolation ; contrôle de la config et des secrets ; erreurs, performance et accessibilité ; préproduction avant production.
- Démo reproductible, README, notes de version, release stable et étude de cas portfolio FR/EN. Hébergement de production et mise en ligne à valider séparément.

### Détails à ne pas perdre de la liste d’origine

- Routes directes prévues : `/`, `/morceaux`, `/sessions`, `/progression` ; navigation précédent/suivant et rafraîchissement sans perte de données.
- Édition préremplie, conservation des identifiants ; le morceau d’une séance existante reste verrouillé. Après changement de date, reclasser la séance. Utiliser une confirmation intégrée au design plutôt que la confirmation native.
- Garder le contraste et le focus visible, les libellés accessibles des icônes, et gérer Échap, le focus dans les modales et sa restitution à leur fermeture.
- Évaluer selon leur utilité : nombre de morceaux, dernière pratique globale, calcul du morceau le plus pratiqué. Expliquer les seuils de la carte d’activité et afficher date et minutes. Ne pas mélanger le périmètre des graphiques et des résumés.
- Documenter les jours sans séance, le zéro réel, les données insuffisantes et le comportement si la cible de BPM est déjà atteinte. Préparer captures et, si utile, une courte vidéo de démonstration.
