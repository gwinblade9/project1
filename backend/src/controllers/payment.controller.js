const paymentService = require('../services/payment.service');

class PaymentController {
  /**
   * POST /api/v1/payment/create-intent
   * Создание платежного намерения для бронирования
   */
  async createPaymentIntent(req, res, next) {
    try {
      const { bookingId } = req.body;
      const userId = req.user.id;

      const paymentData = await paymentService.initializeBookingPayment(bookingId, userId);

      res.status(200).json({
        success: true,
        data: paymentData,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/payment/confirm
   * Подтверждение успешной оплаты
   */
  async confirmPayment(req, res, next) {
    try {
      const { paymentIntentId } = req.body;

      const result = await paymentService.confirmPayment(paymentIntentId);

      res.status(200).json({
        success: true,
        message: 'Платеж успешно подтвержден',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/payment/refund
   * Запрос на возврат средств
   */
  async requestRefund(req, res, next) {
    try {
      const { bookingId, reason } = req.body;
      const userId = req.user.id;

      const refund = await paymentService.initiateRefund(bookingId, userId, reason);

      res.status(200).json({
        success: true,
        message: 'Запрос на возврат средств успешно создан',
        data: refund,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/payment/webhook
   * Вебхук для обработки событий от Stripe
   */
  async handleWebhook(req, res, next) {
    try {
      const signature = req.headers['stripe-signature'];
      const payload = req.body;

      const event = await paymentService.handleStripeWebhook(payload, signature);

      res.json({ received: true });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/payment/status/:paymentIntentId
   * Проверка статуса платежа
   */
  async getPaymentStatus(req, res, next) {
    try {
      const { paymentIntentId } = req.params;

      const stripeService = require('../services/stripe.service');
      const paymentIntent = await stripeService.getPaymentIntent(paymentIntentId);

      res.status(200).json({
        success: true,
        data: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount / 100,
          currency: paymentIntent.currency,
          created: new Date(paymentIntent.created * 1000),
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PaymentController();