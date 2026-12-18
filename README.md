# Travel Planner

Road-trip cost calculator for Web Technologies 2, Assignment 1. Variant 6 · Travel Planner. Author: Dyussenbay Damir, group SE-2523.

## Run locally

### Getting started in VS Code

1. Open `lib/calculator.js`. The `calculateTrip` function takes the five numbers from the form and uses them to work out the cost of a trip.
2. Try the formula by hand. A 250 km trip at 8 L/100 km needs `250 × 8 / 100 = 20` litres of fuel. At 200 KZT per litre, fuel costs 4,000 KZT. Add 1,000 KZT in tolls and the total is 5,000 KZT, or 1,250 KZT each for four people.
3. Open `tests/calculator.test.js`. The first test uses the same five numbers. Each `assert.equal` line compares one result with the answer you worked out by hand.
4. Find `/calculate` in `server.js`. When you click **Calculate trip**, the server reads the form, checks the five fields, calculates the cost and saves the trip.

The **Screenshots** section below contains all four images. In VS Code, press **Ctrl+Shift+V** to preview this README with the images.

### Commands

Use Node.js 24 LTS or newer and npm. From the project directory:

```sh
npm install
npm test
npm start
```

Open [the calculator](http://localhost:3000). Use `npm run dev` for automatic restarts during development. The server reads `PORT` from the environment and defaults to 3000. For example, run `$env:PORT = '3010'` in PowerShell before starting it. The sample configuration is in `.env.example`.

## Try a calculation

A 250 km drive at 8 L/100 km needs 20 L of fuel. At 200 KZT/L, fuel costs 4,000 KZT. Add 1,000 KZT of one-way tolls and four people each pay 1,250 KZT. Under the same conditions, the return journey brings the total to 10,000 KZT.

| Input | Unit | Accepted range |
| --- | --- | --- |
| `distance` | km, one way | 0.01–100,000 |
| `consumption` | L/100 km | 0.01–200 |
| `fuelPrice` | KZT/L | 0.01–100,000 |
| `passengers` | people sharing the cost, including the driver if applicable | 1–100, whole numbers |
| `tolls` | KZT, one way | 0–10,000,000 |

Fuel needed = distance × consumption / 100. One-way cost = fuel needed × fuel price + tolls. Divide the one-way cost by the number of people for the individual share, or double it for a round trip. The result includes a text label for the presence of tolls.

## HTTP endpoints

| Method | Path | Response |
| --- | --- | --- |
| GET | `/` | 200 HTML form |
| GET | `/style.css` | 200 CSS |
| POST | `/calculate` | Send five URL-encoded fields. 200 HTML result, 400 form with all field errors, 413 above 10 KB, 415 for other media types |
| GET | `/api/calculate` | Send the same five query parameters. 200 JSON with input, result and calculation time, or 400 JSON with field errors |
| GET | `/api/history?limit=10` | 200 newest-first JSON array. Limit from 1 to 100, default 20. Invalid limits return 400 |
| DELETE | `/api/history` | Clear history and return 204 with an empty body |
| GET | `/history` | 200 HTML with the latest 10 calculations |
| GET | `/about` | 200 HTML with the author, group, variant and domain |

Unknown paths return 404. Unsupported methods on known paths return 405 with an `Allow` header. A storage error returns a generic 500 response and is logged on the server.

## Screenshots

**Form**

![Calculator form](screenshots/form.png)

**Result**

![Estimate of 5,000 KZT for a 250 km trip](screenshots/result.png)

**Validation error**

![HTTP 400 form preserving zero passengers and the other inputs](screenshots/validation.png)

**Postman request**

![Postman shows GET /api/calculate returning 200 OK, 20 L of fuel and a one-way cost of 5,000 KZT for four people](screenshots/postman.jpg)

Open a GET request in Postman and send the URL below with the server running on the default port.

```text
http://localhost:3000/api/calculate?distance=250&consumption=8&fuelPrice=200&passengers=4&tolls=1000
```

## Decisions

The formula lives in a pure function so the browser form, JSON API and tests all use the same calculation. The variant leaves numeric limits open, so the form and server share the bounds shown above. Calculations use full precision and formatting rounds values only on the result page. A promise queue serializes changes to `data/history.json`, and each update replaces the file atomically after writing a temporary copy. Each successful request through either calculation route adds exactly one record.

## Code walkthrough

Follow `POST /calculate` in `server.js`. The function `readBody` reads the form and `validate` checks each value. If the request contains zero passengers, the server returns HTTP 400 with the original values and an error. For valid input, `calculateTrip` computes the cost and `storage.append` saves the result.
