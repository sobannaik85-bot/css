# 💰 Digital Khata - Expense Tracker for Indians

> **Group 6 — Client Side Scripting Microproject**

A modern, full-featured personal expense tracker built for Indian users with real-time analytics, recurring expense tracking, and Firebase authentication.

🔗 **Live Demo:** [https://digital-khata-31396.web.app](https://digital-khata-31396.web.app)

---

## ✨ Features

### 🔐 Authentication
- **Google Sign-In** — One-click login via Firebase
- **Email + Password** — Sign up / Login with email verification & password reset
- **Phone OTP** — Demo mode with simulated OTP verification

### 📊 Dashboard
- Real-time **Net Balance**, **Total Income**, **Total Expenses**, **Savings Rate**
- Today / This Week / This Month quick stats
- Monthly **Budget Tracker** with progress bar
- Monthly **Income Goal** tracker

### 💸 Expense Management
- Add expenses with **Indian categories** (Kirana, Chai/Snacks, Recharge, Rent, etc.)
- Multiple **payment modes** (Cash, UPI, Credit Card, Net Banking, Wallet)
- Date-wise tracking with category icons

### 💵 Income Management
- Track income by source (Salary, Freelance, Business, Investments, etc.)
- Category-wise income distribution

### 🔄 Recurring Expenses
- Track bills & subscriptions (monthly, quarterly, yearly)
- **Start/Due Date** with auto-calculated **next due date**
- Overdue warnings for missed payments
- Pause/resume recurring items

### 📈 Advanced Analytics (3 tabs)
- **Overview** — Pie charts for expense & income distribution, income vs expense comparison, 6 quick insight cards
- **Trends** — 6-month SVG line chart (income vs expense), monthly savings bar chart, daily spending sparkline
- **Breakdown** — Payment mode analysis, spending by day of week, top 5 biggest expenses, expense-to-income ratio ring gauges

### 📜 Transaction History
- Filter by category, payment mode, month, or date range
- Full transaction list with delete option

### 🎨 UI/UX
- **Indian tricolor** themed premium design
- **Dark mode** toggle
- Collapsible sidebar navigation
- Fully responsive (mobile, tablet, desktop)
- Edit profile name from sidebar
- Export data to **CSV** or **JSON**
- Print-friendly styles

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 18** | UI framework |
| **Vite 5** | Build tool & dev server |
| **Firebase Auth** | Google & Email/Password authentication |
| **Firebase Hosting** | Deployment |
| **localStorage** | Client-side data persistence |
| **CSS3** | Custom styling (no UI library) |

---

## 📂 Project Structure

```
expense-tracker-app/
├── index.html            # Entry HTML
├── firebase.json         # Firebase Hosting config
├── .firebaserc           # Firebase project link
├── package.json          # Dependencies
├── vite.config.js        # Vite configuration
└── src/
    ├── main.jsx          # React entry point
    ├── App.jsx           # Main application component
    ├── App.css           # All application styles
    ├── index.css         # Global/reset styles
    └── firebase.js       # Firebase config & auth helpers
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation

```bash
# Clone or download the project
cd expense-tracker-app

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173/`

### Build & Deploy

```bash
# Build for production
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

---

## 🔑 Firebase Setup

This project uses Firebase project `digital-khata-31396`. To use your own:

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Google** and **Email/Password** sign-in methods under Authentication
3. Update the config in `src/firebase.js` with your project credentials

---

## 👥 Group 6 — Team Members

| Name | Role |
|---|---|
| | |
| | |
| | |

---

## 📄 License

This project was created as a microproject for the **Client Side Scripting** course.

---

*Built with ❤️ in India 🇮🇳*
