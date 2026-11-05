# Troubleshooting & Common Issues

This guide addresses common problems encountered during local setup, database connections, building, and Android compilation in **SHEield AI**.

---

## 1. Database & Prisma Issues

### Error: `Can't reach database server at localhost:5432`

- **Cause**: PostgreSQL service is stopped, misconfigured, or the connection string in `.env` is incorrect.
- **Solution**:
  1. Confirm PostgreSQL is running:
     ```bash
     pg_isready -h localhost -p 5432
     ```
  2. Verify credentials in `.env`:
     ```env
     DATABASE_URL="postgresql://[USER]:[PASSWORD]@localhost:5432/[DB_NAME]?schema=public"
     ```
  3. Ensure the target database exists in PostgreSQL:
     ```bash
     createdb sheield_safety_db
     ```

### Error: `Prisma Client has not been generated` or Type Errors on `db.user`

- **Cause**: Prisma schema changes were made without regenerating the client library.
- **Solution**:
  ```bash
  npx prisma generate
  ```
  Note that generated files output to `src/generated/prisma` as configured in `prisma/schema.prisma`.

---

## 2. Authentication & Session Issues

### Error: `Unauthorized` or Immediate Redirect to Login

- **Cause**: The `sheield_session` cookie is missing, expired, or failed signature verification against `JWT_SECRET`.
- **Solution**:
  1. Ensure your browser allows cookies on `localhost`.
  2. Clear browser cookies and log in again via `/login`.
  3. Check server console logs to verify that `JWT_SECRET` has not been changed while active sessions exist.

### Error: `crypto.subtle is undefined`

- **Cause**: The Web Crypto API requires a Secure Context (HTTPS or `http://localhost`). Accessing the development server over a raw local network IP (e.g., `http://192.168.x.x:3000`) without HTTPS may disable subtle crypto in some browsers.
- **Solution**: Use `http://localhost:3000` or configure an HTTPS development tunnel.

---

## 3. Web Build & Runtime Issues

### Error: `Port 3000 is already in use`

- **Cause**: Another instance of the Vite dev server or a background Node.js process is bound to port 3000.
- **Solution**:
  - Identify and terminate the process:
    ```bash
    # On macOS / Linux
    lsof -i :3000
    kill -9 <PID>
    ```
  - Or let Vite automatically bind to the next available port (e.g., 3001).

### Build Error: `Cannot find module '@tanstack/react-start/server-entry'`

- **Cause**: Dependency mismatch or corrupted cache in `.output/` or `node_modules/`.
- **Solution**:
  ```bash
  rm -rf node_modules .output .nitro
  npm install
  npm run build
  ```

---

## 4. Android Build Issues

### Error: `Android SDK Platform 34 not found`

- **Cause**: Android Studio does not have API 34 installed.
- **Solution**: Open **Android Studio > Tools > SDK Manager**, select **Android 14.0 ("UpsideDownCake") / API Level 34**, and install the platform and build tools.

### Error: `Gradle sync failed: Unsupported class file major version`

- **Cause**: Incompatible JDK version configured in Android Studio.
- **Solution**:
  1. Go to **Preferences / Settings > Build, Execution, Deployment > Build Tools > Gradle**.
  2. Set **Gradle JDK** to **Java 17** (or Java 21).

### Error: `Permissions Denied for Camera / Fine Location`

- **Cause**: Runtime permissions were denied by the Android emulator/device user.
- **Solution**:
  - In Android settings for SHEield AI, navigate to **App Permissions** and toggle **Location** and **Camera** to "Allow while using app".

---

## Cross References

- [Installation Guide](installation.md)
- [Environment Guide](environment.md)
- [Server Functions Documentation](../backend/server-functions.md)
- [Android Architecture](../architecture/android-architecture.md)
