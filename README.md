# Site Vibe Studio

Site statique : aucun programme à installer, rien à compiler. Il suffit de déposer ces fichiers.

## Mettre les fichiers sur GitHub

1. Sur github.com, crée un nouveau dépôt, par exemple `vibe-studio-site`.
2. Clique sur « uploading an existing file ».
3. Glisse tout le **contenu** de ce dossier (pas le dossier lui-même). `index.html` doit se trouver à la racine du dépôt.
4. Clique sur « Commit changes ».

## Mettre le site en ligne avec Cloudflare Pages

1. Crée un compte sur Cloudflare, puis va dans « Workers & Pages » et crée un projet Pages.
2. Connecte ton compte GitHub et choisis le dépôt.
3. Laisse la commande de build vide et mets `/` comme dossier de sortie.
4. Déploie. Le site se met ensuite à jour à chaque modification sur GitHub.

## Où modifier quoi

Tout est dans `index.html` :

- **Prix et noms des offres** : cherche `const F=`
- **Contenu de chaque offre** : cherche `const IN=`
- **Phrase sous le prix** : cherche `WY=` (les économies y sont écrites à la main)
- **Tableau comparatif** : cherche `const TT=`
- **Lien Discord** : cherche `discord.gg/m73Wggr4dt` et remplace-le partout
- **Panel** : mets son adresse dans `config.js`. Le bouton « Se connecter au panel » apparaît dans l'espace client.
- **Gratuit et Docs** : cherche `v-gratuit` et `v-docs` pour remplir ces deux pages
- **Images de la base** : remplace les fichiers `images/base-….webp`
- **Vidéo** : remplace `video/panel.mp4`, en gardant le même nom

## À faire avant l'ouverture

- Ajouter les mentions légales, les CGV et la politique de confidentialité.
- Pour l'aperçu du lien sur Discord : dans `index.html`, remplace `images/partage.jpg` par l'adresse complète, par exemple `https://ton-site.fr/images/partage.jpg`.

## Recevoir les tickets dans Discord

Le formulaire de la page Support envoie les tickets au fichier `functions/api/ticket.js`. Il fonctionne sur Cloudflare Pages, pas sur GitHub Pages.

1. Sur Discord, crée un salon privé réservé à l'équipe, par exemple « tickets-site ».
2. Dans les paramètres du salon : Intégrations, Webhooks, Nouveau webhook, puis « Copier l'URL ».
3. Sur Cloudflare, ouvre ton projet Pages, puis Settings, Variables and Secrets. Ajoute un secret nommé `DISCORD_WEBHOOK` et colle l'URL.
4. Relance un déploiement, puis envoie un ticket d'essai depuis le site.

Ne mets jamais l'URL du webhook dans GitHub : toute personne qui la possède peut écrire dans ton salon. Tant que ce réglage n'est pas fait, le site propose au client de copier son ticket et de le coller sur Discord.

## Connexion Discord sur GitHub Pages (le plus simple)

1. Sur discord.com/developers, crée une application.
2. Dans OAuth2, ajoute dans « Redirects » l'adresse exacte de ton site, avec le `/` à la fin. Par exemple `https://ton-pseudo.github.io/ton-depot/`.
3. Copie le Client ID et colle-le dans le fichier `config.js`. Il est public, il n'y a aucun risque. Ne mets jamais le Client Secret.

Le client se connecte et voit son pseudo. Les factures et les fichiers privés ne peuvent pas être protégés sur GitHub Pages : il les demande par ticket. Pour les donner automatiquement, il faut la version complète ci-dessous.

## Activer la connexion complète, sur Cloudflare Pages

Tant que ces réglages manquent, la page dit au client que la connexion n'est pas encore ouverte.

1. **Secret de session** : dans Cloudflare (Settings, Variables and Secrets), ajoute un secret `SESSION_SECRET` avec au moins 32 caractères au hasard. Un générateur de mots de passe suffit. Si tu le changes, tout le monde est déconnecté.
2. **Discord** : sur discord.com/developers, crée une application. Dans OAuth2, ajoute l'adresse de retour `https://ton-site.fr/api/connexion/retour` avec ton vrai domaine. Puis ajoute dans Cloudflare `DISCORD_CLIENT_ID` et le secret `DISCORD_CLIENT_SECRET`.
3. **E-mail** (facultatif) : crée un compte sur resend.com, vérifie ton domaine, puis ajoute le secret `RESEND_API_KEY` et la variable `EMAIL_FROM`, par exemple `Vibe Studio <connexion@ton-site.fr>`.
4. Dans Cloudflare, limite le nombre de demandes sur `/api/connexion/email` et `/api/ticket` (règle de « rate limiting »), pour éviter les abus.
5. Relance un déploiement et teste.

Le site doit être sur Cloudflare Pages : sur GitHub Pages, la connexion ne peut pas marcher. Ton panel doit garder sa propre protection. Ne mets aucun de ces secrets dans GitHub.

## Remplir l'espace client (offres, factures, mises à jour, fichiers)

1. Dans Cloudflare, crée un espace **KV** (Storage & Databases), puis relie-le au projet Pages : Settings, Bindings, KV namespace, nom de variable `CLIENTS`.
2. Crée un espace **R2** (stockage de fichiers) et relie-le de la même façon avec le nom `FICHIERS`. Dépose dedans tes archives et tes factures PDF. Ne les mets jamais sur GitHub, tout le monde pourrait les prendre.
3. Relance un déploiement.

**Ajouter un client** : dans KV, ajoute une entrée. La clé est l'identifiant affiché dans son espace client, par exemple `discord:123456789012345678`. La valeur :

```json
{
  "offre": "1 an",
  "fin": "2027-12-23",
  "factures": [
    { "numero": "2026-001", "date": "2026-12-23", "montant": "119 €", "statut": "Payée", "fichier": "factures/2026-001.pdf" }
  ]
}
```

Enlève la ligne `fin` pour un accès à vie. Après la date de fin, le client garde ses factures mais ne peut plus télécharger.

**Mises à jour** : clé `mises-a-jour`, la plus récente en premier. Chaque point commence par `nouveau`, `ameliore` ou `corrige`.

```json
[ { "version": "1.1", "date": "2026-12-23", "titre": "Nouvelle banque", "points": [["nouveau", "Virements entre joueurs"], ["corrige", "Bug du garage"]] } ]
```

**Téléchargements** : clé `telechargements`. `fichier` est le chemin exact dans R2.

```json
[ { "id": "base", "nom": "Base Vibe Studio", "version": "1.1", "date": "2026-12-23", "taille": "850 Mo", "fichier": "base/vibe-base-1.1.zip" } ]
```

Tous les clients dont l'offre est en cours voient ces fichiers. Ne mets donc pas ici le code source réservé à l'offre Unlock.
