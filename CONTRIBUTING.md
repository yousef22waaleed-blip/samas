# Contributing to SAMAS

Thank you for your interest in contributing to **SAMAS**!

## Getting Started

1. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/samas.git
   cd samas
   ```
2. Make sure you have **Node.js 22.12+** installed (`nvm use` works with the included `.nvmrc`).
3. Install dependencies and start the development server:
   ```bash
   npm install
   npm start
   ```

## Before Opening a Pull Request

- Run TypeScript verification and make sure it passes with zero errors:
  ```bash
  npm run typecheck
  ```
- Verify the production build succeeds:
  ```bash
  npm run build
  ```
- Test both **Dark** and **Light** themes and verify responsive behavior on mobile and desktop viewports.
- Keep commit messages clear and concise.

## Reporting Issues

Use the GitHub Issue templates for bug reports or feature requests, and include steps to reproduce or screenshots when helpful.
