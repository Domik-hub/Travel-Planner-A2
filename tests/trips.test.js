const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const request = require('supertest')
const { createApp } = require('../app')
const { randomUUID } = require('node:crypto')

const sample = {
  id: randomUUID(), title: 'Day trip with Damir', country: 'KZ',
  startDate: '2027-06-01', endDate: '2027-06-01', budget: 12000, status: 'done',
  createdAt: '2026-05-01T10:00:00.000Z', updatedAt: '2026-05-01T10:00:00.000Z'
}
const seed = [
  sample,
  { ...sample, id: randomUUID(), title: 'Astana', status: 'planned', budget: 5000 },
  { ...sample, id: randomUUID(), title: 'Osaka', country: 'JP', status: 'planned', budget: 120000 },
  { ...sample, id: randomUUID(), title: 'Almaty', status: 'planned', budget: 8000 }
]

async function fixture(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'trip-test-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const tripsFile = path.join(dir, 'trips.json')
  await fs.writeFile(tripsFile, JSON.stringify(seed))
  return request(createApp({ tripsFile, historyFile: path.join(dir,'history.json'), log() {} }))
}

test('API search includes title without case sensitivity', async t => {
  const api = await fixture(t)
  await api.get('/api/trips?q=dAMIR').expect(200, [sample])
})
test('filter and sort numeric budgets descending', async t => {
  const api = await fixture(t)
  await api.get('/api/trips?status=planned&sort=budget&order=desc')
    .expect(200, seed.filter(x => x.status === 'planned').sort((a,b) => b.budget-a.budget))
})
test('reject bad query options', async t => {
  const api = await fixture(t)
  for (const q of ['sort=id','order=random','status=Unknown','page=0','limit=101','sort=title&sort=budget'])
    await api.get('/api/trips?' + q).expect(400).expect('Content-Type', /json/)
})
test('load a trip by UUID', async t => {
  const api = await fixture(t)
  await api.get('/api/trips/' + sample.id).expect(200, sample)
})
test('missing IDs and unknown API paths use JSON errors', async t => {
  const api = await fixture(t)
  for (const url of ['/api/trips/missing','/api/unknown']) {
    const res = await api.get(url).expect(404)
    assert.equal(res.body.error, 'NotFound')
    assert.ok(res.body.message)
  }
})
test('calculator returns split cost', async t => {
  const api = await fixture(t)
  const res = await api.get('/api/calculate?distance=100&consumption=8&fuelPrice=200&passengers=2&tolls=0').expect(200)
  assert.equal(res.body.result.costPerPassenger,800)
  await api.get('/api/calculate').expect(400)
})
test('both writes report multiple typed errors without changing saved data', async t => {
  const api = await fixture(t)
  for (const route of ['/trips','/trips/' + sample.id]) {
    const res = await api.post(route).type('form').send({ ...sample, title:' ', country:'ZZ',
      startDate:'2027-02-29', status:'unknown', budget:-1 }).expect(400)
    for (const key of ['title','country','startDate','status','budget'])
      assert.ok(res.text.includes(key + '-error'))
    assert.match(res.text,/value="2027-06-01"/)
  }
  await api.get('/api/trips').expect(200,seed)
})
test('date relation returns inline feedback', async t => {
  const api = await fixture(t)
  await api.post('/trips').send({ ...sample, endDate:'2025-01-01' }).expect(400,/cannot precede/)
})
test('pagination carries active filters', async t => {
  const api = await fixture(t)
  const res = await api.get('/trips?q=a&status=planned&sort=title&order=desc&limit=1&page=2').expect(200)
  for (const page of [1,3])
    assert.ok(res.text.includes('q=a&amp;status=planned&amp;sort=title&amp;order=desc&amp;page='+page+'&amp;limit=1'))
})
test('PRG, escaped harmless markup, edit and delete', async t => {
  const api = await fixture(t)
  const create = await api.post('/trips').type('form').send({ ...sample,title:'<b>Lake</b>' }).expect(303)
  const url = create.headers.location.split('?')[0]
  assert.notEqual(url, '/trips/' + sample.id)
  const show = await api.get(create.headers.location).expect(200)
  assert.match(show.text,/&lt;b&gt;Lake&lt;\/b&gt;/)
  assert.doesNotMatch(show.text,/<b>Lake|<script\b/i)
  await api.get(url+'/edit').expect(200,/&lt;b&gt;Lake/)
  await api.post(url).send({ ...sample, title:'New lake' }).expect(303)
  const updated = await api.get('/api'+url).expect(200)
  assert.equal(updated.body.title,'New lake')
  await api.post(url+'/delete').expect(303)
  await api.get(url).expect(404)
})

