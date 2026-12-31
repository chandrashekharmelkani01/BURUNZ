# BURUNZ editable website

This folder is the editable Next.js source project. The GitHub Pages copy is static and cannot run authentication or database operations. For customer accounts, support tickets, order history, and the admin dashboard, run and deploy this Next.js project.

## Local setup

1. Install Node.js 20.9 or newer.
2. Create a Supabase project at https://supabase.com/dashboard.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. Copy `.env.example` to `.env.local` and fill in the Project URL and publishable key from Supabase **Project Settings → API Keys**.
5. In Supabase **Authentication → URL Configuration**, allow:
   - `http://localhost:3000`
   - `http://localhost:3000/auth/callback`
6. Start the website:

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Edit the files under `src/app` to change the pages and `src/app/globals.css` for the shared styles.

## Accounts and admin

- Customers use `/login` to sign up or sign in, then `/account` to see their order history and support requests.
- Customers open a support request from the account page. Admin replies and status updates appear in the customer account.
- Admins use the same sign-in at `/login`, then open `/admin`.
- To make your own account an admin, first sign up with that email. In Supabase SQL Editor, run the final commented statement in `supabase/schema.sql` with your email substituted. Admin role changes are intentionally unavailable from the public website.
- The admin page can add an order record manually and update its status. The current shopping bag is not connected to checkout, payments, or automatic order creation.

## Put it online

The existing GitHub Pages address serves static HTML, so it cannot host login sessions, server code, or database-backed pages. Deploy this Next.js folder to Vercel or another Node.js host. Add the same two Supabase environment variables in the hosting project, then update Supabase **Authentication → URL Configuration** with the deployed site URL and `/auth/callback`. After deployment, point your public domain to that host instead of GitHub Pages.

Do not put a Supabase secret/service-role key in a browser file or commit it to GitHub. This project uses only the public publishable key with database row-level security.

## What is connected

Email/password signup and sign-in, email-confirmation callback, customer account, order history, support ticket creation and replies, and an admin portal with manual order records.

## Still needed before taking real orders

Connect a real checkout/payment provider on the server, verify its payment webhooks, and add the shipping address, inventory, refund, privacy, shipping, and returns flows that match your business. No payment information is collected by this project.
