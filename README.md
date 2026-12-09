# D'LUXE

Airport VIP booking platform.

## Stack

- **client/** — Next.js 15 (public site + admin)
- **features/** — Express API, MongoDB, Better Auth

## Setup

1. Copy env examples and fill values:

```bash
cp features/.env.example features/.env
cp client/.env.example client/.env.local
```

2. Install and seed:

```bash
cd features && npm install && npm run seed
cd ../client && npm install
```

3. Run:

```bash
cd features && npm run dev   # :5000
cd client && npm run dev     # :3000
```

Admin seed credentials come from `SEED_ADMIN_*` in `features/.env`.

Do not commit `.env` / `.env.local`.
