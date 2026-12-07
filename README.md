# Undercurrent  Music Streaming & Artist Management (Frontend)

This is the Phase 1 frontend for the music streaming and independent-artist platform. It is built with **Next.js 16 (App Router), TypeScript and Tailwind CSS v4**.

Every screen in the proposal runs on mock data. Connecting the Express/PostgreSQL backend needs **no changes to pages or components**: you replace the mock branch in the service layer.

## Run it

```bash
npm install
cp .env.example .env.local   # mock mode is on by default
npm run dev                  # http://localhost:3000
```

In mock mode, the **login page lists one-click demo accounts**: Listener, Premium, Emerging artist, Major artist, Admin and Finance. Use them to preview each role's area.

## What's included

| Area | Routes |
| --- | --- |
| Public / listener | `/` home, `/emerging`, `/major`, `/collaborations`, `/artists/[id]`, `/releases/[id]`, `/search`, `/premium`, `/community`, `/library`, `/account`, `/copyright` |
| Auth | `/login`, `/register` (listener, emerging artist or major artist) |
| Artist Studio | `/studio` overview, `upload` (bi-weekly rule + rights declaration), `releases`, `collaborations`, `split-sheets` (must total 100%), `earnings`, `promotions`, `profile` (verification) |
| Admin | `/admin` overview, `users`, `artists`, `music` (approval queue + upload policy), `collaborations` (split-sheet review), `subscriptions`, `promotions`, `community`, `moderation`, `finance`, `reports`. Finance staff see only Overview, Finance and Reports. |

These run on every page:

- **Audio player bar**: queue, shuffle, repeat, seek, volume and like.
- **Premium lock**: major-artist and collaboration tracks prompt free users to upgrade.
- **Paid promo banner**: rotates across the top of the site and tracks impressions and clicks.
- **Notifications** and **toasts**.

## Project structure

```
src/
  app/                 routes: (main) public site, (auth), studio/, admin/
  components/          ui/ primitives, music/, layout/, home/, studio/, admin/
  contexts/            auth, player (audio), library (likes/follows), toast
  services/            ← the only place that talks to the API
  lib/api/client.ts    fetch wrapper: base URL, bearer token, errors, FormData
  lib/socket.ts        community chat transport (mock bus or Socket.IO)
  types/index.ts       domain types: keep in sync with backend DTOs
  data/mock.ts         mock dataset (only imported by services and the mock chat)
  config/site.ts       brand name + main navigation
```

## Connecting the backend

1. Set the environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://api.example.com/api/v1
   NEXT_PUBLIC_SOCKET_URL=https://api.example.com
   NEXT_PUBLIC_USE_MOCK=false
   ```
2. Each service method already has its real call next to the mock, for example in `src/services/catalog.service.ts`:
   ```ts
   getRelease(id) {
     if (!USE_MOCK) return api.get(`/releases/${id}`);
     return mock(db.releases.find(...));
   }
   ```
   The endpoint paths are suggestions. Adjust them to match the Express routes. Responses should match `src/types`. Both bare JSON and `{ success, message, data }` envelopes are unwrapped automatically.
3. **Auth:** `POST /auth/login` and `POST /auth/register` return `{ user, accessToken }`. The token is stored and sent as `Authorization: Bearer …`. If you prefer httpOnly cookies, change `tokenStore` in `lib/api/client.ts` and add `credentials: "include"`.
4. **Uploads** (mixtapes, artwork, banners, verification) are sent as `multipart/form-data`. For large audio files, consider presigned S3 uploads. Add your CloudFront/S3 host to `images.remotePatterns` in `next.config.ts`.
5. **Payments:** `POST /subscriptions/checkout` should return `{ url }` for the gateway's hosted checkout page.
6. **Chat:** see the event contract at the top of `src/lib/socket.ts`.
7. **Security:** the role checks and the premium lock in the UI only control what is shown. The API must enforce roles, premium access (for example signed stream URLs), the bi-weekly upload window and the 100% split-sheet rule.

## Notes

- Images come from Unsplash. Demo audio comes from SoundHelix. Replace both with real assets and CDN URLs.
- All artists, users and releases in the mock data are fictional.
- Rename the platform in `src/config/site.ts`.
- Charts are dependency-free SVG and take the same `{ label, value }[]` series the API returns.
