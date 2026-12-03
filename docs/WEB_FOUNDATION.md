# Fondation web : recette avant fusion

La migration est préparée mais pas appliquée. Ne connecte pas la production à cette branche.

1. Confirmer l’identité du projet Supabase de **développement**. Lire l’historique des migrations et comparer le schéma avant toute écriture. Si l’ancienne migration de novembre existe déjà, arrêter : il faudra un diff et une migration incrémentale, pas recréer les tables.
2. Examiner le SQL, faire un dry-run, puis obtenir un accord portant sur cette migration et cette cible avant toute application. Aucun seed et aucun écrasement.
3. Copier les noms de variables de `.env.example` dans une configuration locale ignorée par Git. Utiliser uniquement l’URL et la clé **publiable** du projet ; ne jamais ajouter de clé service-role, mot de passe de base ou jeton d’administration à l’application.
4. Configurer l’URL de site de développement dans Supabase Auth et le modèle de confirmation pour ce flux SSR : lien `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Ne pas reprendre des URLs arbitraires depuis la requête. L’ouverture du lien affiche une page intermédiaire : seul le bouton déclenche la confirmation, pour éviter de consommer le lien lors d’un aperçu automatique.
5. Avec deux comptes de test distincts, vérifier la confirmation d’adresse, la connexion, les journaux vides au départ, la création d’un morceau et d’une séance, la modification et la suppression, la persistance après reconnexion et l’isolation par compte. Vérifier également l’accès anonyme et les retours d’erreur. Employer uniquement des données de test.
6. Valider hors environnement : la migration et les contraintes ont des tests dans PostgreSQL embarqué (PGlite), avec identités de test et politiques RLS. Cela ne remplace ni Supabase Auth, ni PostgREST, ni la recette de l’environnement hébergé.

Références : [Auth côté serveur](https://supabase.com/docs/guides/auth/server-side/nextjs), [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).
