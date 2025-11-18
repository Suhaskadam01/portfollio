# Fullstack Portfolio (Frontend + Backend)

This package contains a ready-to-deploy portfolio website (static frontend) and a simple Node.js + Express backend with MongoDB (Mongoose).
Features included:
- Frontend (3 pages): index.html, projects.html, about.html
- Contact form that saves messages to MongoDB and can send email via SMTP
- Authentication: Register / Login (JWT)
- Projects API (GET public projects, POST to add project - protected)
- Resume download counter (increments on each download) and a resume PDF at `/public/resume.pdf`
- Instructions to deploy backend on Render.com and frontend on Netlify; MongoDB Atlas recommended for database

## What to change before deploying

1. Set backend URL in frontend/config.js:
   Replace `window.API_BASE = "https://YOUR_BACKEND_URL";` with your deployed backend URL (e.g. https://your-app.onrender.com)

2. Environment variables for backend (.env) (on Render or other host):
   - MONGO_URI : MongoDB Atlas connection string
   - JWT_SECRET : random secret for JWT (example: use a long string)
   - (Optional for email) SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, NOTIFY_EMAIL

## Quick deploy - Backend (Render.com)
1. Create a free account at https://render.com
2. Create a new Web Service > Link your GitHub repo (or choose Manual deploy and drag the backend folder)
   - Start Command: `npm start`
3. In Render service settings, set environment variables (MONGO_URI, JWT_SECRET, etc.)
4. Deploy. After deploy you'll have a URL like: `https://your-backend.onrender.com`

## Quick deploy - Database (MongoDB Atlas)
1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a free cluster (Shared tier)
3. Create a database user and get the connection string, replace `<password>` and set the DB name
4. Use the connection string as `MONGO_URI` in Render environment variables

## Quick deploy - Frontend (Netlify)
1. Go to https://app.netlify.com/ > Sites > Add new site > Deploy manually
2. Drag & drop the `frontend` folder into Netlify deploy area
3. BEFORE deploying, edit `frontend/config.js` to set `window.API_BASE` to your backend URL
4. After deploy, your site will be live at `https://your-site.netlify.app`

## Using the app locally (development)
### Backend
- Install dependencies:
  cd backend
  npm install
- Create a `.env` file (based on `.env.example`) and set MONGO_URI and JWT_SECRET
- Run the server:
  npm run dev   # requires nodemon, or use `npm start`

### Frontend
- Open frontend/index.html in browser (but contact/projects will only work when backend is running and config.js updated)