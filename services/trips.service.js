const { randomUUID } = require('node:crypto')
const { trips } = require('../lib/schema')

const sorts = ['startDate', 'endDate', 'budget', 'title', 'country']

function invalid(message, errors) {
  const error = new Error(message)
  error.kind = 'invalid'
  error.errors = errors
  throw error
}

function checkDates(trip) {
  if (trip.endDate < trip.startDate) {
    invalid('Check the travel dates.', { endDate: 'Return cannot precede departure.' })
  }
}

function positiveInteger(value, max) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > max) invalid('Invalid page or limit.')
  return Number(value)
}

function readFilters(query) {
  for (const value of Object.values(query)) {
    if (typeof value !== 'string') invalid('Use each filter once.')
  }
  const { q = '', status = '', sort = 'startDate', order = 'asc' } = query
  if (!sorts.includes(sort)) invalid('Unknown sort field.')
  if (order !== 'asc' && order !== 'desc') invalid('Order must be asc or desc.')
  if (status && !trips.status.options.includes(status)) invalid('Unknown trip status.')

  const page = positiveInteger(query.page ?? '1', 1000000)
  const limit = positiveInteger(query.limit ?? '4', 100)
  return { q, status, sort, order, page, limit }
}

function createTripService(repository) {
  async function list(query, paginate) {
    const filters = readFilters(query)
    const { q, status, sort, order, page, limit } = filters
    const term = q.trim().toLowerCase()
    const all = await repository.list()
    const matches = all.filter(trip => {
      if (status && trip.status !== status) return false
      return trip.title.toLowerCase().includes(term) || trip.country.toLowerCase().includes(term)
    })

    matches.sort((a, b) => {
      if (sort === 'budget') return a.budget - b.budget
      return a[sort].localeCompare(b[sort])
    })
    if (order === 'desc') matches.reverse()

    const offset = (page - 1) * limit
    const rows = paginate ? matches.slice(offset, offset + limit) : matches
    return { rows, total: matches.length, filters }
  }

  async function find(id) {
    const rows = await repository.list()
    return rows.find(trip => trip.id === id)
  }

  function create(data) {
    checkDates(data)
    const now = new Date().toISOString()
    return repository.insert({ ...data, id: randomUUID(), createdAt: now, updatedAt: now })
  }

  function update(id, data) {
    checkDates(data)
    return repository.replace(id, { ...data, updatedAt: new Date().toISOString() })
  }

  return { list, find, create, update, remove: repository.remove, sorts }
}

module.exports = createTripService
