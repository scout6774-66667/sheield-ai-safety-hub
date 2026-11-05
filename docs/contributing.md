# Contributing to SHEield AI

Thank you for your interest in contributing to **SHEield AI**. We welcome contributions from developers, security researchers, and safety advocates.

---

## Code of Conduct

All contributors and maintainers are expected to uphold a respectful, inclusive, and professional environment free from harassment.

---

## Development & Contribution Workflow

### 1. Fork & Clone the Repository

```bash
git clone https://github.com/your-username/sheield-ai-safety-hub.git
cd sheield-ai-safety-hub
```

### 2. Create a Topic Branch

Use structured, descriptive branch names:

- `feat/feature-name` (New features)
- `fix/bug-description` (Bug fixes)
- `docs/documentation-update` (Documentation improvements)
- `refactor/subsystem-name` (Code restructuring)

```bash
git checkout -b feat/dynamic-route-risk-scoring
```

### 3. Install Dependencies & Configure Environment

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
```

### 4. Code Standards & Formatting

Before committing changes, ensure your code adheres to ESLint and Prettier rules:

```bash
# Run ESLint validation
npm run lint

# Format codebase with Prettier
npm run format

# Verify production build compilation
npm run build
```

---

## Commit Guidelines

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat: add Google ML Kit OCR integration in Android app`
- `fix: prevent duplicate contact creation in profile server function`
- `docs: update deployment guide for PostgreSQL SSL connections`
- `refactor: extract route risk scoring into dedicated utility module`

---

## Submitting Pull Requests

1. Push your branch to your GitHub fork:
   ```bash
   git push origin feat/dynamic-route-risk-scoring
   ```
2. Open a Pull Request against the `main` branch of the upstream repository.
3. In your PR description, detail:
   - The problem addressed or capability introduced.
   - Any database schema migrations or environment variable changes required.
   - Verification and testing steps performed.
   - Relevant issue numbers (e.g., `Closes #42`).

---

## Security Vulnerability Reporting

If you discover a security vulnerability in SHEield AI (particularly regarding authentication, cryptographic keys, or emergency telemetry exposure), **do not open a public GitHub issue**. Instead, report it privately to the maintainers via email or GitHub Security Advisories.

---

## Cross References

- [Installation Guide](getting-started/installation.md)
- [Development Workflow](getting-started/development.md)
- [System Architecture Overview](architecture/overview.md)
- [Implementation Status](project/implementation-status.md)
