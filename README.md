# Garage: shortlist a car in five minutes

A car discovery site for India. Browse 47 models with ex-showroom prices, compare up to three side by side, see an estimated monthly cost, and save a shortlist you can share as a link.

> Screenshots: add `docs/home.png`, `docs/garage.png` and `docs/compare.png`, then link them here.

## What you can do

- **Browse.** Search and filter by brand, fuel, body type and price, and sort by price or name. Filters live in the address bar, so a filtered view can be shared.
- **Explore.** Each car has a detail page with specs, colours and photo credits. The home page has a rotating 3D model.
- **Compare.** Pick up to 3 cars and see specs side by side. The best number in each row is highlighted.
- **Estimate the monthly cost.** An EMI calculator (down payment, tenure, interest rate) on every car. It is an estimate: it uses the ex-showroom price and leaves out on-road costs.
- **Shortlist and share.** Heart the cars you like. They are saved in your browser, and "Copy share link" gives a link anyone can open.

## Tech

React 18, Vite 6, Tailwind CSS 3, React Router 7, three.js with react-three-fiber for the 3D car, Vitest for tests. It is a static site with no backend, deployed to GitHub Pages.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173/IndiWheels/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests once |
| `npm run lint` | Run ESLint |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages |

## Configuration

- **Branding.** Set the site name and the members link in `src/siteConfig.js`.
- **Data source.** By default cars come from `public/data/cars.json`. To use a real API, copy `.env.example` to `.env` and set `VITE_API_URL`. The API must answer `GET /cars` with a list of cars (or `{ "cars": [...] }`) and `GET /cars/:id` with one car, or a 404 if it does not exist. Nothing else in the app needs to change: every page loads data through `src/lib/carsService.js`.

## Project layout

```
src/
  components/   Pages and UI (HomePage, CarListing, CarDetail, ComparePage, ShortlistPage, ...)
  lib/
    carsService.js     the only place cars are loaded from (file or API)
    useCars.js         React hooks over the service, with loading, error and retry
    garageQuery.js     filters, sorting and filter <-> URL conversion
    emi.js             monthly cost maths
    shortlist.js       share-link helpers
    *Context.jsx       compare and shortlist state
    *.test.js          unit tests
public/
  data/cars.json       the catalogue
  models/              3D car model
  video/               hero video
  404.html             makes shared deep links work on GitHub Pages
```

## Data

Prices are India ex-showroom starting prices from each manufacturer's own site. Specs come from the official India page or brochure for the base variant. Photos are Wikimedia Commons files with the licence and author stored in `cars.json` and shown on the detail page. See [DATA_SOURCES.md](DATA_SOURCES.md) for every source and the date it was checked.

Prices change often and on-road prices are higher (tax, RTO, insurance), so treat everything here as a guide, not a quote.

## Deploying

`npm run deploy` publishes to GitHub Pages. The app is served under `/IndiWheels/` (set in `vite.config.js` and `src/App.jsx`). If you rename the repository, change both. `public/404.html` and the small script in `index.html` redirect deep links such as `/IndiWheels/shortlist?cars=...` to the app, because GitHub Pages has no server routing.

## Tests

`npm test` covers the data service (file and API modes, errors, retry, caching), the filters and sorting, the URL conversion, the EMI maths and the share-link helpers.
