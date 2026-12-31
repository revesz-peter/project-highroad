# Interface design

Highroad follows Skyrim's skill menu. When a new idea and the Skyrim look disagree, the look wins.

## Fixed parts

| Skyrim                                                      | Highroad                                                                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Name · Level · Race rail with knotwork ends                 | Today · Level with gauge · Sessions in total. Always three parts. Tapping it opens the calendar. On wide screens the parts start at 3%, 36% and 80% of the bar, as in the game |
| Rail with knotwork ends, smaller                            | The main action, such as "Start Push"                                                                                                                                          |
| Constellation with a glowing figure, neighbors at the sides | Sword, lotus and book                                                                                                                                                          |
| SKILL 33 above a tapered bar                                | STRENGTH 1 above a tapered bar                                                                                                                                                 |
| Two lines of prose about the skill                          | One description per skill                                                                                                                                                      |
| Magicka, Health and Stamina gauges                          | Stars of the current level in Books, Strength and Yoga, out of three                                                                                                           |
| Nebula, warm or cold by skill                               | `ember` for Strength, `frost` for Yoga and Books. AVIF, with WebP for older browsers                                                                                           |

Avoid rounded cards, pills, drop-shadow panels, flat color fills, emoji and tab-bar icons.

## Constellations

- The engraved figures are drawn by hand and slightly uneven: a sword in a fist, a layered lotus, a book with a flame. Don't replace them with mirrored geometry.
- Stars 1–18 trace the figure. Stars 19–30 are scattered around it, small and faint until earned.
- Keep stars at least 24 map units apart. The tests check spacing and that no star leaves the screen when zoomed.

## Tokens

| Token      | Value                          | Use                                                |
| ---------- | ------------------------------ | -------------------------------------------------- |
| `--silver` | `#f4f4f5`                      | Main text                                          |
| `--muted`  | `#c0c3cc`                      | Secondary text                                     |
| `--metal`  | `#a7a5a598`                    | Rail edges                                         |
| `--edge`   | `#bfdaff44`                    | Thin rules                                         |
| `--rune`   | Orange, green or blue by skill | Figure and star names                              |
| Gold       | `#ffe2ae`                      | Earned stars and small links that move you forward |
| `--shadow` | Black outline                  | All text over the sky                              |

Oswald is the display face for names, numbers and actions. Source Sans 3 is for instructions.

## Components

- **Action bar** (`.begin`, `.launch-guide`): the main action, one per screen. A small copy of the header rail with the same knots, lines and dark fill. The lines brighten when pressed.
- **Quiet action** (`.primary` in a session): a thin rule above and below.
- **Link** (`.link`): text only, for the less common choice.
- **Sheet** (`.sheet`): black, double silver line, close at the top right.
- **Character sheet** (`.character`): the profile. A ruled line of three numbers, then one gauge per skill.
- **Month calendar** (`.calendar`): numbered diamonds filled with the skill colors, split when a day had several. Colors live on `.calendar` as `--strength`, `--yoga` and `--books`.
- **Gauge**: silver ends, recessed track. Zero is truly empty.
- **Diamonds**: checks, session position and MAX levels. Filled gold means earned.

## App icon

A road up a mountain to a star, as pixel art: the app's name as a picture. It is drawn on a 32 × 32 grid and only scaled by whole numbers (36 for iPhone, 40 for Android's cropped icon), so the pixels stay sharp. `app/icon.svg` is its own 16 × 16 drawing for browser tabs. Keep the star's four rays equal and clear of the peak, or it reads as a cross. Give changed icons a new file name, because phones cache them.

## Size and motion

- Touch targets are 44px where the layout allows. The rail looks shorter, so its tap area extends past its edges.
- Body text is at least 14px. Header labels may go down to 10px on the narrowest phones.
- The sky follows the finger, then glides for about 0.7 seconds. Reduced motion turns off travel.
