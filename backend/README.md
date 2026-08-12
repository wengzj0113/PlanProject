# Construction Gantt API

## Local development

1. Copy `.env.example` to `.env`.
2. Start MySQL with `docker compose up -d mysql`.
3. Run `npm install`, `npx prisma generate`, and `npx prisma migrate dev --name init`.
4. Start the API with `npm run start:dev`.

The API listens on `http://127.0.0.1:3000` and exposes routes under `/api`.

Default seed account: `admin / admin123` after running `npm run prisma:seed`.
