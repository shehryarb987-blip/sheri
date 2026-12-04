# Night to Morning

A private website made by Sheri, for Hina. One long, slow scroll that begins at midnight and ends in morning light — the background, the colours and the music all travel with her as she reads.

Built with Next.js (App Router), TypeScript, Tailwind CSS and Framer Motion. No backend, no database, no tracking.

| # | Part | What happens |
|---|------|--------------|
| — | Opening | A dark screen, a monogram and one button: **Open it**. The page opens like an iris and the music begins |
| 1 | Hina | Her name alone in the first light, with a greeting that matches her time of day |
| 2 | Before you | Four lines that appear word by word |
| 3 | Your name | A henna pattern that draws itself as she scrolls |
| 4 | What you are to me | Four words: calm, reason, pride, home |
| 5 | What I will do | Five promises she opens by touch — a hidden line appears once all five are open |
| 6 | Sunrise | The sky turns from night to morning |
| 7 | Every stage of life | A timeline with a sun that travels from now to old age |
| 8 | The promise | "I choose you." |
| 9 | A letter | A handwritten-style letter that signs itself |
| 10 | Sheri & Hina | The two names — touching the **&** reveals one last secret line |

---

## 1. Install

You need **Node.js 20.9 or newer** ([nodejs.org](https://nodejs.org)).

```bash
npm install
```

## 2. Run locally

```bash
npm run dev
```

Open <http://localhost:3000>. To view it on your own phone before sending it, connect the phone to the same Wi-Fi and open `http://<your-computer's-IP>:3000`.

## 3. Production build

```bash
npm run build
npm run start
```

---

## Editing the words

Every sentence on screen lives in one file:

```
src/config/content.ts
```

Change the text there and save — nothing else needs touching.

- **The name section** says "Hina means henna" and shows the name in Urdu script (`حنا`). If that is not the meaning you want, rewrite `name.heading` and `name.paragraphs`. To hide the Urdu script, set `name.script` to `""`.
- **Colours** are in the `@theme` block at the top of `src/app/globals.css`. The moving background has its own palette near the top of `src/components/background/SilkLight.tsx`.

---

## The music

The score is an original piece written for this site. It lives in `src/lib/audio.ts` as notes, and the browser performs it live (Web Audio API) — there is no audio file, so there is nothing to download and nothing to license.

It is orchestrated to follow the scroll:

| Where she is | What plays |
|--------------|------------|
| Midnight | Solo soft piano |
| Dusk | The melody enters over a quiet ambient pad |
| Deep rose | A string section joins, holding the harmony |
| Sunrise | Low strings fill out the bass |
| Morning | Violins carry the melody; the piano plays in octaves |

- It starts only after she taps **Open it**, and fades in over five seconds.
- The control in the top-right corner plays and pauses it (always with a fade, never a hard cut). The small slider icon next to it opens the volume.
- The volume is deliberately low. To change the starting level, edit `volume = 0.55` in `src/lib/audio.ts` and the matching `useState(0.55)` in `src/components/Story.tsx`.
- The instruments are synthesised, not recordings of a real orchestra. To use a recorded track instead, replace the engine in `src/lib/audio.ts` with an `<audio>` element and keep the same `start / setPlaying / setVolume` functions.

---

## Deploy to Vercel

**Option A — from GitHub (recommended)**

1. Push this folder to your GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new), sign in and **Import** that repository.
3. Vercel detects Next.js automatically. Leave every setting on its default and press **Deploy**.
4. Under **Project → Settings → General → Project Name**, set the name you want — the name becomes the address (`<name>.vercel.app`).

**Option B — from your computer**

```bash
npm i -g vercel
vercel          # first run: answer the prompts, choose the project name
vercel --prod   # publish
```

### Connecting a custom domain

1. Buy a domain from any registrar, or directly inside Vercel under **Domains**.
2. In Vercel open **Project → Settings → Domains → Add** and type the domain.
3. Create the DNS records Vercel shows you at your registrar (an **A** record for a root domain, a **CNAME** for a subdomain).
4. Vercel verifies them and issues the HTTPS certificate automatically, usually within a few minutes.

---

## Good to know

- **Phones.** Built mobile-first: safe-area padding, no horizontal scroll, large touch targets, nothing depends on hover. The music also plays when an iPhone's ring switch is on silent (iOS 16.4+); on older iOS the switch may need to be on ring.
- **Background.** A WebGL shader drawn at half resolution so it stays cool on a phone. If WebGL is unavailable, a still gradient in the same colours is shown instead.
- **Reduced motion.** If the device asks for reduced motion, the background stops moving and the reveals become simple fades.
- **Privacy.** The page tells search engines not to index it (`robots: noindex`). Anyone with the link can still open it, so share the link only with her.

## Project structure

```
src/
  app/                    layout (fonts, metadata), page, global styles, icon
  config/content.ts       ← every word on screen
  types/                  the shape of the content
  lib/
    audio.ts              the score and the instruments that play it
    stage.ts              shared scroll / time-of-day state and small helpers
  components/
    Story.tsx             the conductor: scroll → time of day, header, music
    background/SilkLight  the moving night-to-morning background
    sections/             Opening, Hero, Before, NameMeaning, Facets, Promises,
                          Dawn, Seasons, Vow, Letter, Closing
    ui/                   text reveals, section wrapper, cursor, music control
```
