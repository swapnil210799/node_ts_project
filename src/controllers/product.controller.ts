import { Request, Response, NextFunction } from 'express';
import { IProductService, ProductSearchFilters } from '../types/index.js';

export class ProductController {
  constructor(private readonly productService: IProductService) {}

  createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.productService.create(req.body);
      res.status(201).json({ message: 'Product created successfully', product });
    } catch (err) {
      next(err);
    }
  };

  getAllProducts = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const products = await this.productService.findAll();
      res.json({ products });
    } catch (err) {
      next(err);
    }
  };

  getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.productService.findById(Number(req.params.id));
      res.json({ product });
    } catch (err) {
      next(err);
    }
  };

  updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.productService.update(Number(req.params.id), req.body);
      res.json({ message: 'Product updated successfully', product });
    } catch (err) {
      next(err);
    }
  };

  deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.productService.delete(Number(req.params.id));
      res.json({ message: 'Product deleted successfully' });
    } catch (err) {
      next(err);
    }
  };

  searchProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = req.query as ProductSearchFilters;
      const products = await this.productService.search(filters);
      res.json({ products });
    } catch (err) {
      next(err);
    }
  };
}
