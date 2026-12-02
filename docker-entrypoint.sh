#!/bin/sh
set -e

echo "Pushing Prisma 7 schema to PostgreSQL..."
npx prisma db push

echo "Seeding required accounts and starter data..."
npx tsx prisma/seed.ts

echo "Starting Next.js server..."
exec npm run start -- -H 0.0.0.0 -p 3000
