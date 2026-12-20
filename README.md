# gov-next

Server-rendered Next.js frontend for the **gov-wordpress** and **gov-drupal**
starters. One codebase reads either CMS and ships four switchable designs.
Pages are rendered on the server, so they work without JavaScript.

*Česky níže.*

## Designs

| `GOV_THEME` | For | Look |
|---|---|---|
| `civic-clear` | City or county site | Search and top services first, plain type, strong contrast |
| `destination` | Tourism and visitor site | Photo-style hero, warm colours, events and places first |
| `institutional` | Authority, university unit, nonprofit | Serif headings, lead story, editorial columns |
| `business-hub` | Economic development | Dark header, key figures, available sites first |

Open `/designs` to see all four side by side with the same content. Every
text colour is checked against its background for WCAG AA contrast in
`tests/themes.test.ts`.

## Content sources

| `GOV_SOURCE` | Reads |
|---|---|
| `demo` (default) | Built-in sample town, no CMS needed |
| `wordpress` | `wp-json/wp/v2/<type>` (meta `gov_<key>`), `wp-json/gov/v1/search`; sign-ups to `wp-json/gov/v1/subscribe` |
| `drupal` | JSON:API `jsonapi/node/<type>` (fields `field_<type>_<key>`), `api/gov/search`; sign-ups to `api/gov/subscribe` |

Both starters use the same content types and field keys (see
`src/lib/sections.ts`), so a section switched off in the CMS simply shows no
content here. Choose sections with `GOV_SECTIONS`. On Drupal, switch on the
core JSON:API module; detail pages use the node id.

Sections: news, events, services, departments, directory, meetings,
documents, bids, jobs, FAQ, places (tourism listings), sites (economic
development), plus the site-wide alert banner. For company sites: projects,
testimonials (shown only with the person's consent, also by direct link) and
pricing plans; the `business-hub` design puts them on the home page.

Languages: `GOV_LANGUAGES=en,es` serves `/` in English and `/es/…` in
Spanish, with a language switch in the header, `<html lang>`, hreflang links
in every page and in the sitemap, and Spanish interface texts, field labels
and dates. Content comes translated from the CMS: Drupal under `/es/jsonapi/…`
(gov_multilingual), WordPress with `?lang=es` (Polylang or WPML). The built-in
demo content is English only.

Email updates: a sign-up form in the footer (`GOV_NEWSLETTER=1`, on by default
for the demo) with a consent box; the CMS sends the confirmation email.

City features from closed RFPs, each switched on in the CMS (and listed in
`GOV_SECTIONS` if you choose sections):

| Section | CMS module | On the page |
|---|---|---|
| `/facilities` | gov-facilities / gov_facilities | Capacity, amenities, rates, hours, map (OpenStreetMap), booking form |
| `/programs` | gov-programs / gov_programs | Listed until the end date, registration form with a limit, "Add to my calendar" |
| `/boards` | gov-boards / gov_boards | Members, open seats, apply form, the board's recent meetings |
| `/give` | gov-donations / gov_donations | Progress bar and Donate link to an outside page (no payments here) |
| `/history` | gov-timeline / gov_timeline | Timeline ordered by year |
| Home slides | gov-slides / gov_slides | Accessible slides; `GOV_SLIDES=0` hides them, `GOV_SLIDES_AUTOPLAY=1` adds autoplay with Pause |

Also on every site:

- Forms from the CMS on facility, program and board pages (`/wp-json/gov/v1/forms/{id}`, `/api/gov/forms/{id}`): the CMS validates, routes to the right department and stores them. Works without JavaScript.
- Share links (email, Facebook, X, LinkedIn, Nextdoor) on every page, no social scripts. Social profiles in the footer with `GOV_SOCIAL`.
- RSS for every section at `/<section>/feed.xml`, calendar file at `/<section>/<item>/event.ics` for events, meetings and programs.
- Old addresses from the previous website: before a 404 the site asks the CMS redirect list (gov-redirects / gov_redirects) and sends the visitor on.
- `GOV_TRANSLATE=es,vi,zh-CN` adds a Translate button; Google Translate loads only when pressed.
- `GOV_GA_ID=G-…` adds GA4 behind a consent banner; nothing loads before Accept, advertising storage stays off.

## Run

```bash
cp .env.example .env.local   # set GOV_SOURCE, GOV_CMS_URL, GOV_THEME, GOV_SITE_NAME
npm install
npm run dev
```

`npm test` runs the unit tests, `npm run build` the production build
(standalone output for Docker or any Node host). CI builds the demo site and
checks that every page answers.

---

## Česky

Nové sekce z uzavřených zakázek měst: zařízení a pronájmy (`/facilities`), kurzy a programy (`/programs`), komise (`/boards`), dary (`/give`), historie (`/history`) a slidy na úvodní stránce. Dále formuláře z CMS, sdílení, RSS, kalendář .ics, přesměrování starých adres, tlačítko Translate a GA4 se souhlasem.

Vícejazyčnost: `GOV_LANGUAGES=en,es` přidá španělštinu na adresách `/es/…` s přepínačem jazyků; obsah se bere přeložený z WordPressu nebo Drupalu.

Next.js frontend (vykreslený na serveru) pro šablony gov-wordpress a
gov-drupal. Jeden kód čte WordPress i Drupal a má čtyři přepínatelné designy:

- `civic-clear`: web města nebo okresu, nahoře vyhledávání a nejčastější služby
- `destination`: turistický web, výrazný úvod, akce a místa
- `institutional`: úřad, univerzitní pracoviště, nezisková organizace
- `business-hub`: rozvoj podnikání, čísla a volné pozemky a budovy

Design se volí proměnnou `GOV_THEME`, zdroj obsahu `GOV_SOURCE`
(`demo`, `wordpress`, `drupal`). Všechny čtyři designy jsou vedle sebe na
stránce `/designs`.
