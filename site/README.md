# Site de vente Cabinet 3D

TypeScript, React, Vite et Three.js. Le site reprend `../generateur.html` et les modèles de `../src/mvp/`.

```bash
npm install
npm run dev      # développement
npm test         # règles de prix, pannes, message et code de commande
npm run build    # site prêt dans dist/
npm run generateur -- images   # après un changement dans ../src/mvp (10 derniers métiers)
```

## Avant la mise en ligne

1. Remplir `src/config.ts` : numéro WhatsApp ou e-mail qui reçoit les commandes.
2. Prix dans `src/offre.ts` : indicatifs, les mêmes pour les 15 spécialités. À confirmer avec les premiers médecins.
3. Cloudflare Pages : dossier racine `site`, commande `npm run build`, sortie `dist`.

## Une commande, du clic à la livraison

1. Le médecin adapte son système sur le site, choisit local ou cloud, puis envoie sa commande. Le site ne donne aucun fichier.
2. Vous envoyez le devis, il paie (virement, espèces ou lien de paiement).
3. Vous ouvrez `../generateur.html` sur votre PC, « Ouvrir une commande », vous collez le message : son système est recréé, vous le téléchargez.

Le fichier recréé est encore une démonstration : il garde ses données dans le navigateur, sans chiffrement. Ne pas y mettre de vrais patients.

Publier seulement `dist/` : les documents internes du dépôt (BMC, cahier des charges, suivi) n'y sont pas copiés.
