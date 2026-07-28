# 🍽️ Meal Credit Tracker

A full-stack web application designed for tracking employee and worker meal credits, meal expense logging, payments, balance management, and subscription payments integrated with M-Pesa.

---

## ✨ Features

- **👥 Worker Management**: Add and manage workers with unique Employee IDs and track their real-time credit balances.
- **🍽️ Meal Expense Logging**: Record daily meal transactions (breakfast, lunch, dinner, snacks) with cost tracking per worker.
- **💳 Payments & Balance Tracking**: Record payment settlements from workers to automatically recalculate and update balances.
- **📊 Analytics Dashboard**: Visualize meal credit spending, worker balances, and transaction history using interactive charts.
- **📱 M-Pesa Subscription Payments**: Manager subscription tier integration supporting STK Push mobile money payments (`254XXXXXXXXX` phone format).
- **🔒 Authentication & Security**: Session-based user authentication using Passport.js and secure password handling.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/) / Radix UI primitives
- **State & Data Fetching**: [TanStack Query (React Query)](https://tanstack.com/query)
- **Routing**: [Wouter](https://github.com/molefrog/wouter)
- **Data Visualization**: [Recharts](https://recharts.org/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (v20+)
- **Server Framework**: [Express.js](https://expressjs.com/)
- **Authentication**: Passport.js with Local Strategy & Express Sessions
- **ORM & Database**: [Drizzle ORM](https://orm.drizzle.team/) + PostgreSQL (Neon Database Serverless)
- **Validation**: Zod + Drizzle-Zod

---

## 📁 Project Structure

```
MealCreditTracker/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI & layout components
│   │   ├── hooks/          # Custom React hooks (auth, query)
│   │   ├── pages/          # App pages (Dashboard, Workers, Transactions, Subscription, Auth)
│   │   └── lib/            # Axios / fetch client utilities
├── server/                 # Express backend API
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # REST API routes
│   ├── auth.ts             # Passport authentication setup
│   └── db.ts               # Drizzle ORM database client setup
├── shared/                 # Shared TypeScript models
│   └── schema.ts           # Drizzle table schemas & Zod validation schemas
├── drizzle.config.ts       # Drizzle Kit configuration
└── package.json            # Dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v20 or higher
- **npm**: v9 or higher
- **PostgreSQL Database**: A running PostgreSQL instance (or Neon DB connection string)

### 1. Clone the Repository
```bash
git clone https://github.com/14Emanuel/MealCreditTracker.git
cd MealCreditTracker
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory and configure the following environment variables:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/meal_credit_db
SESSION_SECRET=your_secret_session_key
```

### 4. Database Setup
Push the schema to your PostgreSQL database using Drizzle Kit:

```bash
npm run db:push
```

### 5. Run Development Server
Start the client and server concurrently in development mode:

```bash
npm run dev
```

The application will be available at `http://localhost:5000` (or the configured port).

---

## 📜 Available Scripts

- `npm run dev` - Starts the development server with `tsx` and hot reload.
- `npm run build` - Builds the frontend bundle via Vite and compiles the Express server using esbuild.
- `npm run start` - Starts the compiled production server.
- `npm run check` - Runs TypeScript type checking across the codebase.
- `npm run db:push` - Pushes Drizzle schema updates directly to the database.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
