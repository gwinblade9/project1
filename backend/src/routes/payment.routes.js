const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middleware/auth.middleware');
const webhookMiddleware = require('../middleware/payment.middleware');

// Защищенные маршруты (требуют аутентификации)
router.post('/create-intent', authMiddleware, paymentController.createPaymentIntent);
router.post('/confirm', authMiddleware, paymentController.confirmPayment);
router.post('/refund', authMiddleware, paymentController.requestRefund);
router.get('/status/:paymentIntentId', authMiddleware, paymentController.getPaymentStatus);

// Вебхук Stripe (не требует аутентификации, но проверяет сигнатуру)
router.post('/webhook', 
  webhookMiddleware.rawBodyParser,
  webhookMiddleware.verifyStripeSignature,
  paymentController.handleWebhook
);

module.exports = router;