# Travelo → WorldMapPin

**A travel blogging platform where writers own their work and get paid by readers: tips, guide sales and ads, settled on the Hive blockchain.**

I founded Travelo in March 2025, raised ₹1L+ in early funding and built it end to end. **[WorldMapPin](https://worldmappin.com), the map nearly every Hive travel blogger pins their posts to, acquired it in August 2025.** This repo is the app, rebranded to WorldMapPin after the acquisition. I've built for the WorldMapPin team ever since.

[**Live app →**](https://travelo-henna.vercel.app) · signing in needs the [Hive Keychain](https://hive-keychain.com) extension

![Explore destinations: Leaflet map with a city panel for Tokyo](docs/screenshots/city-panel.jpg)

## Why I built it

Travel writers do some of the hardest content work on the internet: real trips, real photos, real advice. The platforms keep the money. On Hive a post belongs to the writer's own account, and readers can pay writers directly with no one taking a cut. Travelo turns that into a product travellers would actually use: a clean feed, destinations on a map, and one-click ways to pay the people who helped you plan a trip.

## What it does

| For readers | For writers | For the business |
|---|---|---|
| A feed of travel stories pulled live from Hive, with search and fast image loading | Write and publish posts with images to your own Hive account | **Self-serve ads:** Basic 10 HIVE / 24 h, Premium 25 HIVE / 72 h, Enterprise 50 HIVE / 7 days, paid on-chain with no invoicing |
| **Destinations:** a Leaflet map of 12 cities, each with details, posts, check-ins and photos | Earn three ways: Hive post rewards, reader tips, paid guides | **Guide marketplace** with prices in HIVE *(the catalogue here is sample data)* |
| **Tip a writer** in HIVE or HBD in one click, signed in Hive Keychain | | |

<table>
<tr>
<td><img src="docs/screenshots/home.jpg" alt="Home: search and navigation"></td>
<td><img src="docs/screenshots/destinations-map.jpg" alt="Destinations map with 12 cities"></td>
</tr>
</table>

## How it works

```
React (Vite) ──► api.hive.blog  condenser_api: posts by tag, profiles, discussions
      │
      └──► Hive Keychain extension ── signs posts, tips, ad and guide payments
                                       (keys never touch the app)
```

- **No backend and no database.** Hive is both the database and the payment rail, so the app is a static site on Vercel. It costs almost nothing to run, and every payment traces to an on-chain transaction.
- **No custody.** Every write or payment goes through `hive_keychain.requestTransfer` or a broadcast the user signs. The app never holds keys or funds, so there's no wallet to secure.
- **Built for travellers, not crypto people.** Sign-in is one Keychain click and prices are in plain amounts. The chain stays in the background.

## Tech

React 18 · Vite · Tailwind CSS · React Router · `@hiveio/hive-js` · Hive Keychain · React Leaflet / OpenStreetMap · Vercel

## Run it locally

```sh
git clone https://github.com/arice77/travelo && cd travelo
npm install
npm run dev
```

No environment variables needed: it reads from the public Hive API. Install Hive Keychain to sign in, publish and tip.

---

Built by [Abin Saji](https://github.com/arice77) · [@abinsaji4 on Hive](https://peakd.com/@abinsaji4)
