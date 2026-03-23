import { Cart, CartItem } from '../models/Cart.js';
import Product from '../models/Product.js';
import { ICartService } from '../types/index.js';
import { NotFoundError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

export class CartService implements ICartService {
  private async getOrCreate(userId: number): Promise<Cart> {
    let cart = await Cart.findOne({ where: { userId } });
    if (!cart) cart = await Cart.create({ userId });
    return cart;
  }

  private fetchWithItems(userId: number) {
    return Cart.findOne({
      where: { userId },
      include: [{ model: CartItem, as: 'items', include: [{ model: Product, as: 'product' }] }],
    });
  }

  async getCart(userId: number): Promise<unknown> {
    const cart = await this.fetchWithItems(userId);
    return cart ?? { items: [] };
  }

  async addItem(userId: number, productId: number, quantity: number): Promise<unknown> {
    const product = await Product.findByPk(productId);
    if (!product) throw new NotFoundError('Product');

    const cart = await this.getOrCreate(userId);
    const existing = await CartItem.findOne({ where: { cartId: cart.id, productId } });

    if (existing) {
      await existing.update({ quantity: existing.quantity + quantity });
    } else {
      await CartItem.create({ cartId: cart.id, productId, quantity });
    }

    logger.info(`Item added to cart for user ${userId}: productId=${productId}`);
    return this.fetchWithItems(userId);
  }

  async updateItem(itemId: number, quantity: number, _userId: number): Promise<unknown> {
    const item = await CartItem.findByPk(itemId);
    if (!item) throw new NotFoundError('Cart item');
    await item.update({ quantity });
    return this.fetchWithItems(_userId);
  }

  async removeItem(itemId: number, userId: number): Promise<unknown> {
    const item = await CartItem.findByPk(itemId);
    if (!item) throw new NotFoundError('Cart item');
    await item.destroy();
    return this.fetchWithItems(userId);
  }

  async clear(userId: number): Promise<void> {
    const cart = await Cart.findOne({ where: { userId } });
    if (cart) await CartItem.destroy({ where: { cartId: cart.id } });
    logger.info(`Cart cleared for user ${userId}`);
  }
}
