import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';
import { ProductAttributes } from '../types/index.js';

type ProductCreationAttributes = Optional<ProductAttributes, 'id'>;

class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare price: number;
  declare category: string | null;
  declare stock: number;
}

Product.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.FLOAT, allowNull: false },
    category: { type: DataTypes.STRING, allowNull: true },
    stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, modelName: 'Product' }
);

export default Product;
