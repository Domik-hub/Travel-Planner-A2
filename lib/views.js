const student = require('../student.json');

function escape(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function page(title, body) {
  return `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} | Travel Planner</title>
    <link rel="stylesheet" href="/style.css">
  </head>
  <body>
    <main>${body}</main>
    <footer>
      <a href="/">Calculator</a> · <a href="/history">History</a> · <a href="/about">About</a>
      <p>${escape(student.fullName)} · ${escape(student.group)}</p>
    </footer>
  </body>
  </html>`;
}

function form(html, raw = {}, errors = {}) {
  const slots = {};
  for (const name of ['distance', 'consumption', 'fuelPrice', 'passengers', 'tolls']) {
    const value = raw[name] ?? '';
    const type = Number.isFinite(Number(value)) ? 'number' : 'text';
    slots[name] = `type="${type}" value="${escape(value)}"`;
    slots[name + 'Error'] = '';

    if (errors[name]) {
      slots[name] += ` aria-invalid="true" aria-describedby="${name}-error"`;
      slots[name + 'Error'] = `<small id="${name}-error">${escape(errors[name])}</small>`;
    }
  }
  const filled = html.replace(/{{(\w+)}}/g, (_, key) => slots[key]);
  return page('Calculator', filled);
}

function money(value) {
  return value.toLocaleString('en', { maximumFractionDigits: 2 }) + ' KZT';
}

function result({ input, result }) {
  const fuel = result.fuelLitres.toLocaleString('en', { maximumFractionDigits: 6 });
  return page('Result', `<h1>Trip cost</h1>
    <section>
      <h2>${money(result.totalCost)} one way</h2>
      <p>${input.distance} km · ${input.consumption} L/100 km · ${input.fuelPrice} KZT/L</p>
      <p>${input.passengers} passengers · Tolls: ${money(input.tolls)} ·
        <strong class="${input.tolls ? 'tolls' : ''}">${result.category}</strong></p>
      <p>Fuel needed: ${fuel} L</p>
      <p>Per person: ${money(result.costPerPassenger)}</p>
      <p>Round trip: ${money(result.roundTripCost)}</p>
      <a href="/">Calculate again</a> · <a href="/history">Last 10 calculations</a>
    </section>`);
}

function history(rows) {
  let items = '';
  for (const row of rows) {
    const date = new Date(row.createdAt).toUTCString();
    items += `<li>${date} · ${escape(row.input.distance)} km · ${money(row.result.totalCost)}</li>`;
  }
  return page('History', `<h1>Last 10 calculations</h1>
    <section>${items ? '<ol>' + items + '</ol>' : 'No trips yet.'}</section>`);
}

function about() {
  return page('About', '<h1>Travel Planner</h1><section>Web Technologies 2 · Assignment 1 · Variant 6</section>');
}

module.exports = { page, form, result, history, about };
