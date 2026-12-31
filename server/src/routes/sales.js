import { Router } from 'express';
import mongoose from 'mongoose';
import { HttpError, requireAuth } from '../middleware.js';
import { Movement, Product, Sale } from '../models/index.js';

export default function salesRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (req, res) =>
    res.json(await Sale.find().select('-user -idempotencyKey').sort('-createdAt').limit(20).lean()));

  router.post('/', async (req, res) => {
    const { productId, quantity, unitPrice } = req.body || {};
    const idempotencyKey = req.get('Idempotency-Key')?.trim();
    if (typeof productId !== 'string' || !productId) {
      throw new HttpError(400, 'Product is required');
    }
    if (!idempotencyKey || idempotencyKey.length > 128) {
      throw new HttpError(400, 'A valid Idempotency-Key header is required');
    }
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new HttpError(400, 'Quantity must be a positive whole number');
    }
    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new HttpError(400, 'Unit price must be a positive amount');
    }

    const unitPriceCents = Math.round(unitPrice * 100);
    if (
      !Number.isSafeInteger(unitPriceCents) ||
      Math.abs(unitPrice - unitPriceCents / 100) > 1e-8 ||
      !Number.isSafeInteger(unitPriceCents * quantity)
    ) {
      throw new HttpError(400, 'Unit price must have at most two decimal places');
    }

    const session = await mongoose.startSession();
    let sale;
    let created = false;
    let duplicateKeyError;
    const matchesRequest = (existing) =>
      existing.product.toString() === productId &&
      existing.quantity === quantity &&
      existing.unitPrice === unitPriceCents / 100;
    try {
      try {
        await session.withTransaction(async () => {
          const existing = await Sale.findOne({
            user: req.user.email,
            idempotencyKey,
          }).session(session);
          if (existing) {
            if (!matchesRequest(existing)) {
              throw new HttpError(409, 'Idempotency key was already used for a different sale');
            }
            sale = existing;
            created = false;
            return;
          }

          const product = await Product.findOneAndUpdate(
            { _id: productId, quantity: { $gte: quantity } },
            { $inc: { quantity: -quantity } },
            { new: true, session },
          );
          if (!product) {
            if (!(await Product.exists({ _id: productId }).session(session))) {
              throw new HttpError(404, 'Product not found');
            }
            throw new HttpError(409, 'Not enough stock');
          }
          if (!Number.isSafeInteger(product.quantity + quantity)) {
            throw new HttpError(409, 'Stored stock quantity is outside the safe integer range');
          }

          const totalAmount = (unitPriceCents * quantity) / 100;
          [sale] = await Sale.create([{
            product: product._id,
            productName: product.name,
            sku: product.sku,
            user: req.user.email,
            idempotencyKey,
            quantity,
            unitPrice: unitPriceCents / 100,
            totalAmount,
          }], { session });
          await Movement.create([{
            product: product._id,
            productName: product.name,
            change: -quantity,
            user: req.user.email,
          }], { session });
          created = true;
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
        duplicateKeyError = error;
      }
    } finally {
      await session.endSession();
    }

    if (duplicateKeyError) {
      sale = await Sale.findOne({ user: req.user.email, idempotencyKey });
      if (!sale) throw duplicateKeyError;
      if (!matchesRequest(sale)) {
        throw new HttpError(409, 'Idempotency key was already used for a different sale');
      }
      created = false;
    }

    if (created) io.emit('inventory:changed');
    res.status(created ? 201 : 200).json(sale);
  });

  return router;
}
