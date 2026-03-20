# Dynamic Product System

A full-stack, schema-driven application designed to handle dynamic product attributes, scalable category management, and backend-driven search capabilities.

This project was built to demonstrate a highly flexible architecture where product specifications (like RAM, Color, or Weight) are not hardcoded, but dynamically generated from the database.

## Key Features

- **Schema-Driven UI:** The React frontend acts as a rendering engine. When a category is selected, it automatically builds the exact form inputs required based on a JSON blueprint from the backend.
- **Dynamic Search & Filtering:** Utilizes PostgreSQL's native `JSONB` indexing to perform complex searches inside dynamic product attributes.
- **Edge-to-Edge Responsive Design:** A modern, mobile-first dashboard layout with a fixed header, collapsible sidebar, and a smooth user experience across all devices.
- **Pagination & Scalability:** Built-in `LIMIT` and `OFFSET` API pagination to handle large datasets efficiently.

## Tech Stack

- **Frontend:** React.js (Vite), `react-hook-form`, Axios, Custom CSS (Mobile-First)
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (NeonDB) utilizing native `JSONB`

---

## Getting Started (Local Development)

Follow these steps to run both the backend API and the React frontend on your local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/ramanakumar2580/Dynamic-System.git
cd Dynamic-System
```

### 2. Database Setup

This project uses a serverless PostgreSQL database.

1. Create a free account on [NeonDB](https://neon.tech/)
2. Create a new project and copy your database connection string (it will look like `postgresql://user:pass@host/db?sslmode=require`).

### 3. Create a .env file in the backend folder and add your Neon connection string

```bash
PORT=5001
NEON_DATABASE_URL=your_neon_connection_string_here
```

### 4. Backend Setup

The backend will automatically initialize the required tables (`categories` and `products`) on startup.

```bash
cd backend
npm install
npm run dev
```

### 5. Frontend Setup

Open a new terminal window (keep the backend running).

```bash
cd admin-frontend
npm install
npm run dev
```

### 6. Copy and paste the localhost link in any browser

```bash
http://localhost:5173
```
