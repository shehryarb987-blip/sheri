# The Hina Experience

A private, cinematic proposal website in nine chapters — built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and GSAP. No backend, no database, no tracking.

| # | Chapter | What happens |
|---|---------|--------------|
| I | The First Impression | Darkness, a warm light, gold dust, her name, **Enter Your World** |
| II | The Secret Letter | A burgundy envelope with a gold wax seal that cracks, opens and releases a letter |
| III | Her Universe | A night sky with constellations (an **H**, a heart), petals and three messages |
| IV | The Feelings | Five slow full-screen scenes |
| V | The Unexpected Moment | The room darkens, a heartbeat, 3 · 2 · 1, then golden light |
| VI | The Question | **Will you be mine?** — with a prominent YES and a playful NOT YET |
| VII | The Celebration | Fireworks, confetti, hearts, petals, the piano at full voice |
| VIII | The Private Letter | A handwritten letter on ivory paper with a gold seal |
| IX | The Final Surprise | A keepsake certificate and the closing words |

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

Open <http://localhost:3000>. To view it on your own iPhone before sending it, connect the phone to the same Wi-Fi and open `http://<your-computer's-IP>:3000`.

**Preview a single chapter** by adding `?c=` and a number from 1 to 9 — for example <http://localhost:3000/?c=6> jumps straight to the proposal.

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

Change the text there and save — nothing else needs touching. The recipient's name is also set there (`recipient`, plus the places it appears in the messages).

To change colours, edit the `@theme` block at the top of `src/app/globals.css`.

---

## Deploy to Vercel

**Option A — from GitHub (recommended)**

1. Create a **private** repository on GitHub and push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "The Hina Experience"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new), sign in and **Import** that repository.
3. Vercel detects Next.js automatically. Leave every setting on its default and press **Deploy**.
4. Under **Project → Settings → General → Project Name**, set the name you want — the name becomes the address (`<name>.vercel.app`).

**Option B — from your computer**

```bash
npm i -g vercel
vercel          # first run: answer the prompts, choose the project name
vercel --prod   # publish
```

### A beautiful address

The project name decides the free address. Ideas (check availability in Vercel):

- `something-for-hina.vercel.app`
- `for-hina.vercel.app`
- `dear-hina.vercel.app`
- `a-little-universe-for-hina.vercel.app`
- `hina-only.vercel.app`

### Connecting a custom domain

1. Buy a domain (for example `forhina.com`, `dearhina.love`, `hina.gift`) from any registrar, or directly inside Vercel under **Domains**.
2. In Vercel open **Project → Settings → Domains → Add** and type the domain.
3. Vercel shows the DNS records to create at your registrar:
   - root domain (`forhina.com`) → an **A** record pointing to the IP address Vercel displays
   - subdomain (`www` or `for.yourname.com`) → a **CNAME** record pointing to the value Vercel displays
4. Save the records. Vercel verifies them and issues the HTTPS certificate automatically, usually within a few minutes.

---

## Good to know

- **Music.** The piano is an original piece composed in `src/lib/audio.ts` and performed live by the browser (Web Audio API) — there is no audio file and nothing to license. It starts only after she taps **Enter Your World**, fades in, never restarts between chapters, and can be muted or turned down from the control in the top-right corner. The same control silences the heartbeat.
- **iPhone.** Built mobile-first: safe-area padding, `100%`-height fixed stage, no horizontal scroll, large touch targets, nothing depends on hover. The music also plays when the phone's ring switch is on silent (iOS 16.4+); on older iOS she may need the switch on ring.
- **NOT YET.** On a computer the button dodges the mouse a few times and then stays put; on a phone it hops once and can then be tapped. Keyboard users can always select it immediately. Choosing it shows a kind message with the option to be asked again — nobody is ever trapped.
- **Reduced motion.** If the device asks for reduced motion, particle counts drop, fireworks and the dodging button are switched off, and transitions become simple fades.
- **Privacy.** The page tells search engines not to index it (`robots: noindex`). Anyone with the link can still open it, so share the link only with her.

## Project structure

```
src/
  app/                 layout (fonts, metadata), page, global styles, icon
  config/content.ts    ← every word on screen
  types/               shared TypeScript types and chapter indexes
  context/             experience state (chapter, audio, reduced motion)
  lib/
    animations.ts      shared easings and Framer Motion variants
    audio.ts           generative piano, heartbeat and chimes
    canvas.ts          canvas loop + sprite helpers
    gsap.ts            GSAP configuration
    hooks.ts           small timeline hook
  components/
    Experience.tsx     the conductor: chapters, transitions, audio
    chapters/          ChapterOne … ChapterNine
    effects/           gold dust, stars, petals, hearts, fireworks & confetti
    ui/                button, wax seal, text reveal, audio controls, cursor, loader
```

Three.js was deliberately left out: the envelope uses CSS 3D transforms and the particle scenes use 2D canvas, which load faster and run cooler on an iPhone than a WebGL scene would.
