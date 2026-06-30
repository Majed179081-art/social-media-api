# Social Media API

Backend API for a social media application built with Node.js, Express, and MongoDB.

## Features
- 🔐 JWT Authentication with Refresh Tokens (httpOnly cookies)
- 📝 Posts with image upload (Multer + Cloudinary)
- 💬 Comments with image support
- 👥 Follow/Unfollow system
- 🔔 Real-time Notifications
- 💬 Real-time chat with end-to-end encryption (AES-256)
- 🔒 Advanced Security (Helmet, Rate Limiting, XSS, NoSQL Injection)
- 📚 Swagger API Documentation
- 🛡️ Login Attempts Protection
- 🗂️ Saved Posts
- 🔍 Search (Users & Posts)
- 📊 Admin Dashboard (Reports, Hidden Content)

## Tech Stack
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **Socket.io** (Real-time chat)
- **JWT** + **bcryptjs**
- **Multer** (Image upload)
- **Cloudinary** (Cloud storage)
- **Helmet, express-rate-limit, xss-clean, hpp**

## Live API
[https://social-media-api--naz179081.replit.app](https://social-media-api--naz179081.replit.app)

## API Documentation (Swagger)
[https://social-media-api--naz179081.replit.app/api-docs](https://social-media-api--naz179081.replit.app/api-docs)

## GitHub Repository
[https://github.com/Majed179081-art/social-media-api](https://github.com/Majed179081-art/social-media-api)

## Run Locally

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- Cloudinary account (for image upload)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Majed179081-art/social-media-api.git
cd social-media-api

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env

# 4. Update .env with your credentials
