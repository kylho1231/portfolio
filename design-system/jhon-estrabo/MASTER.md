# Jhon Kylho Estrabo portfolio

## Visual direction

Use high contrast, large editorial type, a visible grid and generous space between sections. The homepage introduces Jhon, pairs two software projects with their actual interfaces, then highlights the aerial reel and a contact link.

The shared CSS lives in `portfolio.css`. The homepage and certificates page have additional styles in `css/home.css` and `css/certificates.css`.

## Theme tokens

| Purpose | Token | Dark | Light |
| --- | --- | --- | --- |
| Background | `--paper` | #06080E | #FAFAFA |
| Panels | `--surface` | #10141E | #FFFFFF |
| Headings | `--ink` | #F7F9FF | #09090B |
| Body text | `--body-ink` | #BEC5D2 | #3F3F46 |
| Secondary text | `--muted` | #9AA6BA | #475569 |
| Divider | `--line` | #222937 | #D5DAE2 |
| Text accent and focus | `--accent` | #79AAFF | #2056C9 |
| Primary action | `--action` | #2563EB | #2563EB |
| Primary action text | `--on-action` | #FFFFFF | #FFFFFF |

The default accent is blue. Alternate indigo and coral preferences have their own text and action colors. The project simulators retain their individual palettes.

## Type and layout

- Use local Archivo for headings, Space Grotesk for body text and controls, and the system monospace stack for short labels. Font files and licenses are in `fonts/`.
- The main container is centered with a maximum width of 1280px. Use spacing in multiples of 4px, with fluid gaps for larger blocks.
- Navigation collapses at 960px. The introduction and selected work stack at 700px. At 600px and below use 20px page gutters and compact project tabs.
- Use SVG icons, a visible focus outline, 44px minimum tap targets for page controls and 4.5:1 text contrast.

## Interaction

- Use a subtle entrance as content reaches the viewport. Content and primary links remain readable without motion.
- The particle sculpture cycles through Sphere, Triangle, Knot, Bloom, Torus and Hourglass every 10 seconds of visible playback, with a 1.5-second transition. Keep the shape name beside the pause control. Drag, tap and arrow keys rotate the sculpture. Suspend playback while dragging, outside the viewport and in hidden tabs.
- Reduced motion starts the sculpture paused and disables scroll reveals and large transforms. Retain short color and opacity transitions for feedback.
- When WebGL is unavailable, show `picture/sculpture.webp` and hide controls that depend on the renderer.
- The certificate carousel advances every 4.8 seconds. Clicking any visible card opens its preview directly. Resume rotation when the preview closes. Keep the front card opaque and the side titles aligned to the outer edges. Pause rotation for keyboard navigation, drag, preview, hidden tabs and grid view. Reduced motion starts paused and skips the 3D transition.

## Review before delivery

Check both color themes, keyboard focus, the mobile navigation and project deep links. Test small phones, tablets, landscape orientation and desktop. Verify pause, reduced motion and the static fallback independently.
