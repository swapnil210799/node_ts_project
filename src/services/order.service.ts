import { Order, OrderItem } from '../models/Order.js';
import Product from '../models/Product.js';
import { IOrderService, OrderItemInput, OrderStatus } from '../types/index.js';
import { BadRequestError, NotFoundError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

export class OrderService implements IOrderService {
  private fetchWithItems(id: number, userId?: number) {
    const where: Record<string, unknown> = { id };
    if (userId !== undefined) where.userId = userId;
    return Order.findOne({
      where,
      include: [{ model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }],
    });
  }

  async create(userId: number, items: OrderItemInput[]): Promise<unknown> {
    let totalAmount = 0;
    const orderItems: Array<{ productId: number; quantity: number; price: number }> = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product) throw new NotFoundError(`Product ${item.productId}`);
      totalAmount += (product.price as number) * item.quantity;
      orderItems.push({ productId: item.productId, quantity: item.quantity, price: product.price as number });
    }

    const order = await Order.create({ userId, totalAmount });
    await OrderItem.bulkCreate(orderItems.map((i) => ({ ...i, orderId: order.id })));

    logger.info(`Order created: id=${order.id} for user ${userId}`);
    return this.fetchWithItems(order.id);
  }

  async findAll(userId: number): Promise<unknown[]> {
    return Order.findAll({
      where: { userId },
      include: [{ model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }],
    });
  }

  async findById(id: number, userId: number): Promise<unknown> {
    const order = await this.fetchWithItems(id, userId);
    if (!order) throw new NotFoundError('Order');
    return order;
  }

  async updateStatus(id: number, userId: number, status: OrderStatus): Promise<unknown> {
    const order = await Order.findOne({ where: { id, userId } });
    if (!order) throw new NotFoundError('Order');
    await order.update({ status });
    logger.info(`Order ${id} status updated to ${status}`);
    return order;
  }

  async cancel(id: number, userId: number): Promise<unknown> {
    const order = await Order.findOne({ where: { id, userId } });
    if (!order) throw new NotFoundError('Order');
    if (order.status === 'delivered') throw new BadRequestError('Cannot cancel a delivered order');
    await order.update({ status: 'cancelled' });
    logger.info(`Order ${id} cancelled by user ${userId}`);
    return order;
  }
}
