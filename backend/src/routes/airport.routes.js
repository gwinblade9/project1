// src/routes/airport.routes.js
const express = require('express');
const airportController = require('../controllers/aiprort.controller');
const router = express.Router();

// Маршрут для получения всех аэропортов
router.get('/', airportController.getAirports);
// Маршрут для получения аэропорта по ID или коду IATA
router.get('/:identifier', airportController.getAirportByIdentifier);

module.exports = router;