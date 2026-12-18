const router = require('express').Router()
const calculator = require('../controllers/calculator.controller')
const validate = require('../middlewares/validate')
const { costs } = require('../lib/schema')

router.get('/calculator', calculator.prepare, validate(costs), calculator.calculate)
router.post('/calculate', calculator.prepare, validate(costs), calculator.calculate)
router.get('/history', calculator.history)

module.exports = router
