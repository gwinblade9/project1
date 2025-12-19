const stripeService = require('./stripe.service');
const bookingService = require('./booking.service');
const ApiError = require('../utils/ApiError');

class PaymentService {
  /**
   * Инициализация оплаты бронирования
   */
  async initializeBookingPayment(bookingId, userId) {
    // 1. Получаем информацию о бронировании
    const booking = await bookingService.getBookingById(bookingId, userId);
    
    if (!booking) {
      throw new ApiError(404, 'Бронирование не найдено');
    }

    if (booking.status !== 'pending_payment') {
      throw new ApiError(400, 'Бронирование уже оплачено или отменено');
    }

    // 2. Создаем платеж в Stripe
    const metadata = {
      booking_id: bookingId,
      user_id: userId,
      flight_number: booking.flight_number,
      amount: booking.total_amount,
      passenger_count: booking.passenger_count,
    };

    const paymentIntent = await stripeService.createPaymentIntent(
      booking.total_amount,
      'usd',
      metadata
    );

    // 3. Сохраняем paymentIntentId в бронировании
    await bookingService.updateBookingPaymentIntent(bookingId, paymentIntent.paymentIntentId);

    return {
      clientSecret: paymentIntent.clientSecret,
      paymentIntentId: paymentIntent.paymentIntentId,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    };
  }

  /**
   * Подтверждение успешной оплаты
   */
  async confirmPayment(paymentIntentId) {
    // 1. Проверяем статус платежа в Stripe
    const paymentIntent = await stripeService.getPaymentIntent(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      throw new ApiError(400, `Платеж не завершен. Статус: ${paymentIntent.status}`);
    }

    // 2. Получаем bookingId из metadata
    const bookingId = paymentIntent.metadata.booking_id;
    
    if (!bookingId) {
      throw new ApiError(400, 'ID бронирования не найден в платеже');
    }

    // 3. Обновляем статус бронирования
    await bookingService.confirmBookingPayment(bookingId, paymentIntentId);

    // 4. Отправляем email подтверждения
    await this.sendPaymentConfirmationEmail(bookingId);

    return {
      success: true,
      bookingId,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      paymentDate: new Date(paymentIntent.created * 1000),
    };
  }

  /**
   * Обработка вебхука от Stripe
   */
  async handleStripeWebhook(event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        return await this.handlePaymentSuccess(event.data.object);
      
      case 'payment_intent.payment_failed':
        return await this.handlePaymentFailure(event.data.object);
      
      case 'charge.refunded':
        return await this.handleRefund(event.data.object);
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
        return null;
    }
  }

  async handlePaymentSuccess(paymentIntent) {
    try {
      const bookingId = paymentIntent.metadata.booking_id;
      await this.confirmPayment(paymentIntent.id);
      console.log(`Payment succeeded for booking ${bookingId}`);
    } catch (error) {
      console.error('Error handling payment success:', error);
    }
  }

  async handlePaymentFailure(paymentIntent) {
    try {
      const bookingId = paymentIntent.metadata.booking_id;
      await bookingService.cancelBookingDueToPaymentFailure(bookingId);
      console.log(`Payment failed for booking ${bookingId}`);
    } catch (error) {
      console.error('Error handling payment failure:', error);
    }
  }

  /**
   * Инициирование возврата средств
   */
  async initiateRefund(bookingId, userId, reason = 'cancellation') {
    // 1. Проверяем права пользователя
    const booking = await bookingService.getBookingById(bookingId, userId);
    
    if (!booking) {
      throw new ApiError(404, 'Бронирование не найдено');
    }

    if (booking.status !== 'confirmed') {
      throw new ApiError(400, 'Бронирование не может быть возвращено');
    }

    // 2. Проверяем, можно ли вернуть средства (например, до вылета)
    const flightDate = new Date(booking.flight_departure);
    const now = new Date();
    const hoursUntilFlight = (flightDate - now) / (1000 * 60 * 60);

    if (hoursUntilFlight < 24) {
      throw new ApiError(400, 'Возврат возможен только за 24 часа до вылета');
    }

    // 3. Создаем возврат в Stripe
    const refund = await stripeService.createRefund(
      booking.payment_intent_id,
      booking.total_amount,
      reason
    );

    // 4. Обновляем статус бронирования
    await bookingService.updateBookingStatus(bookingId, 'refunded');

    return {
      refundId: refund.id,
      amount: refund.amount / 100,
      status: refund.status,
      bookingId,
    };
  }

  /**
   * Отправка email подтверждения оплаты
   */
  async sendPaymentConfirmationEmail(bookingId) {
    // Здесь реализация отправки email
    // Например, через nodemailer или сервис отправки писем
    console.log(`Payment confirmation email sent for booking ${bookingId}`);
  }
}

module.exports = new PaymentService();