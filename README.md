# Cloud Salon Dashboard

A modern, full-featured admin dashboard for managing **The Cloud Salon** platform—covering salons, workspaces, service bookings, users, transactions, analytics, and real-time notifications.

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.11-764ABC?style=flat-square&logo=redux&logoColor=white)

## Features

- **Analytics & Overview** — Interactive revenue, booking, and platform growth visualizations powered by Recharts.
- **Salon & Workspace Management** — Manage salons, workspaces, chairs, and admin assignments with drag-and-drop (`@dnd-kit`) support.
- **Services & Categories** — Full CRUD for salon services, categories, and pricing configurations.
- **Bookings & Reservations** — Track and manage service appointments and reservation workflows.
- **User & Role Management** — Dedicated views for customers, professionals, and platform administrators.
- **Transactions & Exports** — Revenue tracking with PDF (`jspdf`) and Excel (`xlsx`) export support.
- **Real-Time Notifications** — Live notification updates via Socket.IO integrated with Redux state (see [SOCKET_IMPLEMENTATION.md](./SOCKET_IMPLEMENTATION.md)).
- **Content & Support** — Manage FAQs, disclaimers, rich-text content (TipTap / Jodit), and support inquiries.

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Lucide Icons, Framer Motion |
| **State & API** | Redux Toolkit, Redux Persist, Socket.IO Client |
| **Forms & Validation** | React Hook Form, Zod |
| **Data & Rich Text** | Recharts, TipTap, Jodit, jsPDF, SheetJS (`xlsx`) |

## Getting Started

### Prerequisites

- Node.js 18+
- `npm`, `yarn`, `pnpm`, or `bun`

### Installation

```bash
# Clone the repository
git clone https://github.com/Rahad-Ullah/cloud-salon-dashboard.git
cd cloud-salon-dashboard

# Install dependencies
npm install
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint checks |

## Project Structure

```text
src/
├── app/
│   ├── (auth)/          # Authentication routes
│   └── (main)/          # Dashboard routes (salons, workspaces, bookings, users, etc.)
├── components/          # Reusable UI and domain components
├── config/              # Entity and app configuration
├── features/            # Redux slices and RTK Query API endpoints
├── hooks/               # Custom React hooks
├── lib/                 # Shared utilities
├── TipTapEditor/        # Custom rich-text editor setup
└── utils/               # Store, BaseURL, storage, and helper utilities
```

## Developer

Built with ❤️ by [**Rahad Ullah**](mailto:rahadullah10@gmail.com)

> "Taking complex ideas from zero to production—building scalable backends and intuitive interfaces that users love."

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Rahad-Ullah) [![Portfolio](https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=react&logoColor=white)](https://rahad-ullah.vercel.app/)

---

### Happy Coding 🚀
