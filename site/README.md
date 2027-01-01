# Site de vente Cabinet 3D

TypeScript, React, Vite et Three.js. Le site reprend `../generateur.html` et les modèles de `../src/mvp/`.

```bash
npm install
npm run dev      # développement
npm test         # règles de prix, pannes, message de réservation
npm run build    # site prêt dans dist/
npm run generateur -- images   # après un changement dans ../src/mvp (10 derniers métiers)
```

## Avant la mise en ligne

1. Remplir `src/config.ts` : numéro WhatsApp ou e-mail qui reçoit les réservations.
2. Valider les prix dans `src/offre.ts` (repris du cahier des charges, non validés ; web sur devis).
3. Cloudflare Pages : dossier racine `site`, commande `npm run build`, sortie `dist`.

Publier seulement `dist/` : les documents internes du dépôt (BMC, cahier des charges, suivi) n'y sont pas copiés.
