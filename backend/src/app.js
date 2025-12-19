// src/app.js (Обновлено)
require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Подключение маршрутов
const airportRoutes = require('./routes/airport.routes');


app.use(express.json());

// Базовый маршрут для проверки работоспособности
app.get('/', (req, res) => {
    res.status(200).json({ message: "Flight Booking Backend API is running"})
});

app.use('/api/v1/airports', airportRoutes);

app.use((req, res, next) => {
    res.status(404).json({ message: 'Resource not found'})
})

app.use((req, res, next) => {
    res.status(500).json({ message: 'Invalid error'})
})

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});