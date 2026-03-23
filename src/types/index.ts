// ─── Auth / JWT ────────────────────────────────────────────────────────────────
export interface JwtPayload {
  id: number;
  email: string;
  iat?: number;
  exp?: number;
}

// ─── User ──────────────────────────────────────────────────────────────────────
export interface UserAttributes {
  id?: number;
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  address?: string | null;
}

export interface UserPublic {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
}

// ─── Product ───────────────────────────────────────────────────────────────────
export interface ProductAttributes {
  id?: number;
  name: string;
  description?: string | null;
  price: number;
  category?: string | null;
  stock?: number;
}

// ─── Cart ──────────────────────────────────────────────────────────────────────
export interface CartItemAttributes {
  id?: number;
  cartId: number;
  productId: number;
  quantity: number;
}

// ─── Order ─────────────────────────────────────────────────────────────────────
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItemInput {
  productId: number;
  quantity: number;
}

export interface OrderAttributes {
  id?: number;
  userId: number;
  status?: OrderStatus;
  totalAmount: number;
}

// ─── Service interfaces (Dependency Inversion Principle) ───────────────────────
export interface IAuthService {
  register(data: RegisterInput): Promise<{ token: string; user: UserPublic }>;
  login(data: LoginInput): Promise<{ token: string; user: UserPublic }>;
}

export interface IProductService {
  create(data: ProductAttributes): Promise<ProductAttributes>;
  findAll(): Promise<ProductAttributes[]>;
  findById(id: number): Promise<ProductAttributes>;
  update(id: number, data: Partial<ProductAttributes>): Promise<ProductAttributes>;
  delete(id: number): Promise<void>;
  search(filters: ProductSearchFilters): Promise<ProductAttributes[]>;
}

export interface IProfileService {
  getProfile(userId: number): Promise<UserPublic>;
  updateProfile(userId: number, data: UpdateProfileInput): Promise<UserPublic>;
  changePassword(userId: number, current: string, next: string): Promise<void>;
}

export interface ICartService {
  getCart(userId: number): Promise<unknown>;
  addItem(userId: number, productId: number, quantity: number): Promise<unknown>;
  updateItem(itemId: number, quantity: number, userId: number): Promise<unknown>;
  removeItem(itemId: number, userId: number): Promise<unknown>;
  clear(userId: number): Promise<void>;
}

export interface IOrderService {
  create(userId: number, items: OrderItemInput[]): Promise<unknown>;
  findAll(userId: number): Promise<unknown[]>;
  findById(id: number, userId: number): Promise<unknown>;
  updateStatus(id: number, userId: number, status: OrderStatus): Promise<unknown>;
  cancel(id: number, userId: number): Promise<unknown>;
}

// ─── Input types ──────────────────────────────────────────────────────────────
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  address?: string;
}

export interface ProductSearchFilters {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
}
