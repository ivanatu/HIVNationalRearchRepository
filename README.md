This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## MongoDB data

The application reads and writes research records, contributors, taxonomy, and submissions in MongoDB. Configure `MONGODB_URI` in `.env.local` before starting the application.

To import the JSON seed data into MongoDB, run:

```bash
npm run migrate:data
```

To import only the taxonomy and geographic lookup JSON files, run:

```bash
npm run migrate:data -- --taxonomy-only
```

To migrate existing taxonomy records from the legacy `valueChains` field to `thematicAreas`, run:

```bash
npm run migrate:thematic-areas
```

Admins and super admins can then manage thematic areas and their descriptions under Admin → Taxonomy.

The optional `--clear` flag deletes the migrated content collections before importing. Use it only when you intend to replace existing content.

## Account registration and email verification

New users can create an account from the sign-in page. Self-registered accounts have the `REVIEWER` role and are active immediately; email verification is currently disabled, so account creation does not require SMTP configuration.

SMTP email verification can be enabled later by configuring `NEXTAUTH_URL` (or `NEXT_PUBLIC_APP_URL`) and `SMTP_HOST`, `SMTP_PORT`, and `SMTP_FROM` in `.env.local`. Set `SMTP_USER` and `SMTP_PASS` together when the mail server requires authentication, and use `SMTP_SECURE=true` when the SMTP connection requires TLS.
