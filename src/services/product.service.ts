import { Op } from 'sequelize';
import Product from '../models/Product.js';
import { IProductService, ProductAttributes, ProductSearchFilters } from '../types/index.js';
import { NotFoundError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

export class ProductService implements IProductService {
  async create(data: ProductAttributes): Promise<ProductAttributes> {
    const product = await Product.create(data);
    logger.info(`Product created: ${product.name} (id=${product.id})`);
    return product;
  }

  async findAll(): Promise<ProductAttributes[]> {
    return Product.findAll();
  }

  async findById(id: number): Promise<ProductAttributes> {
    const product = await Product.findByPk(id);
    if (!product) throw new NotFoundError('Product');
    return product;
  }

  async update(id: number, data: Partial<ProductAttributes>): Promise<ProductAttributes> {
    const product = await Product.findByPk(id);
    if (!product) throw new NotFoundError('Product');
    await product.update(data);
    logger.info(`Product updated: id=${id}`);
    return product;
  }

  async delete(id: number): Promise<void> {
    const product = await Product.findByPk(id);
    if (!product) throw new NotFoundError('Product');
    await product.destroy();
    logger.info(`Product deleted: id=${id}`);
  }

  async search(filters: ProductSearchFilters): Promise<ProductAttributes[]> {
    const where: Record<string, unknown> = {};

    if (filters.q) where.name = { [Op.like]: `%${filters.q}%` };
    if (filters.category) where.category = filters.category;

    if (filters.minPrice || filters.maxPrice) {
      const priceFilter: Record<symbol, number> = {};
      if (filters.minPrice) priceFilter[Op.gte] = parseFloat(filters.minPrice);
      if (filters.maxPrice) priceFilter[Op.lte] = parseFloat(filters.maxPrice);
      where.price = priceFilter;
    }

    return Product.findAll({ where });
  }
}
