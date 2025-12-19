const db = require('../config/db.config');
const ApiError = require('../utils/ApiError');

async function createBooking(bookingData, userId) {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // 1. Проверка доступности мест
    const seatCheck = await client.query(
      'SELECT available_seats FROM schedules WHERE id = $1',
      [bookingData.flightId]
    );
    
    if (seatCheck.rows[0].available_seats < bookingData.passengers.length) {
      throw new ApiError(400, 'Недостаточно свободных мест');
    }
    
    // 2. Создание бронирования
    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, total_amount, status, contact_email, contact_phone, special_requests)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        userId,
        bookingData.totalAmount,
        'confirmed',
        bookingData.contactEmail,
        bookingData.contactPhone,
        bookingData.specialRequests
      ]
    );
    
    const bookingId = bookingResult.rows[0].id;
    
    // 3. Создание билетов для каждого пассажира
    for (const passenger of bookingData.passengers) {
      // Создание записи пассажира
      const passengerResult = await client.query(
        `INSERT INTO passengers (first_name, last_name, passport_number, birth_date)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [
          passenger.firstName,
          passenger.lastName,
          passenger.passportNumber,
          passenger.birthDate
        ]
      );
      
      const passengerId = passengerResult.rows[0].id;
      
      // Создание билета
      await client.query(
        `INSERT INTO tickets (booking_id, schedule_id, passenger_id, seat_number, class, price)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          bookingId,
          bookingData.flightId,
          passengerId,
          generateSeatNumber(),
          bookingData.flightClass,
          bookingData.ticketPrice
        ]
      );
    }
    
    // 4. Обновление количества доступных мест
    await client.query(
      'UPDATE schedules SET available_seats = available_seats - $1 WHERE id = $2',
      [bookingData.passengers.length, bookingData.flightId]
    );
    
    // 5. Применение промокода если есть
    if (bookingData.promoCode) {
      await applyPromoCode(client, bookingData.promoCode, bookingId);
    }
    
    await client.query('COMMIT');
    
    return {
      bookingId,
      status: 'confirmed',
      message: 'Бронирование успешно создано'
    };
    
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

function generateSeatNumber() {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const row = rows[Math.floor(Math.random() * rows.length)];
  const number = Math.floor(Math.random() * 30) + 1;
  return `${row}${number}`;
}