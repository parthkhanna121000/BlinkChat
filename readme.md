# BlinkChat – Real-Time Chat Platform with AI Integration

**Technologies:** MERN Stack, Socket.IO, RabbitMQ, Redis, TypeScript, TailwindCSS, Framer Motion, Docker

**Project Duration:** Nov 2025 – Feb 2026 (Ongoing)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Frontend](#frontend)
- [Backend](#backend)
- [AI Integration](#ai-integration)
- [Setup & Installation](#setup--installation)
- [Usage](#usage)
- [Folder Structure](#folder-structure)
- [License](#license)

---

## Overview

BlinkChat is a **real-time messaging platform** designed for modern teams. It combines WebSocket-powered instant messaging with AI-powered productivity tools while ensuring enterprise-grade performance and security.

---

## Features

**Core Features:**

- Real-time chat using Socket.IO
- AI-powered Smart Reply, Summarization, and Task Detection
- Optimistic UI updates and typing indicators
- Draft persistence per conversation

**User Experience:**

- Text input with auto-resize and emoji picker
- File attachments with upload progress
- Dark mode support and mobile responsiveness
- Accessible UI with keyboard navigation

**Security & Performance:**

- JWT-based authentication
- Redis caching for faster performance
- Microservices architecture with RabbitMQ communication

---

## Architecture

- **Frontend:** React, TypeScript, TailwindCSS, Framer Motion
- **Backend:** Node.js, Express, Microservices (Chat, User, Mail, AIService)
- **Real-Time Communication:** Socket.IO + Redis adapter
- **AI Integration:** OpenAI GPT-4 Turbo for Smart Reply, Summarization, and Tone Adjustments
- **Database:** MongoDB (TimeSeries optimized)
- **Containerization:** Docker for frontend and backend services
- **Messaging Queue:** RabbitMQ for async microservices communication

---

## Frontend

- React + TypeScript SPA
- Components for Navbar, ChatBody, MessageInput, Features
- Zustand for state management
- AI features integrated in `MessageInput` component

---

## Backend

- Node.js microservices:
  - **Chat Service:** Handles messages, rooms, and real-time events
  - **User Service:** Authentication and profile management
  - **Mail Service:** OTP and notifications
  - **AI Service:** Handles AI API calls (OpenAI GPT-4 Turbo)
- API Endpoints for messages, uploads, AI suggestions, summarization, and tasks

---

## AI Integration

- GPT-4 Turbo used for:
  - Smart Reply Suggestions
  - Summarization of chat threads
  - Tone adjustment / rewriting messages
  - Task extraction
- AI Service communicates via REST API (`/api/ai/...`) and integrates with frontend `MessageInput` component
- Requires **OpenAI API key** in `.env` file

Example `.env`:
