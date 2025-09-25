# Copilot Instructions for AUTHENTICATION Project

## Project Overview
This is a Node.js authentication service using Express and MongoDB. It provides user registration with email verification, using JWT for tokens and Nodemailer for sending emails. The codebase is organized by feature and responsibility.

## Architecture & Data Flow
- **Entry Point:** `server.js` initializes Express, loads DB config, and mounts the user router.
- **Database:** MongoDB connection is configured in `config/database.js` using environment variables.
- **Models:** User schema is defined in `Models/userModels.js` (fields: firstname, lastname, email, password, isVerified).
- **Controllers:** Main logic (e.g., `signUp`) is in `controller/userController.js`. Handles hashing, user creation, JWT generation, and triggers email sending.
- **Routing:** All user-related routes are in `Router/userRouter.js` (currently only POST `/user` for signup).
- **Email:** `middlewares/nodemailer.js` sends emails using credentials from environment variables. Email templates are in `utils/emailTemplate.js`.

## Key Patterns & Conventions
- **Environment Variables:** All secrets (DB URI, mail credentials, JWT secret) are loaded from `.env`.
- **Async/Await:** All DB and email operations use async/await.
- **Lowercase Emails:** Emails are normalized to lowercase before storage and lookup.
- **Password Hashing:** Uses bcrypt with 10 salt rounds.
- **JWT:** Tokens are signed with `process.env.JWT_SECRET`, expire in 1 hour, and used for verification links.
- **Email Verification:** Signup triggers an email with a verification link containing a JWT.
- **Modular Structure:** Each major concern (routing, models, controllers, email, config) is in its own directory.

## Developer Workflows
- **Start Server:**
  ```bash
  node server.js
  ```
- **Environment Setup:**
  - Create a `.env` file with:
    - `MONGODB_URI`, `JWT_SECRET`, `SERVICE`, `MAIL_HOST`, `APP_USER`, `APP_PASSWORD`
- **Testing:** No test scripts or test files are present by default.
- **Debugging:** Use `console.log` for debugging (see usage in controller and email sender).

## Integration Points
- **MongoDB:** All user data is stored in MongoDB.
- **Nodemailer:** Used for transactional emails (signup verification).
- **JWT:** Used for secure verification links.

## Examples
- **Signup Flow:**
  1. POST `/user` with `{ firstname, lastname, email, password }`
  2. Controller checks for existing user, hashes password, saves user, generates JWT, sends verification email.
  3. Email template is rendered with verification link.

## Important Files
- `server.js` (entry point)
- `config/database.js` (DB connection)
- `Models/userModels.js` (user schema)
- `controller/userController.js` (signup logic)
- `middlewares/nodemailer.js` (email sending)
- `utils/emailTemplate.js` (HTML email template)
- `Router/userRouter.js` (routes)

## Project-Specific Notes
- All user registration logic is centralized in the signup controller.
- Email sending is abstracted via a middleware for easy reuse.
- No frontend or test coverage included; this is a backend-only service.

---

**If any section is unclear or missing, please specify what needs improvement or additional detail.**
