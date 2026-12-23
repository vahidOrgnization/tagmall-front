This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## API configuration

Set `API_BASE_URL` to the buyer API root for local development, for example
`http://127.0.0.1:8000/api/v1/`. If unset, the existing backend URL remains in use.

## Seller panel API

Set `SELLER_API_BASE_URL` to the seller API root (for example, `http://127.0.0.1:8000/api/v1/seller` for local development). Production requires HTTPS. Login and dashboard actions are in `src/lib/server/actions/seller-auth.js`; orders, products/inventory, branches, conversations, settlements, campaigns and profile actions are in `src/lib/server/actions/seller-panel.js`.

The actions use the seller session cookies and return `{ ok: true, data }` or `{ ok: false, status?, message, code?, errors? }`. Pass Laravel field names to query and body arguments. Invoke through a Server Action when session cookies may need to be refreshed or cleared, not directly during Server Component rendering. For message attachments, pass `FormData` with `attachments[]`; the current Next.js action request limit is `10mb` total, including multipart overhead.

These new actions are not wired into the panel UI yet. The seller API does not expose product creation or detail, wallet withdrawals, a separate user/session management API, or campaign drafts.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
