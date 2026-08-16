# DZ XI *(working name — rename pending, see open items)*

Compose ton onze de départ avec les joueurs de la **Ligue 1 Mobilis 2025/26**
et partage-le sur Facebook, X, TikTok et Instagram.

Le produit n'est pas le builder — c'est **l'image partagée** : chaque lien
`/xi/[slug]` rend une carte Open Graph 1200×630 générée côté serveur.

## Stack

Next.js (App Router) + TypeScript · Tailwind CSS · Supabase (Postgres) ·
@dnd-kit/core · `next/og` (share images) · Vercel.

Pas d'auth en v1 — lineups anonymes, adressées par slug non devinable (nanoid 10).

## Getting started

```bash
npm install
npm run dev
```

**Sans Supabase**, l'app tourne en mode local : joueurs lus depuis
`data/*.csv`, lineups stockées en mémoire (dev uniquement — perdues au
redémarrage). Toute la boucle est testable : builder → POST → `/xi/[slug]` →
`/api/og/[slug]`.

**Avec Supabase** :

1. Créer un projet Supabase, exécuter `supabase/schema.sql` dans le SQL editor.
2. `cp .env.example .env.local` et remplir les clés.
3. `npm run seed` — idempotent, à relancer après chaque mercato.

## Routes

| Route | Rôle |
|---|---|
| `/` | Builder : pitch, formations (4-3-3, 4-4-2, 4-2-3-1, 3-5-2), drawer joueurs, tap-to-place |
| `/xi/[slug]` | Lineup en lecture seule + partage + CTA « Compose ton propre XI » |
| `/api/og/[slug]` | Image OG 1200×630, `Cache-Control: public, immutable` |
| `/api/lineups` | `POST` → valide (11 joueurs, exactement 1 GK), retourne le slug |

Les slots d'une lineup sont des **snapshots figés** (nom, numéro, couleurs) —
aucune clé étrangère. Un XI partagé en octobre rend à l'identique en mars,
mercato ou pas. Ne pas « optimiser » ça en jointure.

## Données

- `data/clubs.csv` — les 16 clubs 2025/26 (14 maintenus + ES Ben Aknoun et
  MB Rouissat promus).
- `data/squads.csv` — colonnes `club_slug,surname_fr,name_fr,name_ar,number,position,active`.
  Soft-delete : passer `active` à `false`, jamais supprimer la ligne.

> ⚠️ **`squads.csv` est un jeu de départ, pas une source de vérité.**
> Une cinquantaine de joueurs connus y figurent pour développer et tester ;
> les affectations club/numéro n'ont **pas** été vérifiées contre lfp.dz, et
> cinq clubs (O Akbou, MC El Bayadh, ES Mostaganem, ES Ben Aknoun,
> MB Rouissat) sont vides. À compléter à la main depuis Wikipedia + lfp.dz
> (brief §5) avant tout lancement.
>
> Les couleurs des clubs dans `clubs.csv` sont également des valeurs de
> travail à confirmer maillot par maillot (open item du brief).

## Avant de shipper — la checklist qui compte

La carte de partage **est** la feature. Vérifier `/xi/[slug]` dans :

- [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
- [X Card Validator](https://cards-dev.twitter.com/validator)

Si la carte ne rend pas, rien d'autre ne compte.

## Déploiement (Vercel)

Ce projet vit dans `dz-xi/` du repo — régler **Root Directory** sur `dz-xi`
dans les settings Vercel. Renseigner `NEXT_PUBLIC_SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY` et `NEXT_PUBLIC_SITE_URL` (domaine de prod).

## État vs. brief

- **Phase 1 — Data** : schéma, CSV, `scripts/seed.ts` ✅ (rosters à compléter, voir plus haut)
- **Phase 2 — Builder** : pitch, 4 formations, drawer (filtres club/poste, recherche latin + arabe), tap-to-place + drag desktop ✅
- **Phase 3 — Persistence + share** : `POST /api/lineups`, `/xi/[slug]` avec `generateMetadata`, route OG ✅ — **validation Facebook/X debugger à faire une fois déployé**
- **Phase 4 — Polish** : changement de formation sans perdre les joueurs (mapping par rôle) ✅, view counts ✅, manifest PWA + offline shell minimal ✅

### Ouverts (décisions Salah, brief §12)

- [ ] Nom + wordmark définitifs (placeholder actuel : « DZ XI »)
- [ ] Couleurs exactes des 16 maillots (`data/clubs.csv`)
- [ ] Rosters complets (~400 lignes dans `data/squads.csv`)
- [ ] Écussons sur l'image de partage ? (défaut sûr actuel : blocs couleur, pas d'écussons)
- [ ] Police arabe (IBM Plex Sans Arabic / Noto Sans Arabic en subset .ttf) dans la route OG
  le jour où la carte rend de l'arabe — la v1 ne rend que du latin
