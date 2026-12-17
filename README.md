# Sweety

A small web app for people with diabetes. Record up to four blood glucose readings a day, and see daily and monthly reports.

Built with Node.js, Express, PostgreSQL and React.

![The daily log](docs/screenshots/log.png)

## Features

- Sign up, log in and log out. Each user sees only their own readings.
- Add, edit and delete readings for four slots a day: morning (fasting), after breakfast, after lunch and after dinner.
- Clear messages when a value, date or slot is not allowed.
- Daily, month-to-date and previous-month reports with the highest, lowest and average reading.

- The week at a glance in the log, averages by time of day in the reports, and a history with one row per day.

Bonus tasks: pagination, a month chart, Docker, and tests for the reading form.

## Getting started

You need Node.js 20.12 or newer, and Docker (or your own PostgreSQL 14+).

```sh
npm install
cp .env.example .env      # then set JWT_SECRET
npm run db:up             # starts PostgreSQL in Docker
npm run db:migrate        # creates the tables
npm run db:seed           # adds the demo user
npm run dev               # starts the API and the client
```

Open http://localhost:5173 and log in as `demo@sweety.app` with the password `demo1234`.

**Using your own PostgreSQL?** Create a database, put its address in `DATABASE_URL` and skip `db:up`.

**Seeding** again replaces the demo user's readings with fresh ones that end today. Other accounts are left alone.

### Running the server and client separately

```sh
npm run dev:server        # http://localhost:5050
npm run dev:client        # http://localhost:5173
```

### Running everything in Docker

```sh
cp .env.example .env      # then set JWT_SECRET
docker compose up --build
docker compose exec app node server/db/seed.js    # optional demo user
```

Open http://localhost:5050.

## Tests

PostgreSQL must be running.

```sh
npm test                  # everything
npm test -w server        # API only
npm test -w client        # reading form, date picker and log page
```

The API tests run against a real database, named in `TEST_DATABASE_URL`. It is created for you and wiped on every run, so its name has to end in `_test`.

## Environment variables

| Variable            | What it is for                                               |
| ------------------- | ------------------------------------------------------------ |
| `DATABASE_URL`      | The PostgreSQL database                                      |
| `TEST_DATABASE_URL` | The database the API tests use                               |
| `API_PORT`          | The port the API listens on. Defaults to 5050                |
| `JWT_SECRET`        | Signs the login cookie. Use a long random string             |
| `COOKIE_SECURE`     | Set to `true` when the app is served over HTTPS              |

## Project layout

```
server/
  db/            schema, migrate and seed scripts
  src/routes/    reads the request, sends the response
  src/services/  rules that need the database, and the queries
  src/validation.js, src/dates.js   rules that do not
  tests/
client/
  src/pages/       one file per screen
  src/components/  shared pieces, such as the day wheel and the reading form
  src/lib/         API calls, dates and validation
  src/styles/      design tokens first, then components
```

## API

The readings and reports routes need the session cookie.

| Method and path                  | What it does                                              |
| -------------------------------- | --------------------------------------------------------- |
| `POST /api/auth/register`        | Creates an account and logs in                            |
| `POST /api/auth/login`           | Logs in                                                   |
| `POST /api/auth/logout`          | Logs out                                                  |
| `GET /api/auth/me`               | The current user, or `null` when logged out               |
| `GET /api/readings?page=1&limit=20` | Readings, newest first                                 |
| `POST /api/readings`             | Adds `{ date, slot, value }`                              |
| `PUT /api/readings/:id`          | Replaces a reading                                        |
| `DELETE /api/readings/:id`       | Deletes a reading                                         |
| `GET /api/reports/:type?date=2026-10-15` | `daily`, `month-to-date` or `monthly`             |

Errors look like this. `fields` is there when a form field is at fault:

```json
{ "error": { "message": "Date cannot be in the future.", "fields": { "date": "Date cannot be in the future." } } }
```

## Notes

### Assumptions

- **"Monthly" is the month before the selected date**, as in the brief. The app labels it "Previous month".
- **"Today" is the user's today.** The browser sends its time zone, so someone in India can add a morning reading while it is still yesterday in UTC. A made-up time zone could move the limit by a day at most.
- **On a full day, the "only 4 readings" message wins** over the "already have a reading" one, as both would be true.
- **The database has the final say.** A unique constraint on user, date and slot stops duplicates even when two requests arrive together. With four slots, it also limits a day to four readings.
- **Values are in mg/dl only**, and the app does not say whether a value is good or bad. Target ranges differ from person to person and should come from a doctor.

### Design decisions

- The session is a JWT in an `httpOnly` cookie, so scripts on the page cannot read it.
- Validation runs in the browser for quick feedback and again in the API, which is the one that counts.
- A report loads the readings in its range and adds them up in JavaScript. That is at most 124 rows, and the chart needs them anyway.
- Motion uses GSAP and is set up in one place, `client/src/lib/motion.js`. With "reduce motion" switched on in the system settings, nothing moves.
- The logo is alive: `Sweety.jsx` is one small SVG that looks at what matters, such as the next empty slot, and reacts to the form. Only one is lively on a page. The one in the header keeps still until you point at it.
- The glass (`Glass.jsx`) bends what is behind it with an SVG filter, which only Chromium browsers support. Phones, Safari and Firefox show frosted glass instead.

- The orange tint in the tables shows how high a value is compared with the others. It does not judge the value.
- Pages keep their last answer and refresh it in the background (`useApi.js`), so moving between them does not flash a loading message. The answers are dropped when the user logs out.
- The date picker is our own, because the browser's calendar cannot be styled. It works with the arrow, Page Up/Down, Home, End and Escape keys.
- Speed: the production build scores 100 in every Lighthouse category on the desktop. On a simulated slow phone the landing page scores about 94 to 98 for performance and the other pages 99 to 100.

### With more time

- Password reset and email verification.
- A way to end sessions early. Logging out clears the cookie, but a copied token would work until it expires after 7 days.
- Versioned migrations. One repeatable schema file is enough until the first change to a live table.
- Browser tests for the main flows, and running all tests on every push.
- Personal target ranges, export to PDF or CSV for a doctor's visit, and the doctor role.

## Screenshots

| | |
| --- | --- |
| ![Log](docs/screenshots/log.png) | ![From a day to a month](docs/screenshots/landing-month.png) |
| ![Landing page](docs/screenshots/landing.png) | ![Previous month report](docs/screenshots/report-monthly.png) |
| ![Validation message](docs/screenshots/validation.png) | ![Daily report](docs/screenshots/report-daily.png) |
| ![Empty report](docs/screenshots/report-empty.png) | ![History](docs/screenshots/history.png) |
| ![Sign up](docs/screenshots/register.png) | ![On a phone](docs/screenshots/mobile.png) |

## Credits

The fruit photos are CC0 (no attribution needed), found through [Openverse](https://openverse.org) and cut out from their backgrounds:
[limes](https://www.rawpixel.com/image/5902060/photo-image-public-domain-green-fruit),
[orange slice](https://www.rawpixel.com/image/5905088/photo-image-background-public-domain-fruit),
[oranges](https://www.rawpixel.com/image/5966200/citrus-and-citrus-slices) and
[yellow oranges](https://www.rawpixel.com/image/5966173/ripe-orange-with-leaves).
The oranges at the bottom of the landing page were enlarged with ESRGAN.

Typefaces: [Fredoka](https://fonts.google.com/specimen/Fredoka) and [Lexend](https://fonts.google.com/specimen/Lexend), both under the SIL Open Font License.
