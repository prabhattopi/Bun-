# 📝 Secure Notes App (Full-Stack)

A modern, high-performance, and highly secure note-taking application built from scratch.

## 🚀 Tech Stack

**Backend:**
* [Bun](https://bun.sh/) - Ultra-fast JavaScript runtime
* [Hono](https://hono.dev/) - Lightweight, edge-optimized web framework
* [MongoDB](https://www.mongodb.com/) & Mongoose - NoSQL Database
* [Zod](https://zod.dev/) - Strict type validation
* JWT & HttpOnly Cookies - Stateless, secure authentication
* Swagger / OpenAPI - Auto-generated API documentation

**Frontend:**
* [React 19](https://react.dev/) - Modern UI library
* [Vite](https://vitejs.dev/) - Lightning-fast build tool
* [Tailwind CSS v4](https://tailwindcss.com/) - Utility-first styling engine

---

## 🔒 Security Features
* **Stateless Auth:** Uses JSON Web Tokens (JWT) stored in HTTP-Only cookies to prevent XSS attacks.
* **Data Validation:** Zod enforces strict schemas before data ever hits the database.
* **Rate Limiting:** Custom in-memory rate limiter blocks IP addresses exceeding 100 requests per minute.
* **Authorization Gatekeepers:** Users can only fetch, update, or delete notes that contain their specific `userId` tag.

---

## 🛠️ Local Setup Instructions

### Prerequisites
* Install [Bun](https://bun.sh/)
* Have a MongoDB connection string (e.g., MongoDB Atlas)

### 1. Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd my-notes-api
   ```
2. Install dependencies:   
```
bun install
```

3. Create a `.env` file in the root of the backend folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=super_secret_string_123
```

4. Start the server:

```bash
bun run dev
```

- The API will run on **http://localhost:3000**
- View Swagger Documentation at **http://localhost:3000/docs**

---

### 2. Frontend Setup

1. Navigate to the frontend folder:

```bash
cd my-notes-ui
```

2. Install dependencies:

```bash
bun install
```

3. Start the Vite development server:

```bash
bun run dev
```

- The UI will run on **http://localhost:5173**