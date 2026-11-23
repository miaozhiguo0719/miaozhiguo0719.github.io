# Design: Daydreamer

Daydreamer presents 苗志国’s photography, design cases and short films as a single personal portfolio. The entry pages share navigation, type, spacing and control states. GitHub Pages serves the site from `dist/`.

## Visual system

- Warm paper, charcoal and a restrained red signal. Dark frames contain photography, video and demonstrations within that paper structure.
- Geist and system Chinese sans for headlines and copy. Monospace for actual labels, episode metadata and frame counts. The content width and grid spacing use shared tokens.
- Media remains in its original color. Preserve the useful parts of each work when cropping. Show complete design boards in case views and the image viewer.
- Use fine rules, small corner radii and contrast to separate content. The portfolio's three-square red mark belongs to the navigation.

## Pages and interaction

- Home opens with a four-photo viewfinder. Show the frame title and its album destination, with manual thumbnails, controls, arrow-key navigation and swipe.
- The photography index uses a contact-sheet layout. Keep album hash links, original image proportions in the albums and keyboard-accessible full-screen viewing.
- The design index and cases lead with actual artwork and use text to explain the design. Rights and attribution live on the case pages. The WAIST prototype retains its own product interface.
- AI video uses a black presentation frame and a separate episode list. About uses the original portrait and a short editorial layout.
- Give pages a shared reading-progress line. Use short entrances and same-origin view transitions where supported. Preserve native links, media controls and readable content without JavaScript. Respect reduced-motion settings.

## Source

`dist/tokens.css` defines the palette, type and spacing. `dist/styles.css` defines shared chrome. Page-specific layout styles and scripts sit with the pages in `dist/`.
