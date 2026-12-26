# Mohammed Ashraf: portfolio

The site at [mohammedabutaleb.com](https://mohammedabutaleb.com): one landing page in the "Blue pen"
identity, English only, dark by default with a light theme.

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript** (strict), deployed on Vercel
- **Tailwind CSS v4**, plus hand-written sections in `app/globals.css`
- **motion/react** and **Lenis** (smooth scroll)

## Commands

| Command             | Description                                |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Dev server, `http://localhost:3000` -> /en |
| `npm run build`     | Production build                           |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | `tsc --noEmit`                             |
| `npm run format`    | Prettier                                   |

CI runs lint, typecheck, build and a format check. Merging to `main` deploys to production.

## Where things live

| Path                  | What                                                     |
| --------------------- | -------------------------------------------------------- |
| `app/[lang]/page.tsx` | The page: hero, work, services, to-do, about, mentoring  |
| `components/home`     | Those sections                                           |
| `components/site`     | Header, menu, intro, contact and footer                  |
| `app/dictionaries`    | All words                                                |
| `lib/content`         | Project links, services, contact details                 |
| `lib/metadata.ts`     | Title, description, share tags and structured data       |
| `public/hero/turn`    | The robot's turn, frame by frame (`l` large, `s` phones) |

- The old pages (`/projects`, `/services`, `/about`, `/mentoring`) and `/ar` redirect to `/en`
  (`next.config.ts`, `proxy.ts`). No folder in `public/` may have one of those names.
- Pictures are cached for a day: to replace one sooner, give the file a new name.

### Adding a project

Add its `id` and link in `lib/content/projects.ts`, its words in the dictionaries (`home.proof.fixes`,
`projects.items`, `workPage.cases`) and an 1800x1125 screenshot at `public/work/<id>.webp`.
Then list the screenshot in `lib/pictures.json` and run `npm run pictures`, which makes its smaller sizes.
