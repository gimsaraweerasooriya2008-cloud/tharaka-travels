# THARAKA TRAVELS Frontend

React + Vite + Tailwind CSS frontend inspired by the supplied THARAKA TRAVELS homepage and wireframe.

## Requirements
- Node.js 20.19+ (or a current supported Node.js release)
- npm

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Structure
```text
src/
  assets/                  # supplied hero and destination assets
  components/
    booking/BookingWidget.jsx
    home/                   # independent homepage sections
    layout/                 # header and footer
  data/siteData.js          # sample route, vehicle, destination, package data
  pages/                    # vehicle selection, booking and confirmation flows
  App.jsx
  index.css                 # Tailwind import and theme tokens only
```

All page styling uses Tailwind utility classes in JSX. There are no separate component CSS files. Booking and confirmation currently demonstrate frontend state only; connect the form handlers to the Laravel REST API before production use. Starting prices and review cards are illustrative content and should be replaced with verified business data.
