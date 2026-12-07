# Anibros Marketplace

A full-stack, multi-vendor e-commerce marketplace built with Next.js, TypeScript, PostgreSQL, and Prisma. The platform supports customers, sellers, and administrators, with AI-powered shopping assistance, product comparison, and analytics.

## 1. Project Overview

Anibros Marketplace follows a modular monolithic architecture using the Next.js App Router.

### Features

- Customer, seller, and admin authentication
- Role-based access control
- Product and category management
- Product variants and inventory management
- Shopping cart and wishlist
- Order and delivery management
- Seller dashboard
- Admin dashboard
- Seller subscription management
- AI shopping assistant
- AI product comparison
- Analytics and reporting
- Cloudinary image management

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack framework |
| React 19 | UI development |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Base UI | UI primitives |
| PostgreSQL | Relational database |
| Prisma 7 | ORM and migrations |
| Prisma PostgreSQL Adapter | Database connectivity |
| Zod 4 | Validation |
| jose | JWT authentication |
| bcryptjs | Password hashing |
| Cloudinary | Image storage |
| Google Gemini | AI integration |
| Groq | AI integration |
| React Hook Form | Form management |
| Lucide React | Icons |

## 3. Prerequisites

Install the following:

- Node.js (LTS recommended)
- npm
- Git
- PostgreSQL or a Neon PostgreSQL database

## 4. Local Installation

### Step 1: Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd anibros-marketplace
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Create environment configuration

Create a `.env` file in the project root.

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables before starting the application.

## 5. Environment Variables

Create a `.env` file with the following variables.

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used for JWT signing and verification |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `AI_PRIMARY_PROVIDER` | Primary AI provider |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model identifier |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | Groq model identifier |

### Safe `.env.example`

```env
# =====================================
# DATABASE
# =====================================

DATABASE_URL=""

# =====================================
# AUTHENTICATION
# =====================================

JWT_SECRET=""

# =====================================
# CLOUDINARY
# =====================================

CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# =====================================
# AI CONFIGURATION
# =====================================

AI_PRIMARY_PROVIDER=""

# Google Gemini
GEMINI_API_KEY=""
GEMINI_MODEL=""

# Groq
GROQ_API_KEY=""
GROQ_MODEL=""
```

### Generate a JWT secret

Using OpenSSL:

```bash
openssl rand -base64 32
```

Copy the generated value into `JWT_SECRET`.

**Security guidelines:**

- Never commit `.env` to Git.
- Never expose private credentials through `NEXT_PUBLIC_` variables.
- Do not share Cloudinary API secrets or JWT secrets.
- Use separate credentials for development and production.

## 6. Database Setup

The application uses PostgreSQL with Prisma 7.

### Step 1: Create a database

You can use:

- Local PostgreSQL
- Neon PostgreSQL

### Step 2: Configure the database connection

Add your connection string to `.env`.

Example:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
```

Use the appropriate connection string for your database provider.

### Step 3: Generate Prisma Client

```bash
npx prisma generate
```

The generated Prisma Client is configured at:

```text
src/generated/prisma/
```

### Step 4: Run database migrations

For development:

```bash
npx prisma migrate dev
```

To create a named migration:

```bash
npx prisma migrate dev --name init
```

To check migration status:

```bash
npx prisma migrate status
```

### Step 5: Open Prisma Studio

```bash
npx prisma studio
```

Prisma Studio provides a graphical interface for viewing and managing database records.

## 7. Database Seeding

The project includes a Prisma seed script:

```text
prisma/seed.ts
```

The seed script creates:

- 1 Admin account
- 3 Seller accounts
- 2 Customer accounts
- 3 Stores
- 5 Product categories
- 9 Products
- FREE and PRO subscription plans
- FREE subscriptions for all three stores

### Run the seed command

```bash
npx prisma db seed
```

### Demo login credentials

All seeded accounts use the following development password:

```text
Demo@123
```

| Role | Email |
|---|---|
| Admin | admin@demo.com |
| Seller | seller1@demo.com |
| Seller | seller2@demo.com |
| Seller | seller3@demo.com |
| Customer | customer1@demo.com |
| Customer | customer2@demo.com |

**Important:** These are development-only credentials. Never use them in production.

The seed script uses `upsert`, so running it again does not create duplicate records for the same unique identifiers.

## 8. Starting the Application

### Development server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Production build

```bash
npm run build
```

The build command automatically generates Prisma Client before building Next.js.

### Start production server

```bash
npm run start
```

### Available services

| Service | Description |
|---|---|
| Next.js | Main application and API routes |
| PostgreSQL | Database |
| Prisma | Database access and migrations |
| Cloudinary | Image storage |
| Gemini | AI service |
| Groq | AI service |

Cloudinary, Gemini, and Groq are external services and do not require separate local server processes.

## 9. Testing and Code Validation

The project currently provides ESLint and TypeScript validation commands.

### Run ESLint

```bash
npm run lint
```

### Run TypeScript checks

```bash
npx tsc --noEmit
```

### Validate Prisma migrations

```bash
npx prisma migrate status
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Production build validation

```bash
npm run build
```

**Note:** No dedicated automated test script or testing framework is currently configured in `package.json`.

## 10. Available npm Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma Client and build Next.js |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Check TypeScript errors |
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma migrate dev` | Run development migrations |
| `npx prisma migrate status` | Check migration status |
| `npx prisma db seed` | Populate database |
| `npx prisma studio` | Open Prisma Studio |

## 11. Project Structure

```text
anibros-marketplace/
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   ├── seed.ts
│   └── ...
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── customer/
│   │   ├── seller/
│   │   ├── admin/
│   │   └── ...
│   │
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── types/
│   └── generated/
│       └── prisma/
│
├── .env
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── prisma.config.ts
├── tsconfig.json
└── README.md
```

## 12. Troubleshooting

### Database connection error

- Verify `DATABASE_URL`.
- Ensure PostgreSQL is running.
- Check database credentials.
- Verify network access and SSL configuration.

### Prisma Client error

Run:

```bash
npx prisma generate
```

### Missing environment variables

- Verify that `.env` exists in the project root.
- Check variable names.
- Restart the development server after changing environment variables.

### Cloudinary upload error

- Verify the Cloudinary cloud name.
- Check the API key and API secret.
- Verify the server-side upload configuration.

### AI integration error

- Verify the relevant API key.
- Check the configured AI provider.
- Confirm that the selected model is available.

## 13. Security Guidelines

- Keep environment variables private.
- Hash user passwords using bcryptjs.
- Verify JWTs on protected server-side routes.
- Enforce role-based permissions.
- Validate incoming requests using Zod.
- Never expose database credentials.
- Avoid committing production credentials.
- Use development-only demo accounts.

## 14. Contribution Guidelines

1. Create a feature branch.
2. Follow the existing modular architecture.
3. Keep business logic inside service modules.
4. Use Zod for input validation.
5. Use Prisma for database operations.
6. Run ESLint and TypeScript validation.
7. Submit a pull request with a clear description.

## 15. License

Add the appropriate project license here.

---

**Project:** Anibros Marketplace  
**Version:** 0.1.0  
**Architecture:** Modular Monolithic  
**Framework:** Next.js 16  
**Database:** PostgreSQL  
**ORM:** Prisma 7  
**AI Providers:** Google Gemini and Groq