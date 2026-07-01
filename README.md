# Remindler — UI/UX Case Study 🔔

A modern reminder management interface redesigned as a **UI/UX portfolio project**. Remindler demonstrates thoughtful product design — from design tokens and component architecture to accessibility, responsive layouts, and micro-interactions.

> **Live demo:** Open `frontend/index.html` in your browser. No backend required — runs in demo mode with mock data.

---

## Project Overview

Remindler started as a full-stack reminder app (Node.js + MongoDB + email). It was transformed into a **frontend-focused UI/UX showcase** that highlights:

- Visual design and brand identity
- Component-based architecture with CSS design tokens
- User experience patterns (empty states, loading, validation, toasts)
- Accessibility and responsive design
- Light/dark theme support

The original backend remains available in `/backend` for full-stack integration when needed.

---

## Features

### Dashboard
- At-a-glance stats (total, upcoming, completed)
- Filter tabs with live counts (All, Upcoming, Due now, Sent)
- Real-time search across reminders
- Relative time labels ("in 2h", "3d ago")

### Create Reminder Flow
- Modal dialog with inline validation
- Clear error messages per field
- Toast confirmation on success

### Design System Panel
- Documented typography, color palette, UX patterns
- Accessibility and responsive design notes
- Demo mode explanation

### UX Details
- Skeleton loading states
- Contextual empty states with CTAs
- Smooth enter animations
- Dark mode with system preference detection
- Mobile slide-out navigation
- Reduced motion support

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | Semantic HTML5 |
| Styling | CSS custom properties (design tokens) |
| Script | Vanilla JavaScript (no framework) |
| Fonts | [Fraunces](https://fonts.google.com/specimen/Fraunces) + [DM Sans](https://fonts.google.com/specimen/DM+Sans) |
| Backend (optional) | Node.js, Express, MongoDB, Nodemailer |

---

## Project Structure

```
Remindler/
├── frontend/
│   ├── index.html          # Main app shell
│   ├── css/
│   │   ├── tokens.css      # Design tokens (colors, spacing, typography)
│   │   ├── components.css  # Reusable UI components
│   │   └── layout.css      # Page layout & responsive rules
│   └── js/
│       ├── mock-data.js    # Sample reminders for demo mode
│       └── app.js          # App logic, rendering, interactions
├── backend/                # Optional full-stack API
│   └── server.js
└── README.md
```

---

## Getting Started

### Quick Demo (UI/UX mode)

1. Clone the repo
2. Open `frontend/index.html` in any modern browser
3. Explore the dashboard, create reminders, toggle dark mode, and view the Design System panel

No install, no server, no database needed.

### Connect to Live API

In `frontend/js/app.js`, set:

```js
const CONFIG = {
  useMockData: false,
  apiBase: "http://localhost:5000",
};
```

Then start the backend:

```bash
cd backend
npm install
# Create .env with MONGO_URI, EMAIL_USER, EMAIL_PASS, PORT
npm start
```

---

## Design Decisions

### Color
Rose/coral brand tones convey warmth and urgency without feeling alarming. Semantic status colors (upcoming, due, sent) make reminder states scannable at a glance.

### Typography
Fraunces (display) + DM Sans (body) create a distinctive, readable pairing — avoiding overused defaults like Inter or Roboto.

### Layout
A sidebar + main content pattern scales from desktop to mobile. On small screens, the sidebar becomes a drawer to preserve content focus.

### Accessibility
- Semantic landmarks and ARIA on tabs, modals, and live regions
- Keyboard support (Escape closes modal)
- `prefers-reduced-motion` respected
- Sufficient contrast in both themes

---

## Skills Demonstrated

- UI Design & Visual Hierarchy
- UX Research & Interaction Design
- Design Systems & CSS Architecture
- Responsive & Mobile-First Design
- Accessibility (WCAG-aware patterns)
- Frontend Development (HTML/CSS/JS)
- Prototyping with Mock Data

---

## Author

**Renish Soundhra S**

Built as a UI/UX portfolio piece — transforming a functional backend project into a polished, demo-ready product experience.
