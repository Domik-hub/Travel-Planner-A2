const express = require('express')
const path = require('node:path')
const createTripRepository = require('./models/trips.repository')
const createTripService = require('./services/trips.service')
const { createStorage } = require('./models/history.repository')
const createCalculatorService = require('./services/calculator.service')

function createApp(options = {}) {
  const app = express()
  const tripsFile = options.tripsFile || path.join(__dirname, 'data/trips.json')
  const historyFile = options.historyFile || path.join(__dirname, 'data/history.json')

  app.locals.trips = createTripService(createTripRepository(tripsFile))
  app.locals.calc = createCalculatorService(createStorage(historyFile))
  app.locals.log = options.log || console.log
  app.locals.schema = require('./lib/schema')
  app.locals.student = require('./student.json')
  app.locals.money = amount => amount.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' KZT'

  app.set('views', path.join(__dirname, 'views'))
  app.set('view engine', 'ejs')
  app.use(express.urlencoded({ extended: false, limit: '10kb' }))
  app.use(express.json({ limit: '10kb' }))
  app.use(express.static(path.join(__dirname, 'public')))
  app.use(require('./middlewares/logger'))
  app.use('/', require('./routes/pages.routes'))
  app.use('/trips', require('./routes/trips.routes'))
  app.use('/api', require('./routes/api.routes'))
  app.use('/', require('./routes/calculator.routes'))
  app.use(require('./middlewares/not-found'))
  app.use(require('./middlewares/error-handler'))
  return app
}
module.exports = createApp()
module.exports.createApp = createApp
