# Stressless Learner

**Life Skills as a Service (LSaaS)** — A subscription-based mentorship platform for children aged 6–12, helping busy parents build their child's life skills through weekly real-life missions.

🌐 **Live Site:** [stresslesslearner.com](https://stresslesslearner.com)

---

## What It Does

- Weekly screen-free missions to build planning, responsibility, confidence & discipline
- Parent dashboard to track child's progress
- Admin panel for content management, inquiries & analytics
- WhatsApp-integrated contact form
- Keyword-based chatbot for instant responses

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js + Express.js |
| Storage | JSON file-based storage |
| Deployment | Vercel |
| Domain | Hostinger → Vercel DNS |

---

## Project Structure

```
stressless-learner/
├── server.js              # Express backend — API routes, admin auth
├── package.json
├── vercel.json            # Vercel deployment config
├── content.json           # All page content (editable via admin)
├── inquiries.json         # Contact form submissions
├── analytics.json         # Page visit tracking
└── public/
    ├── index.html         # Main landing page
    ├── style.css          # All styles
    ├── main.js            # Client-side logic
    └── admin/
        └── index.html     # Admin panel
```

---

## API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/content` | Get all page content |
| POST | `/api/inquiry` | Submit contact form |
| POST | `/api/analytics/visit` | Track page visit |
| POST | `/api/admin/login` | Admin login |

### Admin (requires `x-admin-token` header)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inquiries` | Get all inquiries |
| PATCH | `/api/inquiries/:id` | Mark inquiry as read |
| GET | `/api/analytics` | Get analytics data |
| POST | `/api/content` | Update page content |

---

## Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Server runs at http://localhost:3000
```

---

## Admin Panel

- **URL:** `/admin`
- **Default Password:** Set via `ADMIN_PASSWORD` environment variable

### Admin Features
- Edit all page content (hero, pricing, FAQ, etc.)
- Upload header logo, footer logo & favicon
- View & manage contact inquiries
- Analytics dashboard

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ADMIN_PASSWORD` | Admin panel password | `admin@stressless2024` |
| `PORT` | Server port | `3000` |

---

## Deployment

Deployed on **Vercel** with custom domain via Hostinger DNS.

```bash
# Deploy to production
vercel --prod
```

---

## Contact

- **Email:** support@stresslesslearner.com
- **Phone:** +91 97113 99484
- **WhatsApp:** +91 97113 99484
