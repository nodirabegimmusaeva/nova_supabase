# K-Drama Character Matcher

A mobile personality quiz and a live projector wall, built for Supabase Builder Day × Devin: Seoul.

Seven questions match a player to one of six K-drama characters using deterministic, normalized Euclidean distance. Players choose when to share their result. The wall shows the latest 20 matches, a QR code, and a character leaderboard.

## Run in 5 steps

1. **Install dependencies:** `npm install` (Node.js 22.13 or newer required; `.nvmrc` selects Node 22).
2. **Set environment variables:** copy `.env.example` to `.env.local`, then fill in `NEXT_PUBLIC_SUPABASE_ANON_KEY` with your project's public anon key. The project URL is already supplied. Use only the anon key; never use a service role key. Restart the dev server after changing these values.
3. **Apply the migration:** run `npx supabase login`, `npx supabase link --project-ref zbmxgknwkmpcjugoygat`, then `npx supabase db push`. Alternatively, run `supabase/migrations/0001_matches.sql` once, then `supabase/migrations/0002_matches_grants.sql` in the Supabase SQL editor. These create the single `matches` table, anonymous read/insert policies and grants, the Realtime publication entry, and three demo rows. The exact supplied SQL is an initial migration; do not run it repeatedly.
4. **Start the app:** `npm run dev`. For a production check, run `npm run build`. The static deployment files are written to `out/`.
5. **Open both views:** on the laptop, open `http://YOUR_LAPTOP_LAN_IP:3000/screen`; on a phone on the same Wi-Fi, scan its QR code or open `http://YOUR_LAPTOP_LAN_IP:3000/`. Open the wall using the LAN IP rather than `localhost` so its same-origin QR code is reachable from the phone.

## Demo checks

- Enter a nickname, answer all seven questions, and check the result's emoji, name, drama, tagline, and percentage.
- Press **Show on screen**. The button locks immediately and stays disabled after success. Failed requests show a retry message.
- Confirm the match appears on `/screen` and the leaderboard changes. A working Realtime connection normally delivers inserts immediately. If the connection fails, the wall polls every three seconds.
- Confirm the three `Demo` rows appear after applying the migration. If live inserts fail, check the Realtime publication and RLS policies from the migration.
- The quiz can run without Supabase configuration; publishing and the wall show a setup message until the environment variables and migration are ready.

## Architecture

- Next.js App Router, TypeScript, Tailwind CSS.
- Browser-only Supabase client with the public anon key and `qrcode.react`.
- No accounts, authentication flow, Storage, uploads, Edge Functions, LLM calls, or external APIs.
- Exactly one database table: `public.matches`. Anyone with the public anon key can read and insert matches, as specified for this public event wall.
- No image assets: characters use emoji and their supplied accent colors.

`lib/characters.ts` and `lib/questions.ts` preserve the supplied data. `lib/matching.ts` contains pure scoring and matching functions. `supabase/migrations/0001_matches.sql` preserves the supplied SQL.

## Hosted version

The project uses Next.js static export (`output: export`) for Sites hosting. Both the quiz and `/screen/` run in the browser and connect directly to Supabase. Public environment variables are baked into the build; rebuild and redeploy after changing them. The hosting manifest lives in `.openai/hosting.json`.
