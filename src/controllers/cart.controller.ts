import { Request, Response, NextFunction } from 'express';
import { ICartService } from '../types/index.js';

export class CartController {
  constructor(private readonly cartService: ICartService) {}

  getCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cart = await this.cartService.getCart(req.user!.id);
      res.json({ cart });
    } catch (err) {
      next(err);
    }
  };

  addToCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { productId, quantity = 1 } = req.body;
      const cart = await this.cartService.addItem(req.user!.id, productId, quantity);
      res.json({ message: 'Item added to cart', cart });
    } catch (err) {
      next(err);
    }
  };

  updateCartItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cart = await this.cartService.updateItem(
        Number(req.params.itemId),
        req.body.quantity,
        req.user!.id
      );
      res.json({ message: 'Cart updated', cart });
    } catch (err) {
      next(err);
    }
  };

  removeCartItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cart = await this.cartService.removeItem(Number(req.params.itemId), req.user!.id);
      res.json({ message: 'Item removed', cart });
    } catch (err) {
      next(err);
    }
  };

  clearCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.cartService.clear(req.user!.id);
      res.json({ message: 'Cart cleared' });
    } catch (err) {
      next(err);
    }
  };
}
