# Agent Guidelines for PlayCanvas Blog

## Project Overview

Official PlayCanvas blog built with Docusaurus 3.

- **Language**: Markdown
- **Framework**: Docusaurus 3
- **License**: MIT

## Directory Structure

```text
blog/       # Blog posts (YYYY-MM-DD-slug.md format)
static/img/ # Images and videos for posts (flat, except social/ for social cards)
scripts/    # Build steps and the lint and size checks CI runs
```

## Writing Style

- Use American English
- No Oxford commas
- Emojis are encouraged to keep posts fun and engaging

## Media

Every image and video a post uses lives directly in `static/img/` and is referenced as `/img/<file>`. The one exception is social cards, which go in `static/img/social/`. `npm run lint` runs `scripts/check-media.mjs`, and CI runs it on every pull request. It checks all media for missing, unused, duplicate and non-streaming files. The naming, format, size and markup rules apply to media used only by posts dated 2026-12-01 or later, so older posts are grandfathered. That's the same date from which `scripts/check-front-matter.mjs` requires a `description` and social card. If you change a limit, change it in the script and here.

### Size Budget

GitHub Pages won't publish a site over 1 GB and the build is already close to that, so treat space as scarce:

- A post may add at most 15 MiB of new media
- Reuse files already in `static/img/` instead of adding copies: identical files fail the check
- Delete files when a post stops using them: unreferenced files fail the check
- Put long walkthroughs, launch videos and anything with sound on the [PlayCanvas YouTube channel](https://www.youtube.com/@playcanvas) and embed it (see below)
- CI fails if the build is over 1 GiB (`npm run check:build-size` after `npm run build`)

### Naming

- Name files `<topic>-<subject>.<ext>` in lowercase words and digits joined by hyphens, with at least two words. Lead with the product or post (`supersplat-`, `editor-`, `engine-`, `mojo-ski-`) so related files sort together: `supersplat-histogram.mp4`, `editor-projects-home.webp`
- Say what the file shows. Tool defaults and generic names (`Screenshot-…`, `Kapture-…`, `image-1`, `untitled`) fail the check
- Use `.jpg`, not `.jpeg`

### Images

- Use WebP for screenshots and photos, PNG only for flat graphics where it comes out smaller and SVG for logos and diagrams
- No GIFs and no animated PNG or WebP: anything that moves is an MP4
- At most 1920 px on the longest edge and 500 KiB. Posts render far narrower than that, so 1920 px still looks sharp on high-DPI screens
- Give every image alt text that says what it shows: `![The redesigned SuperSplat home page](/img/supersplat-home-page.webp)`. Use `<img>` (with `alt`) only when you need to size or center an image
- Give every post a social card (`image:` in the front matter): a 1200×630 JPEG, which every social network accepts, at `/img/social/<slug>.jpg`
- Don't hotlink images or videos from other sites, which move or vanish: copy them into `static/img/`

This turns a screenshot into a compliant WebP:

```bash
ffmpeg -i in.png -vf "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease" -c:v libwebp -quality 80 -frames:v 1 out.webp
```

### Video

- H.264 MP4 (8-bit 4:2:0) with its index at the front (`+faststart`) so it starts playing before it has downloaded. Every MP4 must be H.264 and faststart, old or new
- No audio track, at most 1920 px on the longest edge and 5 MiB
- If a clip is still over 5 MiB, trim it, drop it to 30 fps (`-r 30`) or raise `-crf` a step or two and check that it still looks clean. If it needs sound or runs long, it belongs on YouTube

This encodes a screen capture to match:

```bash
ffmpeg -i in.mov -an -c:v libx264 -preset veryslow -crf 18 -pix_fmt yuv420p -vf "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2" -movflags +faststart out.mp4
```

Embed clips like this, with `width` and `height` set to the video's pixel size so the page reserves space while it loads. Autoplaying videos must be `muted` and `playsInline` or browsers won't play them, and every video needs an `aria-label`:

```mdx
<video playsInline autoPlay muted loop controls src='/img/supersplat-histogram.mp4' width={1280} height={720} aria-label="Adjusting the splat histogram" style={{width: '100%', height: 'auto'}} />
```

### YouTube and Other Embeds

Every `<iframe>` needs a `title` and `loading="lazy"`. Embed YouTube videos like this:

```mdx
<div className="iframe-container">
    <iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/<video-id>" title="<video title>" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>
```

## Commands

```bash
npm run start             # Development server
npm run build             # Production build
npm run lint              # Lint Markdown files and check media
npm run check:build-size  # Check the build fits GitHub Pages (after npm run build)
```
