# SELL-TEZZ

SELL-TEZZ is a rebuilt laptop storefront project with:

- `backend`: Express + MongoDB API for products, auth, carts, orders, reviews, wishlist, and AI laptop advice
- `frontend`: Vue + Vite client rebuilt from the broken empty scaffold

## Project structure

```text
laptop-sell/
  backend/
  frontend/
```

The app branding and package metadata now use the new project name `SELL-TEZZ`.

## Run backend

```bash
cd backend
npm install
npm run dev
```

Default API URL: `http://localhost:5000/api`

Important environment variables:

- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/sell_tezz`
- `JWT_SECRET=change_me`
- `OPENAI_API_KEY=...`
- `OPENAI_MODEL=gpt-5.2`

## Run frontend

```bash
cd frontend
npm install
npm run dev
```

Optional frontend environment variable:

- `VITE_API_URL=http://localhost:5000/api`

## Notes

- Many legacy frontend files are still present but were empty in the original folder snapshot.
- The rebuilt frontend intentionally uses a single, self-contained app shell so the project can run again without depending on those empty modules.

## Deploy production

This project should be deployed as:

- `frontend`: static build
- `backend`: Node.js service
- `database`: MongoDB Atlas

### 1. MongoDB Atlas

Create a database user and set `MONGO_URI` in `backend/.env` or your hosting environment:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/laptop_shop?retryWrites=true&w=majority&appName=Nodejs
```

Notes:

- Replace `USERNAME`, `PASSWORD`, and `YOUR_CLUSTER`
- If your password contains special characters, URL-encode it
- Make sure Atlas Network Access allows your server IP, or use `0.0.0.0/0` temporarily while testing

### 2. Backend on Render

This repo includes `render.yaml` for the backend service.

Required environment variables on Render:

- `MONGO_URI`
- `JWT_SECRET`
- `OPENAI_API_KEY` if you want AI features enabled

Start command used by Render:

```bash
npm start
```

Render will expose a URL similar to:

```text
https://sell-tezz-api.onrender.com
```

### 3. Frontend build

Create `frontend/.env` for production:

```env
VITE_API_URL=https://your-backend-domain/api
```

Then build:

```bash
cd frontend
npm install
npm run build
```

Upload the contents of `frontend/dist` to your static hosting or `public_html`.

### 4. Domain setup

Recommended setup:

- `greenbin.id.vn` -> frontend hosting
- `api.greenbin.id.vn` -> backend service

Typical DNS:

- `greenbin.id.vn` or `www.greenbin.id.vn`: `A` or `CNAME` to frontend hosting
- `api.greenbin.id.vn`: `CNAME` to your Render backend hostname

### 5. iNET hosting note

Your current iNET hosting shown in the screenshots is WordPress Hosting. That is suitable for the built frontend files, but not for the Express backend.

Use:

- iNET hosting for `frontend/dist`
- Render/Railway/VPS for the Node.js backend
