# Quiz Builder API

A backend API for creating, publishing, and taking quizzes.  
Built as part of a technical assessment.

---

## Features

- Email/password authentication using JWT
- Quiz creation with single and multiple choice questions
- Publish-only workflow (immutable after publish)
- Scoring logic with positive and negative marking
- One submission per user per quiz
- Trivia-based question generation from Open Trivia API

---

## Tech Stack

- Node.js
- NestJS
- PostgreSQL
- Prisma ORM
- JWT Authentication

---

## Architecture Overview

- RESTful API design
- Modular NestJS structure
- Trivia questions fetched on startup and stored in memory
- Separation of concerns between quiz, submission, and trivia services

---

## Setup Instructions

```bash
npm install
npx prisma migrate dev
npm run start:dev
```
