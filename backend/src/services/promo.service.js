async function validatePromoCode(code, flightId, userId) {
  const promo = await promoRepository.findByCode(code);
  
  if (!promo) {
    throw new ApiError(400, 'Промокод не найден');
  }
  
  // Проверка срока действия
  if (new Date() > new Date(promo.valid_until)) {
    throw new ApiError(400, 'Промокод истек');
  }
  
  // Проверка использования пользователем
  if (promo.usage_limit && promo.used_count >= promo.usage_limit) {
    throw new ApiError(400, 'Промокод уже использован максимальное количество раз');
  }
  
  // Проверка использования конкретным пользователем
  if (promo.user_id && promo.user_id !== userId) {
    throw new ApiError(400, 'Промокод не для этого пользователя');
  }
  
  // Проверка минимальной суммы
  if (promo.min_amount) {
    const flightPrice = await getFlightPrice(flightId);
    if (flightPrice < promo.min_amount) {
      throw new ApiError(400, `Минимальная сумма для промокода: $${promo.min_amount}`);
    }
  }
  
  return {
    discount: promo.discount_percent,
    promoId: promo.id
  };
}