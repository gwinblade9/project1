// src/controllers/airport.controller.js
const airportService = require('../services/airport.service');

/**
* GET /api/v1/airports
* Получить список всех аэропортов.
*/
async function getAirports(req, res) {
    try {
        const airports = await airportService.getAllAirports();
        res.status(200).json(airports)
    } catch (error) {
        console.error("Error fetching airports: ", error);
        res.status(500).json({ message: "Interval server error"})
    }
}

/**
* GET /api/v1/airports/:identifier
* Получить детали аэропорта по ID или коду IATA.
*/

async function getAirportByIdentifier(req, res) {
    try {
        const { id } = req.params;
        const airport = await airportService.getAirportDetails(id);

        if (!airport) {
            return res.status(404).json({ message: "Airport not found"});
        }

        return res.status(200).json(airport);
    } catch(error) {
        console.error("Error fetching airport details: ", error);
        res.status(500).json({ message: "Interval server error"});
    }
}

module.exports = {
    getAirports,
    getAirportByIdentifier,
};