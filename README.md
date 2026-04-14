# Charikty

Plateforme legal-tech pour le marche marocain, construite avec `Next.js`, `Tailwind`, `Prisma` et `PostgreSQL`.

## Fonctionnalites

- Landing page orientee conversion
- Tunnel de commande multi-etapes avec sauvegarde brouillon en base
- Authentification par session signee avec roles `ADMIN` et `CLIENT`
- Dashboard client base sur des statuts sans promesse de delai
- Panel admin pour faire avancer le dossier et deposer les livrables
- Uploads chiffres cote serveur avec `AES-256-GCM`

## Variables d'environnement

Copier `.env.example` vers `.env` puis renseigner avec votre base Neon:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
AUTH_SECRET="une-cle-secrete-longue-et-aleatoire"
UPLOAD_ENCRYPTION_KEY="64-caracteres-hexadecimaux"
```

Exemple de cle d'upload valide:

```txt
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
```

## Installation locale

```bash
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Pour Neon, collez simplement la vraie `Connection string` dans `.env`.

## Comptes de demo

- Admin: `admin@charikty.ma` / `admin1234`
- Client: `client@charikty.ma` / `client1234`

## Structure

- `app/commande` : tunnel de commande connecte a l'API
- `app/dashboard` : suivi client depuis les donnees reelles
- `app/admin` : gestion des statuts et livrables
- `app/api` : endpoints auth, commandes, fichiers et uploads
- `lib/session.ts` : auth par cookie signe
- `lib/storage.ts` : chiffrement/dechiffrement des fichiers
- `prisma/schema.prisma` : modele PostgreSQL

## Notes de production

- Les fichiers sont stockes localement dans `storage/` une fois chiffres.
- Pour passer sur `S3` ou `Cloudinary`, il suffit de remplacer `lib/storage.ts` sans casser les pages.
- Neon est compatible avec ce setup via `DATABASE_URL` en `postgresql://...?...sslmode=require`.

## GitHub

Ce repo peut etre pousse sur GitHub tel quel:

- `.env` est ignore par Git
- `node_modules` et `.next` sont ignores

Avant de pousser, verifiez simplement que vous ne committez pas de secrets manuellement.
- L'application n'affiche aucune estimation temporelle, uniquement l'etat d'avancement reel.
