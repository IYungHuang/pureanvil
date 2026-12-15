const express = require('express');

module.exports = function createCouponRouter(db) {
  const router = express.Router();

  router.post('/api/coupons/redeem', async (req, res) => {
    const { code, orderTotal, userId } = req.body || {};
    if (typeof code !== 'string' || !code.trim() || typeof orderTotal !== 'number' || orderTotal <= 0) {
      return res.status(400).json({ error: 'Valid code and positive orderTotal are required' });
    }
    const normalizedCode = code.trim().toUpperCase();

    try {
      const { rows } = await db.query(
        'SELECT id, discount_type, discount_value, max_uses, used_count, expires_at FROM coupons WHERE code = $1',
        [normalizedCode]
      );
      const coupon = rows[0];
      if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
      if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
        return res.status(410).json({ error: 'Coupon has expired' });
      }
      if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
        return res.status(409).json({ error: 'Coupon usage limit reached' });
      }

      const rawDiscount = coupon.discount_type === 'percent'
        ? (orderTotal * Number(coupon.discount_value)) / 100
        : Number(coupon.discount_value);
      const discountedTotal = Math.max(0, Number((orderTotal - rawDiscount).toFixed(2)));
      const discountAmount = Number((orderTotal - discountedTotal).toFixed(2));

      await db.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [coupon.id]);
      await db.query(
        'INSERT INTO coupon_redemptions (coupon_id, user_id, order_total, discounted_total, redeemed_at) VALUES ($1, $2, $3, $4, NOW())',
        [coupon.id, userId || null, orderTotal, discountedTotal]
      );

      return res.status(200).json({ couponId: coupon.id, code: normalizedCode, discountAmount, discountedTotal });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to redeem coupon' });
    }
  });
  return router;
};
