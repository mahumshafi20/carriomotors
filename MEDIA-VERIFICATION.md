# Carrio Motors media verification

## Status

The media upgrade is **partially complete**. The report does not count a photo as verified merely because its URL loads.

| Check | Result |
| --- | ---: |
| Car records reviewed | 96 |
| Visually verified, model-matched car photos | 83 |
| Models still pending a verified photo | 13 |
| Distinct `cars.json` image references | 84 |
| Distinct licensed source URLs for verified photos | 83 |
| Broken catalog/performance/gallery images in browser check | 0 |

The 84 catalog image references consist of 83 distinct local photo files and one shared silhouette placeholder. Pending records use that placeholder and show a verification note; it is not presented as a real car photograph. Verified photos are stored in `assets/images/verified-cars/`. Their `cars.json` records retain source-page links, creator/license credits, and `imageVerified: true`.

## Models pending a verified photo

- BMW 3 Series
- BMW X7
- Audi A8
- Audi e-tron
- Hyundai Venue
- Hyundai Grand i10 Nios
- Jeep Meridian
- Jeep Wagoneer
- Jeep Cherokee
- Suzuki Invicto
- MG Windsor EV
- Toyota Urban Cruiser
- Toyota Innova Crysta

## Audi Hatchback

`audi-05` is the Audi A3 Sportback. Its locally stored image is `assets/images/verified-cars/audi-05.jpg`, credited to Vauxford under CC BY-SA 4.0. The complete car and absence of visible people were visually checked. In the browser, the catalog card and details modal both loaded this image successfully and displayed its attribution.

## Gallery and hero

- The gallery now selects 12 verified car photos from the catalog and displays their model names and photo credits. All 12 loaded in the browser.
- The about-section showroom silhouette was replaced with a verified BMW i5 indoor-display photo; its alt text identifies the car rather than implying it is Carrio Motors' own showroom.
- The remaining legacy gallery silhouette files are still on disk but are no longer referenced by the live gallery.
- Hero poster: `assets/images/verified-cars/audi-05.jpg`.
- Hero video source: `assets/videos/hero-video.mp4`.
- Playback check: **playing** in the browser (1280×720; `readyState` 4 and playback time advancing).
- Showroom requirement: **not met**. The current video is an illustrated car animation, not genuine multi-car showroom footage. No replacement was installed, and the existing playable video is retained rather than substituted with noncompliant road/show footage.

## Functional checks

- `cars.json`, `warranty.json`, and `finance.json` parse; the warranty and finance grids each render 8 entries.
- `node --check script.js` passes.
- Browser check: 96 catalog cards, 16 performance cards, no broken catalog/performance images, and all 13 pending catalog records show the verification note.
- The Audi A3 Sportback card/modal, the 12 gallery images, and hero video were checked in the browser.
