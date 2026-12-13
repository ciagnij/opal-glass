# Opal Glass

Opal Glass is a Spicetify theme for Spotify on Windows. It pairs graphite surfaces and a warm rose accent with a floating glass player. The layout adapts to both widescreen and portrait displays.

Opal Glass is based on Apple Music Liquid Glass by Raitofod. ciagnij adapted it on December 2, 2026. The source remains available under the GNU General Public License v3.0. [Original theme](https://github.com/Raitofod/spicetify-apple-music-liquid-glass) · [License](LICENSE)

## Screenshots

![View of the artist page](images/artist.png)

![View of the album](images/album.png)

## Differences from Apple Music Liquid Glass

| Area | Apple Music Liquid Glass | Opal Glass |
| --- | --- | --- |
| Color and toolbar | Dark and Light modes, six accent choices, and toolbar switches. | One warm rose Opal scheme with graphite surfaces and the native Spotify toolbar. |
| Floating player | A glass bar spans most of the window, with track details, transport, and Spotify controls. | A centered dock uses a fade behind the bar, a subtle tint near the cover, and fixed-width seek timestamps. |
| Track details | Uses Spotify's standard player metadata, including the playback-quality badge. | Hides the quality badge in the dock, gives the artist more room, and shows the full credit on hover or keyboard focus. |
| Portrait windows | Uses the same player arrangement across window sizes. | Gives the seek bar its own row and lets the main view use the full width beside the Library when Now Playing is collapsed. A button above the dock reopens it. |
| Home and Library | A continuous fade beneath the Home filters. | The Home fade starts when you scroll. Library hover play stays inside the thumbnail. |
| Lyrics and covers | Album-art backdrops for lyrics and glass styling for the Spicy Lyrics sidebar. | Keeps the artwork backdrop, fits more sidebar lyrics beside still covers, and uses the native full-width layout for animated Canvas artwork. |
| Volume Percentage | Uses the general glass tooltip styling. | Gives the extension's editable volume popup room above the dock. |
| Runtime | Uses DOM observers for cover rounding, route state, and spacing at the end of scrollable lists. | Uses CSS for rounding and dock spacing, and updates artwork from playback events. |

Opal Glass includes fixes through [Apple Music Liquid Glass v1.4.14](https://github.com/Raitofod/spicetify-apple-music-liquid-glass/tree/432c880d49988201f40513b73796c68988db98b3).

## Install from Marketplace

Open Spicetify Marketplace in Spotify, select **Themes**, and search for **Opal Glass**. If the theme is below the initial results, sort by **Newest**. The **external JS** label refers to the theme script in this repository. [Theme script](Opal-Glass/theme.js)

## Install manually on Windows

Tested with the Windows Spotify desktop client and Spicetify 2.46.7. [Spicetify installation guide](https://spicetify.app/docs/getting-started)

1. Download the repository and extract it. [Download ZIP](https://github.com/ciagnij/opal-glass/archive/refs/heads/main.zip)
2. Run `spicetify path userdata` to find your configuration directory. Copy the extracted `Opal-Glass` folder into its `Themes` directory.
3. Apply the theme.

   ```powershell
   spicetify config current_theme Opal-Glass color_scheme Opal inject_css 1 replace_colors 1 inject_theme_js 1
   spicetify apply
   ```

Spicy Lyrics and Volume Percentage are optional. To show synced lyrics in Now Playing, enable the sidebar lyrics card in Spicy Lyrics. [Spicy Lyrics](https://github.com/Spikerko/spicy-lyrics) · [Volume Percentage](https://github.com/ohitstom/spicetify-extensions/tree/main/volumePercentage)

To switch themes, choose another installed theme with `spicetify config current_theme` and run `spicetify apply` again.
