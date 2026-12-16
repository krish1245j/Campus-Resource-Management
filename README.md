# Campus Desk

Campus resource management with Express, Mongoose, MongoDB, React, Vite and Tailwind CSS. Use Node.js 24 with npm and a running MongoDB server. Tested on Windows with Node 24.12 and MongoDB 8.2.

## Quick local demo

Start MongoDB on 127.0.0.1 port 27017. Open two terminals in the extracted CampusResourceManagement folder.

**Terminal 1 — API**

```sh
cd backend
npm ci
npm run setup
npm start
```

Run setup once. It creates backend/.env with a random signing key and seeds admin@example.edu in the local campus_resources database. **Save the generated administrator password when it appears in the terminal.** Only its bcrypt hash is stored. Setup leaves existing configuration and accounts intact. If MongoDB was offline, start it and retry setup. On subsequent launches just run npm start from backend.

**Terminal 2 — web app**

```sh
cd frontend
npm ci
npm run dev
```

Open [Campus Desk](http://localhost:5173). The API defaults to http://localhost:3000/api. If PowerShell blocks npm.ps1, use npm.cmd in place of npm.

1. Choose **Administrator**, sign in and use **Add resource**. The catalog starts empty.
2. Open a separate browser profile or private window. Select **Create account**, register a student and choose **View & request**. Pick a future time window and submit.
3. In the administrator window, refresh the overview. Approve a request before it starts or reject it with an optional message. Students can review decisions under **My bookings** and cancel pending or approved bookings.
4. For a quick handoff demo, set the start a couple of minutes ahead and approve immediately. In **Bookings**, use **Collect** during the reserved period and **Return** once all units come back. Use the refresh button to get current data. Times display in the browser's local zone.

## Custom configuration

For a separate MongoDB instance, skip quick setup. Copy backend/.env.example to backend/.env, configure MONGO_URI with a database name and set JWT_SECRET to a new random value. Generate one locally with the following command.

```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Set ADMIN_EMAIL, ADMIN_NAME, ADMIN_DEPARTMENT and ADMIN_PASSWORD in backend/.env. Choose a strong password of at least 8 characters and at most 72 UTF-8 bytes. Run `npm run seed` from backend, then clear ADMIN_PASSWORD from the file. The seed command never replaces an existing account. To create another administrator, use a different email. Public administrator registration is disabled.

Departments are CS, ACCOUNTS, CHEMISTRY and MATH. Student degrees are BCA, BCOM, BA and BSC.

Set PORT and CLIENT_ORIGIN in backend/.env if using other ports or hosts. CLIENT_ORIGIN accepts comma-separated browser origins without trailing slashes. For a different API URL copy frontend/.env.example to frontend/.env and set VITE_API_URL including /api. Restart after changes. Never put secrets in a VITE variable. Use `npm run build` in frontend to build and `npm run preview` to preview after stopping the dev server.

## Repairs and booking rules

- Preserved the Express routes, controller structure and Mongoose collections. Fixed missing JWT imports, roll number persistence, creator IDs, invalid admin creation, input checks and startup order. The API waits for MongoDB and indexes before listening.
- Student and administrator logins issue two-hour bearer tokens. Server middleware enforces USER and ADMIN roles. Passwords are bcrypt hashed, excluded from normal queries and omitted from responses. The client clears invalid sessions.
- The catalog shows free units now. Resource details check the requested interval. Pending requests do not reserve stock. Approval rechecks peak simultaneous usage, allowing adjacent reservations and preventing excessive reductions to stock. Overdue items remain unavailable until returned.
- Conditional status updates protect against conflicting decisions. **Run one API process** for this demo. Approval, collection and inventory edits use a per-resource lock in that process. Multiple replicas would need database-level coordination.

## Verification

From backend, run `npm test` with local MongoDB available. Tests create and drop a randomly named local test database, independent of MONGO_URI. TEST_MONGO_PORT defaults to 27017. The test server uses a temporary port.

- Clean installs with npm ci and quick setup succeeded on a separate local MongoDB port. All 9 Node tests passed. Coverage includes registration, hashes, both logins, expired and malformed tokens, role checks, inventory, availability, overlaps, simultaneous approval, rejection messages, history isolation, cancellation, collection and return.
- The Vite production build passed. A separate Chrome walkthrough against the running API passed desktop administrator login, creation and editing, mobile-width student registration and login, requests, rejection messages, approval, cancellation, collection, return and invalid-session handling. Test booking dates were advanced directly in the isolated database to exercise handoffs and overdue stock without waiting. Only the Node test suite is bundled.

