# PAMS Fitness and Sports

A full-stack fitness and sports management web application.

---

## 📁 Project Structure

```text
PAMS-FITNESS-AND-SPORTS/
├── .gitignore               # Root Git ignore configuration
├── package.json             # Root workspace scripts
├── README.md                # Project documentation
│
├── backend/                 # Node.js + Express + MongoDB backend
│   ├── .env.example         # Backend environment variables template
│   ├── index.js             # Express application entry point
│   ├── package.json         # Backend dependencies and scripts
│   └── src/
│       ├── config/          # Database and service configurations (db.js)
│       ├── controllers/     # Route controller functions
│       ├── middlewares/     # Express middlewares (errorHandler.js)
│       ├── models/          # Mongoose database models
│       ├── routes/          # API route definitions
│       └── utils/           # Utility functions & helpers
│
└── client/                  # React 19 + Vite frontend
    ├── .env.example         # Frontend environment variables template
    ├── index.html           # HTML entry
    ├── package.json         # Frontend dependencies and scripts
    ├── vite.config.js       # Vite configuration
    └── src/
        ├── assets/          # Static assets (images, icons, etc.)
        ├── components/      # Reusable UI components
        ├── context/         # React Context state providers
        ├── hooks/           # Custom React hooks
        ├── pages/           # Page view components
        ├── services/        # API communication layer (api.js)
        ├── utils/           # Frontend utility functions
        ├── App.jsx          # Main root component
        ├── index.css        # Global stylesheet
        └── main.jsx         # React application bootstrap
```

---

## 🚀 Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env    # Configure your environment variables
npm run dev             # Starts server on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd client
npm install
cp .env.example .env    # Configure your environment variables
npm run dev             # Starts Vite dev server on http://localhost:5173
```

### 3. Root Workspace Commands
From the project root:
- `npm run server` – Run the backend development server
- `npm run client` – Run the frontend Vite dev server
- `npm run build:client` – Build frontend for production
