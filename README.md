# Amphies – Krötenwanderung

Toad migration forecast. Installed on the home screen, the app is called **Amphies** (for amphibians); inside, the page is about *Krötenwanderung* (toad migration).

A single-page forecast of common toad (*Bufo bufo*) migration nights for your current location or a saved place, using live weather data from [Open-Meteo](https://open-meteo.com/). The page is in German.

It scores each of the next 14 nights from 0 to 100, based on evening temperature, rain, humidity, night frost and the time of year, so people know on which nights many toads will be on the move.

## Use it

Open the GitHub Pages site: <https://www.hohenegger.eu/amphies/>

By default the forecast is for the current location (GPS). On first open the browser asks for permission. GPS fixes are rounded to two decimals (about 1 km), which is enough for the weather grid and lets the offline copy match again. If GPS fails, the page uses the last known position; if there is none, it asks you to choose a place.

Under **Ort** you can also keep a list of fixed places, which the browser remembers:

- **Search** for a town or municipality (Open-Meteo geocoding; place names only, no street addresses).
- **+ Wo ich gerade bin als Ort merken** (or *hier merken* next to the place name at the top) saves a fresh, more precise GPS fix (four decimals, with the reported accuracy) for a spot without a place name, e.g. a pond in the middle of nowhere. The name is pre-filled as *Fundort* plus the date and can be changed. GPS works without mobile data. Back home, pick the place from the list to check its forecast.
- **Link teilen** (at the top, for a saved place) shares or copies a link to that place, so it can be opened on another device such as the computer at home.
- **Koordinaten eingeben** adds a place from latitude and longitude.

Tap a place to use it, × deletes it. "Aktueller Standort" switches back to GPS.

Ground temperature on site can differ a lot from the forecast grid: a damp hollow or forest edge is often colder, a sheltered slope warmer. The **Bodentemperatur-Korrektur** field (directly below tonight's forecast) (whole degrees from −9 to +9, with − and + buttons) adds a fixed offset to every forecast temperature (evening, night minimum, soil) before scoring. To set it, measure the ground temperature on site on a few evenings and compare it with the model soil temperature, which the page shows next to the field. The value is stored per place: every saved place and the current location (GPS) have their own correction, and the place list shows it. When you switch places, the field switches with it.

### How sure is the forecast?

- **Ensemble:** the page also loads the 40 runs of the DWD ensemble (ICON-EPS, via Open-Meteo's ensemble API) and scores each run on its own. The column *Chance ≥ mittel* shows the share of runs that give at least a moderate migration. The ensemble covers about a week.
- **Range:** each bar carries a thin vertical line for the range of the runs (10th–90th percentile, widened to include the main forecast's own score). The forecast box shows the same range below the score (*wahrscheinlich 35–80 Punkte*).
- **Paler bars:** the wider the range, the paler the bar: up to 15 points counts as reliable, up to 35 as fairly certain, anything wider as uncertain. This applies to tonight as well.
- **Lead time:** days 6–7 are only a trend, however well the runs agree: the table marks those nights *Tendenz*, and their bars are never drawn at full strength. Nothing further out is shown. Without ensemble data, paleness follows lead time alone: tonight and tomorrow reliable, days 3–5 fairly certain, days 6–7 a trend.

### Own observations (calibration)

Record how many toads were out: *keine*, *wenige*, *viele* or *sehr viele* (none, few, many, a lot). You can do this in the forecast box for last night, and for tonight starting two hours after sunset. You can also use the *Beobachtet* column of the night table, or back-fill up to about 30 past nights with *Nachtragen* (the page loads 31 past days for this). Entries can be changed or deleted in the list. The page stores the night's weather values and score, including the current soil temperature correction. Under **Eigene Beobachtungen** it compares each record with the forecast level (kaum, gering, mittel, stark) and counts how often the model was right, too high or too low. The list recalculates each night with the place's current settings, so you can see whether a different correction would match more nights.

- **Learning the correction:** with at least 5 records at a place, the page tries every correction from −9 to +9 °C on the stored weather values. If another value matches more nights, it suggests that value, and *Übernehmen* applies it.
- **Season start:** the first night of a year (January to May) with toads (*wenige* or more) at a place counts as that year's season start. From that night on, the season factor is 1 for six weeks. Season starts from earlier years shift the default window (late February to mid-April) by their mean distance from 1 March, at most ±30 days. The page lists the season starts per year.
- **Storage:** the page never deletes records, so they keep their value over several seasons. They live only in this browser on this device; on the iPhone, Safari and the installed app have separate storage. Safari deletes website data after 7 days without a visit, but a home-screen web app is exempt. The page asks the browser for persistent storage. *Als CSV sichern* saves a backup, and *CSV einlesen* restores it (on any device); a night at the same place is replaced.

### Install as an app

The page is a PWA. At the bottom it shows how to add it to the home screen: an install button on Android and in desktop Chrome/Edge, and step-by-step instructions on the iPhone (Safari → Share → Add to Home Screen, with **Open as Web App** switched on). Installed, it opens without browser controls and shows the last loaded forecast when offline.

Settings that differ from the defaults are kept in the address, e.g. `#dt=-2` or `#dt=-2&lat=48.2&lon=11.7&name=Krötenzaun`, so a link or bookmark carries them. A fixed place is in the address; without `lat`/`lon` the page uses the current location. Opening a link with a place adds it to the list. On the iPhone the installed app has its own storage, separate from Safari, so the address is the only way to take settings along: while it contains settings, the page leaves out the manifest on iOS, and Safari then installs the app with the full address.

## How it works

- Everything runs in the browser: one static `index.html` with no build step, no backend and no API key.
- Hourly forecasts come from the Open-Meteo `/v1/forecast` endpoint (in Germany its best-match model is DWD ICON). The data includes air temperature, relative humidity, precipitation and soil temperature.
- `manifest.webmanifest`, `sw.js` and `icons/` make it installable. The service worker loads everything from the network first and falls back to the last saved copy when offline.
- Times are requested in UTC (`timeformat=unixtime`) and converted to the device's time zone in the browser. Open-Meteo applies a single UTC offset to a whole response, so local times would be off by an hour across the switch to summer time.
- Open-Meteo sends permissive CORS headers, so the page can call it directly from GitHub Pages.

### The model

Toads set off at dusk, shortly before sunset, so the time windows follow the sunset (Open-Meteo `daily=sunset`) instead of fixed clock times. Both start one hour before sunset, rounded to the full hour: the evening window covers four hours, the night window nine. The page shows tonight's sunset, and on moderate and strong nights also when the first toads are likely to be out (about 30 minutes before sunset).

| Factor | Rule |
|---|---|
| Temperature | Below 4 °C in the evening: no migration. Activity starts around 5 °C and is full from about 10 °C. |
| Moisture | Evening rain ≥ 0.5 mm counts fully, humidity ≥ 85 % nearly fully, and the score drops below 70 %. |
| Frost | Night minimum below 1 °C: −40 %. |
| First mild night | After two cold evenings, a mild night (≥ 5 °C) gets a bonus of up to +25 %, because that is when mass migration often starts. The bonus is full when both previous evenings were below 3 °C and fades out linearly up to 5 °C. A hard cut-off made a warmer temperature correction lower the score in some cases. |
| Season | Full weight from late February to mid-April, strongly reduced in late January, May, September and October, and zero from November to mid-January and from June to August: no migration then, however good the weather. The table also shows the weather score without the season factor. |

Levels: 0–14 *kaum* (barely any), 15–39 *gering* (low), 40–69 *mittel* (moderate), 70–100 *stark* (strong).

The thresholds are rules of thumb from NABU and Deutsche Wildtier Stiftung and are **not calibrated**. Local toad counts would be the best way to tune them. Contributions are welcome.

## Deploy your own

1. Create a repository and add `index.html` (the forecast page) and this `README.md`.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute or two, the site is live at `https://<your-user>.github.io/<repo-name>/`.

To open the page for a fixed place, link to it with `#lat=…&lon=…&name=…`.

## Data and attribution

Weather data by [Open-Meteo.com](https://open-meteo.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The underlying forecast models are from the Deutscher Wetterdienst (DWD).

Open-Meteo's free API is for **non-commercial use** only. Read the [Open-Meteo terms](https://open-meteo.com/en/terms) before using this commercially.

## Disclaimer

This is an estimate, not an observation. Toads may migrate on nights the model rates low. Drive carefully near spawning ponds from February to April, whatever the score says.
