# Interface design

Highroad follows Skyrim's skill menu. When a new idea and the Skyrim look disagree, the look wins.

## Fixed parts

| Skyrim | Highroad |
| --- | --- |
| Name · Level · Race rail with knotwork ends | Week · Level with gauge · Sessions. Always three parts |
| "Perks to increase" plaque under the rail | "This Week". Opens the week |
| Constellation with a glowing figure, neighbors at the sides | Sword, lotus and book |
| SKILL 33 above a tapered bar | STRENGTH 1 above a tapered bar |
| Two lines of prose about the skill | One description per skill |
| Magicka, Health and Stamina gauges | Books, Strength and Yoga sessions this week |
| Nebula, warm or cold by skill | `ember.webp` for Strength, `frost.webp` for Yoga and Books |

Avoid rounded cards, pills, drop-shadow panels, flat color fills, emoji and tab-bar icons.

## Constellations

- The engraved figures are drawn by hand and slightly uneven: a sword in a fist, a layered lotus, a book with a flame. Don't replace them with mirrored geometry.
- Stars 1–18 trace the figure. Stars 19–30 are scattered around it, small and faint until earned.
- Keep stars at least 24 map units apart. The tests check spacing and that no star leaves the screen when zoomed.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--silver` | `#f4f4f5` | Main text |
| `--muted` | `#c0c3cc` | Secondary text |
| `--metal` | `#a7a5a598` | Rail and plaque edges |
| `--edge` | `#bfdaff44` | Thin rules |
| `--rune` | Orange, green or blue by skill | Figure and star names |
| Gold | `#ffe2ae` | Earned stars and small links that move you forward |
| `--shadow` | Black outline | All text over the sky |

Oswald is the display face for names, numbers and actions. Source Sans 3 is for instructions.

## Components

- **Plaque** (`.plaque`, `.begin`, `.launch-guide`): a trapezoid, wide side up. One plaque action per screen besides This Week.
- **Quiet action** (`.primary` in a session): a thin rule above and below.
- **Link** (`.link`): text only, for the less common choice.
- **Sheet** (`.sheet`): black, double silver line, close at the top right.
- **Gauge**: silver ends, recessed track. Zero is truly empty.
- **Diamonds**: checks, session position and MAX levels. Filled gold means earned.

## Size and motion

- Touch targets are 44px where the layout allows. The rail and plaque are shorter but sit together and open the same dialog.
- Body text is at least 14px. Header labels may go down to 10px on the narrowest phones.
- The sky follows the finger, then glides for about 0.7 seconds. Reduced motion turns off travel.
