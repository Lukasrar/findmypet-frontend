# fyndmypet frontend

Frontend do fyndmypet, construído com React, TypeScript, Vite e Tailwind CSS.

## Desenvolvimento

```sh
npm install
cp .env.example .env
npm run dev
```

Configure `VITE_API_BASE_URL` no `.env` para apontar ao backend. As telas ainda
em desenvolvimento usam placeholders; os tipos compartilhados e o cliente
HTTP ficam em `src/types/api.ts` e `src/lib/api.ts`. A adaptação do contrato
de pets, incluindo a consulta separada dos arquivados, fica em `src/lib/pets.ts`.
A API atual não fornece estado de pet perdido, foto, QR code ou última
localização; o dashboard não simula esses dados.

## Idiomas

A interface oferece português e inglês. O idioma inicial segue o idioma do
navegador: português quando ele estiver configurado em português e inglês nos
demais casos. Use o seletor no cabeçalho para trocar o idioma durante a sessão.
Adicione novas mensagens aos catálogos em `src/i18n.tsx` e acesse-as com
`useI18n`; mantenha atributos e rótulos de acessibilidade em inglês.

## Build

```sh
npm run build
```