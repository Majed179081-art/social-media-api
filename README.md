# Social Media API

Backend API for a social media application built with Node.js, Express, and MongoDB.

## Features
- 🔐 JWT Authentication with Refresh Tokens
- 📝 Posts with images
- 💬 Comments with images
- 👥 Follow/Unfollow system
- 🔔 Notifications
- 💬 Real-time chat with encryption
- 🔒 Security (Helmet, Rate Limiting, XSS, NoSQL Injection)
- 📚 Swagger Documentation

## Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- Socket.io (Real-time chat)
- JWT + bcrypt

## Live API
[https://social-media-api.onrender.com](https://social-media-api.onrender.com)

## Documentation
[https://social-media-api.onrender.com/api-docs](https://social-media-api.onrender.com/api-docs)

## Run Locally

```bash
# Install dependencies
npm install

# Set environment variables
cp .env.example .env

# Run
npm run dev