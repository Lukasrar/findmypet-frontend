# fyndmypet frontend

Frontend do fyndmypet, construído com React, TypeScript, Vite e Tailwind CSS.

## Desenvolvimento

```sh
npm install
cp .env.example .env
npm run dev
```

Configure `VITE_API_BASE_URL` no `.env` para apontar ao backend. As telas ainda
em desenvolvimento usam placeholders; o contrato e o cliente HTTP ficam em
`src/types/api.ts` e `src/lib/api.ts`.

## Build

```sh
npm run build
```