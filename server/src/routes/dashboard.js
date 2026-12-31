import { Router } from 'express';
import { Movement, Product, Sale } from '../models/index.js';
import { requireAuth } from '../middleware.js';

export default function dashboardRoutes() {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (req, res) => {
    const now = new Date();
    const firstMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
    const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const months = Array.from({ length: 12 }, (_, index) => {
      const month = new Date(Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() + index, 1));
      return month.toISOString().slice(0, 7);
    });

    const [totalProducts, inventoryTotals, lowStockCount, lowStockProducts, monthlyTotals, recentActivity] =
      await Promise.all([
        Product.countDocuments(),
        Product.aggregate([{ $group: { _id: null, totalQuantity: { $sum: '$quantity' } } }]),
        Product.countDocuments({ $expr: { $lte: ['$quantity', '$lowStock'] } }),
        Product.find({ $expr: { $lte: ['$quantity', '$lowStock'] } })
          .sort('quantity name').limit(10).lean(),
        Sale.aggregate([
          { $match: { createdAt: { $gte: firstMonth, $lt: nextMonth } } },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m',
                  date: '$createdAt',
                  timezone: 'UTC',
                },
              },
              totalSales: { $sum: '$totalAmount' },
            },
          },
        ]),
        Movement.find().select('productName change createdAt').sort('-createdAt').limit(10).lean(),
      ]);
    const salesByMonth = new Map(monthlyTotals.map(({ _id, totalSales }) => [_id, totalSales]));

    res.json({
      totalProducts,
      totalQuantity: inventoryTotals[0]?.totalQuantity || 0,
      lowStockCount,
      lowStockProducts,
      monthlySales: months.map((month) => ({ month, totalSales: salesByMonth.get(month) || 0 })),
      recentActivity,
    });
  });

  return router;
}
