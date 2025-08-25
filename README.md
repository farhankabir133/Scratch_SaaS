# Minimal SaaS Temp Mail

A monorepo SaaS project for anonymous temporary email addresses, using React (Vite) for the frontend and Node.js with Express for the backend. TypeScript for both. Shared .env config. Backend proxies to a free temp-mail API (like 1secmail), provides endpoints to create, poll, and delete temp emails. Frontend auto-creates an email, shows countdown, inbox, and message modal. Minimal UI with Tailwind. Includes README and pnpm workspace setup.

## Features
- Anonymous, no sign-up temp email addresses (10 min lifetime)
- React + Vite frontend (TypeScript, Tailwind)
- Node.js + Express backend (TypeScript)
- Monorepo with pnpm workspaces
- Shared .env config
- Error handling, loading states

## Getting Started

1. **Install dependencies**

   ```sh
   pnpm install
   ```

2. **Start development servers**

   ```sh
   pnpm dev
   ```

   - Frontend: http://localhost:5173
   - Backend: http://localhost:3001

## Project Structure

- `client/` — React frontend (Vite, TypeScript, Tailwind)
- `server/` — Node.js backend (Express, TypeScript)
- `.env` — Shared config

## Requirements
- [Node.js](https://nodejs.org/) >= 18
- [pnpm](https://pnpm.io/) >= 8

---

This project is for demo/educational use. Do not use for sensitive information.
