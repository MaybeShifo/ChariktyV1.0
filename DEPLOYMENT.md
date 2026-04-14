# Deployment Notes

## Etat actuel du repo

Le projet est pret a etre pousse sur GitHub en l'etat pour du partage, de la review ou un futur deploiement.

Le mode actuel est optimise pour le developpement local:

- base PostgreSQL distante compatible Neon
- auth par cookie signe
- fichiers stockes localement dans `storage/`

## Ce qui est deja safe pour GitHub

- `.env` n'est pas versionne
- `node_modules` n'est pas versionne
- `.next` n'est pas versionne

## Pour un vrai deploiement plus tard

Avant un deploiement en production, il faudra faire 2 evolutions:

1. Remplacer le stockage local `storage/` par `S3` ou `Cloudinary`
2. Ajouter de vraies variables d'environnement sur la plateforme de deploiement

## Variables a definir en production

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
AUTH_SECRET="une-cle-secrete-forte"
UPLOAD_ENCRYPTION_KEY="64-caracteres-hexadecimaux"
```

## Neon

Le projet est pret pour Neon. Il faut seulement:

1. Recuperer la vraie `Connection string` complete depuis Neon
2. La coller dans `.env` en `DATABASE_URL`
3. Lancer `npx prisma generate`
4. Lancer `npx prisma db push`
5. Lancer `npm run prisma:seed`

## Commandes utiles en local

```bash
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```
