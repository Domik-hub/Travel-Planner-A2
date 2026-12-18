# Travel Planner · Assignment 2

Web Technologies 2 · Variant 6 · Dyussenbay Damir · SE-2523

Track trips by country, date, budget and status. Use the separate A1 calculator to estimate fuel and toll costs.

## Run

Use Node.js 24+. Extract the entire ZIP and open the folder with package.json, student.json and server.js. On Windows PowerShell you can use npm.cmd in place of npm.

```sh
npm ci
npm test
npm start
```

Open [localhost:3000](http://localhost:3000). Set PORT in the shell to change ports. Use `npm run dev` for watch mode. Only Express 5 and EJS are runtime dependencies. Supertest is for tests.

## Variant 6 · Trip

The main resource follows **01_Domain_Variants.docx**, variant 6. All six fields are required. The code uses ISO 3166-1 alpha-2 for country and the same currency as the A1 calculator.

| Field | Example | Rule |
|---|---|---|
| title | Mountain weekend | 1–200 characters after trimming |
| country | KZ | One of 249 uppercase two-letter codes from the local iso-codes list in lib/countries.json |
| startDate | 2027-07-10 | Valid YYYY-MM-DD date |
| endDate | 2027-07-11 | Valid date on or after departure |
| budget | 40000 | Number ≥ 0 in KZT |
| status | planned | planned, ongoing or done |

**Business rule.** In services/trips.service.js, checkDates rejects an early return before writing anything. The error handler shows the form with the original input and HTTP 400. Same-day travel is valid.

Ten example records in data/trips.json include UUIDs, createdAt, updatedAt and the author's name in the first title. The server generates metadata and keeps id and createdAt on update. Each repository queues writes and renames a temporary file. Run one process per data directory.

**Student ID pending.** The A1 student.json confirms the name and group only. Add the verified number as a string under `studentId` in student.json and restart the server. The shared footer, including on About, reads it automatically.

## Separate A1 calculator

Trip creation needs no driving inputs. The calculator stores its own history in data/history.json.

| A1 field | Unit | Inclusive range |
|---|---|---|
|distance|km|0.01–100000|
|consumption|L/100 km|0.01–200|
|fuelPrice|KZT/L|0.01–100000|
|passengers|people, integer|1–100|
|tolls|KZT|0–10000000|

At 250 km, 8 L/100 km and 200 KZT/L, 20 L costs 4,000 KZT. With 1,000 KZT tolls, four people pay 1,250 KZT each.

## Pages

|Method|Path|Behavior|
|---|---|---|
|GET|/|200 home and navigation|
|GET|/about|200 author and domain|
|GET|/trips|200 list, 400 invalid filters|
|GET|/trips/new|200 blank form|
|POST|/trips|303 details or 400 with values and errors|
|GET|/trips/:id|200 details or 404|
|GET|/trips/:id/edit|200 populated form or 404|
|POST|/trips/:id|303 details, 400 or 404|
|POST|/trips/:id/delete|Browser confirmation, 303 list or 404|
|GET|/calculator|200 form or result with A1 query, 400 invalid query|
|POST|/calculate|200 A1 calculation or 400|
|GET|/history|200 last ten calculations|

Trip writes redirect with a feedback message. Try [/trips?q=a&status=planned&sort=budget&order=desc&page=1&limit=2](http://localhost:3000/trips?q=a&status=planned&sort=budget&order=desc&page=1&limit=2). Search ignores case across title and country code. Sort by startDate (default), endDate, title, country or budget in asc (default) or desc order. Pages start at 1 and show 4 trips by default (limit 1–100).

## JSON

|Method|Path|Behavior|
|---|---|---|
|GET|/api/trips|200 full matching array with same search, filter and sort, 400 invalid options|
|GET|/api/trips/:id|200 object or 404 NotFound|
|GET|/api/calculate|200 input, result and calculatedAt or 400 field errors|
|GET|/api/history|200 newest first, limit 1–100, default 20 or 400|
|DELETE|/api/history|204 clear A1 calculation history|

[Try the calculator](http://localhost:3000/api/calculate?distance=250&consumption=8&fuelPrice=200&passengers=4&tolls=1000). Successful calculator submissions, including GET calculations, append to A1 history. Trip reads never change history. The only history deletion endpoint is the legacy A1 operation.

## Walkthrough and evidence

The tests use temporary files so local edits do not affect them. The 29 tests include 17 Supertest scenarios. Routes select middleware and controllers. HTML and JSON reads share controllers and services. Services apply domain rules and repositories own file access. See [defense notes](DEFENSE.md).

### Filtered list
![Sorted trips and pagination](screenshots/a2-list.png)
### Invalid return date
![Form with saved input and date feedback](screenshots/a2-errors.png)
### Trip details
![Trip fields and budget](screenshots/a2-details.png)
### Unknown path
![404 response](screenshots/a2-404.png)
### Escaping
The safe substitute for the assignment's script example uses harmless `<b>Mountain route</b>`. Chromium showed the literal title and found no nested bold element or script node. Supertest checks encoded HTML. No executable payload was submitted.
![Literal markup displayed as text](screenshots/a2-escaped.png)