test('country search is case insensitive', async t => {
  const api = await fixture(t)
  await api.get('/api/trips?q=jP').expect(200, [seed[2]])
})

test('same-day trip and zero budget need no calculator input', async t => {
  const api = await fixture(t)
  const fields = {
    title: 'Walk', country: 'KZ', startDate: '2028-02-29',
    endDate: '2028-02-29', budget: '0', status: 'ongoing'
  }
  const response = await api.post('/trips').type('form').send(fields).expect(303)
  const path = response.headers.location.split('?')[0]
  const { body } = await api.get('/api' + path).expect(200)
  assert.match(body.id, /^[a-f0-9-]{36}$/)
  assert.equal(body.createdAt, body.updatedAt)
  assert.ok(Number.isFinite(Date.parse(body.createdAt)))
  assert.deepEqual(body, {
    ...fields, budget: 0, id: body.id, createdAt: body.createdAt, updatedAt: body.updatedAt
  })
  await api.get('/api/history').expect(200, [])
})

test('update accepts decimals, protects identity and ignores unrelated fields', async t => {
  const api = await fixture(t)
  const path = '/trips/' + sample.id
  await api.post(path).type('form').send({
    ...sample, id: 'other', createdAt: 'yesterday', budget: '123.45', passengers: 4
  }).expect(303)
  const { body } = await api.get('/api' + path).expect(200)
  assert.equal(body.id, sample.id)
  assert.equal(body.createdAt, sample.createdAt)
  assert.notEqual(body.updatedAt, sample.updatedAt)
  assert.equal(body.budget, 123.45)
  assert.equal(body.passengers, undefined)
})

test('bad date range on edit keeps entered title and leaves record intact', async t => {
  const api = await fixture(t)
  const path = '/trips/' + sample.id
  await api.post(path).type('form').send({ ...sample, title: 'New plan', endDate: '2027-05-30' })
    .expect(400, /value="New plan"/)
  await api.get('/api' + path).expect(200, sample)
})

test('missing trip returns HTML 404 before form validation for every write', async t => {
  const api = await fixture(t)
  await api.get('/trips/new').expect(200, /Create trip/)
  await api.get('/trips/missing/edit').expect(404, /Page or trip not found/)
  await api.post('/trips/missing').expect(404)
  await api.post('/trips/missing/delete').expect(404)
})

test('validation collects missing, repeated and non-decimal fields', async t => {
  const api = await fixture(t)
  const response = await api.post('/trips').type('form').send({
    ...sample, title: '', country: ['KZ','JP'], budget: '0x10'
  }).expect(400)
  for (const field of ['title', 'country', 'budget']) assert.ok(response.text.includes(field + '-error'))
})

test('calculator integer validation is independent of Trip status', async t => {
  const api = await fixture(t)
  const response = await api.get('/api/calculate').query({
    distance: 10, consumption: 5, fuelPrice: 200, passengers: 1.5, tolls: 0
  }).expect(400)
  assert.deepEqual(Object.keys(response.body.details), ['passengers'])
  await api.get('/api/history').expect(200, [])
})
