# Jeff Chow's portfolio

The site for [jeffzchow.com](https://jeffzchow.com). A visitor says who they are and how long they have, and the page fits itself to that. Both answers travel in the link, for example `jeffzchow.com/#recruiter-30s`.

## Preview

```bash
npm install
npm run dev
```

Then open http://localhost:3001.

## Editing

- **Headline, the four stories' titles and results, About, questions:** `lib/homeContent.ts`
- **The full case studies, and the line each reader sees (`lenses`):** `lib/contentMapper.ts`
- **The figure inside each long story:** `components/Moments.tsx`
- **Music, photos and the rest of "Off the clock":** `components/MoreThanPMSection.tsx`
- **Colours and layout:** `app/globals.css`
- **Photos the site uses:** `public/assets/web` (about 900px on the long side)

Links look like `#reader-time`. Readers: `recruiter`, `product-leader`, `designer`, `engineer`, `founder`. Times: `3s`, `30s`, `3min`, `all`.

## Going live

Anything merged into `main` is published to GitHub Pages.
