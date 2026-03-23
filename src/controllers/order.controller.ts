import { Request, Response, NextFunction } from 'express';
import { IOrderService } from '../types/index.js';

export class OrderController {
  constructor(private readonly orderService: IOrderService) {}

  createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const order = await this.orderService.create(req.user!.id, req.body.items);
      res.status(201).json({ message: 'Order created successfully', order });
    } catch (err) {
      next(err);
    }
  };

  getOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const orders = await this.orderService.findAll(req.user!.id);
      res.json({ orders });
    } catch (err) {
      next(err);
    }
  };

  getOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const order = await this.orderService.findById(Number(req.params.id), req.user!.id);
      res.json({ order });
    } catch (err) {
      next(err);
    }
  };

  updateOrderStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const order = await this.orderService.updateStatus(
        Number(req.params.id),
        req.user!.id,
        req.body.status
      );
      res.json({ message: 'Order status updated', order });
    } catch (err) {
      next(err);
    }
  };

  cancelOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const order = await this.orderService.cancel(Number(req.params.id), req.user!.id);
      res.json({ message: 'Order cancelled', order });
    } catch (err) {
      next(err);
    }
  };
}
