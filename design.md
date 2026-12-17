# Design: Daydreamer

Daydreamer presents 苗志国’s photography, design cases and short films as a single personal portfolio. The entry pages share navigation, type, spacing and control states. GitHub Pages serves the site from `dist/`.

## Visual system

- Full-bleed photographic covers, warm paper, dark ink and a muted copper highlight. The header switches from white over photographs to ink on paper when the cover scrolls away.
- Hedvig Letters Serif and Chinese serif type for editorial titles, Geist and system sans for navigation and reading. Monospace for timecodes. The content width and grid spacing use shared tokens.
- Media remains in its original color. Preserve the useful parts of each work when cropping. Show complete design boards in case views and the image viewer.
- Use fine rules, small corner radii and contrast to separate content. The iris mark identifies the home link and the favicon.

## Pages and interaction

- Home opens with five full-screen covers. Each title links to its album or film. Support thumbnails, buttons, arrow keys and swipes. Preview short excerpts on hover and keyboard focus.
- The photography index switches between a series list with four-frame previews and a full contact sheet. Keep album hash links, original image proportions in the albums and keyboard-accessible full-screen viewing.
- The design index and cases lead with actual artwork and use text to explain the design. Rights and attribution live on the case pages. The WAIST prototype retains its own product interface.
- Films groups automobile mechanics and photography into two series. Episode hashes open the selected film. Each waveform samples the web soundtrack and the car films have timed chapter links. About uses the original portrait and a short editorial layout.
- Give pages a shared reading-progress line. Use short entrances and same-origin view transitions where supported. Preserve native links, media controls and readable content without JavaScript. Respect reduced-motion settings.

## Source

`dist/tokens.css` defines the palette, type and spacing. `dist/styles.css` defines shared chrome. Page-specific layout styles and scripts sit with the pages in `dist/`.
