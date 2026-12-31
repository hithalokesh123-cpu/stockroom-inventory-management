import { Router } from 'express';
import { Product, Movement } from '../models/index.js';
import { HttpError, requireAuth } from '../middleware.js';

export default function productRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  const notify = () => io.emit('inventory:changed');
  const log = (product, change, user) =>
    Movement.create({ product: product._id, productName: product.name, change, user: user.email });

  router.get('/', async (req, res) => res.json(await Product.find().sort('name')));

  router.get('/movements', async (req, res) =>
    res.json(await Movement.find().sort('-createdAt').limit(20)));

  router.post('/', async (req, res) => {
    const { name, sku, quantity, lowStock } = req.body || {};
    const product = await Product.create({ name, sku, quantity, lowStock });
    await log(product, product.quantity, req.user);
    notify();
    res.status(201).json(product);
  });

  router.patch('/:id/stock', async (req, res) => {
    const change = req.body?.change;
    if (!Number.isInteger(change) || change === 0) throw new HttpError(400, 'Amount must be a whole number');
    // One atomic operation: the condition stops stock going below zero.
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, quantity: { $gte: -change } },
      { $inc: { quantity: change } },
      { new: true },
    );
    if (!product) throw new HttpError(409, 'Not enough stock, or the product was removed');
    await log(product, change, req.user);
    notify();
    res.json(product);
  });

  router.delete('/:id', async (req, res) => {
    if (req.user.role !== 'admin') throw new HttpError(403, 'Only an admin can delete');
    if (!(await Product.findByIdAndDelete(req.params.id))) throw new HttpError(404, 'Product not found');
    notify();
    res.status(204).end();
  });

  return router;
}
