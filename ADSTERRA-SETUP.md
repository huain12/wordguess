# Adsterra setup (Adsterra ONLY — no Monetag)

Ads are disabled by default. To enable:

1. In the Adsterra dashboard for `huain12.github.io`, copy the invoke code for
   each unit you want (adult ads OFF).
2. Open `assets/js/ad-config.js`, paste each code into its placement string:
   - `header` — 728x90 desktop / 320x50 mobile banner
   - `belowBoard` — 300x250 below the game board
   - `belowInstructions` — 300x250 / 468x60 below instructions
   - `sidebar` — desktop sidebar (160x600 / 300x600)
   - `footer` — 320x50 / 468x60 above the footer
   - `socialBar` — Social Bar code (only after owner approval)
3. Set `enabled: true`, commit, and verify on the live site that real ad
   creatives render (code presence alone is not proof).

Placements are labelled "Advertisement" and kept away from the keyboard and
game buttons. Never disguise ads as game controls.
