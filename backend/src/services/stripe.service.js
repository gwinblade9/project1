const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

class StripeService {
  /**
   * Создание платежного намерения
   */
  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Конвертируем в центы
        currency,
        metadata: {
          ...metadata,
          integration_check: 'accept_a_payment'
        },
        // Автоматическое подтверждение платежей
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount / 100, // Возвращаем в долларах
        currency: paymentIntent.currency,
        status: paymentIntent.status,
      };
    } catch (error) {
      console.error('Stripe Error:', error);
      throw new Error(`Ошибка создания платежа: ${error.message}`);
    }
  }

  /**
   * Получение информации о платеже
   */
  async getPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      console.error('Stripe Error:', error);
      throw new Error(`Ошибка получения платежа: ${error.message}`);
    }
  }

  /**
   * Возврат средств
   */
  async createRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    try {
      const refundParams = {
        payment_intent: paymentIntentId,
        reason,
      };

      if (amount) {
        refundParams.amount = Math.round(amount * 100);
      }

      const refund = await stripe.refunds.create(refundParams);
      return refund;
    } catch (error) {
      console.error('Stripe Error:', error);
      throw new Error(`Ошибка возврата средств: ${error.message}`);
    }
  }

  /**
   * Создание клиента Stripe
   */
  async createCustomer(email, name, phone = null) {
    try {
      const customer = await stripe.customers.create({
        email,
        name,
        phone,
        metadata: {
          created_at: new Date().toISOString(),
        },
      });

      return customer;
    } catch (error) {
      console.error('Stripe Error:', error);
      throw new Error(`Ошибка создания клиента: ${error.message}`);
    }
  }

  /**
   * Верификация сигнатуры вебхука
   */
  verifyWebhookSignature(payload, signature) {
    try {
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
      return event;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw new Error('Неверная сигнатура вебхука');
    }
  }
}

module.exports = new StripeService();