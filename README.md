# Node Assignment — TypeScript Edition

E-commerce REST API upgraded with TypeScript, SOLID principles, Winston logger, and global error handling.

---

## ✅ Feature Checklist

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 1 | **TypeScript** | ✅ Added | Full strict-mode TS, `tsconfig.json`, all `.ts` files |
| 2 | **SQLite** | ✅ Already present | Sequelize + sqlite3, now with typed models |
| 3 | **ES Modules** | ✅ Already present | `"type": "module"` + `import/export` everywhere |
| 4 | **Zod schema validation** | ✅ Already present | Migrated to `.ts`, errors forwarded to global handler |
| 5 | **SOLID principles** | ✅ Added | Service layer with interfaces (see below) |
| 6 | **Logger (Winston)** | ✅ Added | Console + file transports, request logging |
| 7 | **Global error middleware** | ✅ Added | `errorHandler.ts` — single place for all errors |
| 8 | **Swagger docs** | ✅ Already present | Migrated to `.ts`, available at `/api-docs` |

---

## 🚀 Getting Started

```bash
npm install
npm run dev        # development with hot reload (tsx)
npm run build      # compile TypeScript → dist/
npm start          # run compiled output
```

Swagger UI: `http://localhost:3000/api-docs`

---

## 📁 Project Structure

```
src/
├── config/
│   ├── database.ts        # Sequelize + SQLite setup
│   └── swagger.ts         # Swagger-jsdoc config
├── controllers/           # Thin — only calls service + sends response
│   ├── auth.controller.ts
│   ├── cart.controller.ts
│   ├── order.controller.ts
│   ├── product.controller.ts
│   └── profile.controller.ts
├── middleware/
│   ├── auth.ts            # JWT verification
│   ├── errorHandler.ts    # ← Global error + 404 middleware
│   └── validate.ts        # Zod validation (forwards errors to global handler)
├── models/                # Typed Sequelize models
│   ├── Cart.ts
│   ├── Order.ts
│   ├── Product.ts
│   └── User.ts
├── routes/                # Express routers with Swagger JSDoc
│   ├── auth.ts
│   ├── cart.ts
│   ├── order.ts
│   ├── product.ts
│   └── profile.ts
├── schemas/               # Zod schemas
│   ├── auth.schema.ts
│   ├── cart-order.schema.ts
│   └── product.schema.ts
├── services/              # ← Business logic lives here (SOLID)
│   ├── auth.service.ts
│   ├── cart.service.ts
│   ├── order.service.ts
│   ├── product.service.ts
│   └── profile.service.ts
├── types/
│   ├── express.d.ts       # Augments Express Request with req.user
│   └── index.ts           # All interfaces + service contracts
├── utils/
│   ├── AppError.ts        # AppError, NotFoundError, UnauthorizedError …
│   └── logger.ts          # Winston logger
└── index.ts               # App bootstrap + error middleware wired last
```

---

## 🏛️ SOLID Principles Applied

### S — Single Responsibility
- **Controllers** only handle HTTP: parse request → call service → send response.
- **Services** own all business logic (hashing, DB queries, validation rules).
- **Logger** (`utils/logger.ts`) is a standalone concern.
- **AppError** (`utils/AppError.ts`) handles error shaping.
- **errorHandler** middleware is the single place every error flows through.

### O — Open/Closed
- Controllers accept a service via constructor injection. To swap the DB or add caching, implement the interface and inject the new class — no controller code changes.

### L — Liskov Substitution
- `NotFoundError`, `UnauthorizedError`, `BadRequestError`, `ConflictError` all extend `AppError`. The global error handler works with any of them via `instanceof AppError`.

### I — Interface Segregation
- `IAuthService`, `IProductService`, `IProfileService`, `ICartService`, `IOrderService` are separate interfaces — no service is forced to implement methods it doesn't need.

### D — Dependency Inversion
- Controllers depend on interfaces (`IAuthService`, etc.), not concrete classes.
- Services are injected at route level: `new AuthController(new AuthService())`.

---

## 🌐 Global Error Middleware

All errors funnel through a single handler in `src/middleware/errorHandler.ts`:

```
Route handler → next(err)
                    ↓
          errorHandler middleware
          ├── ZodError      → 400 with field errors
          ├── AppError      → statusCode from error class
          └── Unknown Error → 500 (stack shown in dev)
```

No more scattered `try/catch → res.status(500)` in every controller. Controllers just call `next(err)`.

---

## 📋 Logger

Winston is configured with three transports:
- **Console** — colourised output in development
- **logs/error.log** — error-level messages only
- **logs/combined.log** — all levels

Every incoming request is logged: `GET /api/products`  
Business events are logged: `User logged in: user@example.com`  
All errors are logged with stack traces.

---

## 🔌 API Endpoints

### Auth
| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | ❌ |
| POST | `/api/auth/login` | ❌ |

### Profile
| Method | Path | Auth |
|--------|------|------|
| GET | `/api/profile` | ✅ |
| PUT | `/api/profile/update` | ✅ |
| PUT | `/api/profile/change-password` | ✅ |

### Products
| Method | Path | Auth |
|--------|------|------|
| GET | `/api/products` | ❌ |
| GET | `/api/products/search` | ❌ |
| GET | `/api/products/:id` | ❌ |
| POST | `/api/products` | ✅ |
| PUT | `/api/products/:id` | ✅ |
| DELETE | `/api/products/:id` | ✅ |

### Cart
| Method | Path | Auth |
|--------|------|------|
| GET | `/api/cart` | ✅ |
| POST | `/api/cart` | ✅ |
| PUT | `/api/cart/:itemId` | ✅ |
| DELETE | `/api/cart/:itemId` | ✅ |
| DELETE | `/api/cart` | ✅ |

### Orders
| Method | Path | Auth |
|--------|------|------|
| GET | `/api/orders` | ✅ |
| GET | `/api/orders/:id` | ✅ |
| POST | `/api/orders` | ✅ |
| PATCH | `/api/orders/:id/status` | ✅ |
| PATCH | `/api/orders/:id/cancel` | ✅ |
