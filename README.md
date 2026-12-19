# BugTrack Lite

A compact MERN issue tracker for an individual developer or a small local workspace. It turns scattered bug reports into a single searchable, prioritized list and provides a clear picture of unresolved work.

The app is intentionally small: one domain (bugs), one MongoDB collection, one responsive workspace and a focused REST API. No account system, paid services or unrelated features are required.

## Features

- Create, read, edit and delete bug reports with confirmation before deletion.
- Set priority (Low, Medium, High, Critical) and status (Open, In Progress, Resolved).
- Search by title, description or displayed bug ID; filter by status and priority; sort by date or priority.
- Overview of total, unresolved and resolved issues, plus an actionable "Needs attention" view for unresolved high/critical bugs.
- Client and server-side validation, loading/empty/error states, feedback after successful changes and responsive mobile layout.
- Persistent MongoDB storage and opt-in fictional sample data.

## Tech stack

| Layer | Technology |
| --- | --- |
| Interface | React, Vite, CSS, Lucide React icons |
| API | Node.js, Express 5 |
| Data | MongoDB, Mongoose |
| Verification | Node test runner; real HTTP API tests; optional ephemeral MongoDB integration test |
| Development | npm workspaces, Git, VS Code |

## Architecture

```mermaid
flowchart LR
    UI[React components] --> Service[Fetch API service]
    Service -->|JSON / REST| Routes[Express routes]
    Routes --> Validation[Validation middleware]
    Validation --> Controller[Bug controller]
    Controller --> Repository[Mongo repository]
    Repository --> Model[Mongoose model]
    Model --> DB[(MongoDB)]
    Controller --> Errors[Central error handler]
```

The React client keeps the fetched list in state. Search, filter, sort and dashboard totals derive from this list. Edits are sent to the API; the client only updates its state after a successful response. The Express router validates requests and delegates to the controller. The repository encapsulates database operations, and the Mongoose schema enforces the data model. An injectable repository lets API tests exercise real HTTP requests independently of a MongoDB process.

```text
bugtrack-lite/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/     # sidebar, summary, issue table, form, delete dialog
│   │   ├── services/       # fetch-based API client
│   │   ├── App.jsx         # state, filtering and workflows
│   │   ├── constants.js
│   │   ├── main.jsx
│   │   └── styles.css
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/         # database connection
│   │   ├── models/         # Mongoose bug schema
│   │   ├── repositories/   # database CRUD
│   │   ├── controllers/    # HTTP responses
│   │   ├── routes/         # REST paths
│   │   ├── middleware/     # validation and error handling
│   │   ├── app.js          # Express application
│   │   ├── server.js       # connects to DB, starts listener
│   │   └── seed.js         # optional example data
│   ├── tests/
│   └── .env.example
├── docs/
├── screenshots/
├── CODE0-EXPERIENCE.md
├── README.md
└── package.json
```

## Setup and installation

**Prerequisites:** Node.js 20.19+ (22 LTS or later recommended), npm, VS Code, and a MongoDB instance (local Community Server or Atlas).

From the repository root:

```bash
npm ci
```

Create `server/.env` by copying `server/.env.example`.

Windows PowerShell:
```powershell
Copy-Item server/.env.example server/.env
```

macOS/Linux:
```bash
cp server/.env.example server/.env
```

For a local MongoDB instance running on port 27017, the default connection string is ready:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/bugtrack_lite
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Alternatively, create a MongoDB Atlas cluster, database user and network access rule for your own IP, and use its connection string in `MONGODB_URI` with the database name `bugtrack_lite`. Use a dedicated development database. Keep credentials in your local environment file, not in Git. Escape special characters in the password when needed.

### Run the application

Start MongoDB before starting the application. From the root:

```bash
npm run dev
```

Open **http://localhost:5173**. The Vite development server proxies `/api` to Express at port 5000. You can verify the API with **http://localhost:5000/api/health**.

Optional, in a separate terminal:

```bash
npm run seed
```

This inserts seven fictional examples only if the collection is empty. It never deletes existing data. Reload the UI to see them.

### Production build (locally)

```bash
npm run build
npm start
```

Open http://localhost:5000. Express serves the built React files and API from one origin. If a separate frontend deployment is needed, configure `client/.env` with `VITE_API_URL=https://your-api-host/api`, set `CLIENT_ORIGIN` in the backend to the exact frontend origin, and rebuild the frontend. Changing the development API port also requires updating the Vite proxy in `client/vite.config.js`.

## Data model

MongoDB collection: `bugs` (Mongoose pluralizes the model name).

| Field | Type | Rules |
| --- | --- | --- |
| `_id` | ObjectId | Generated by MongoDB |
| `title` | String | Required, trimmed, 3–100 characters |
| `description` | String | Required, trimmed, 5–2000 characters |
| `priority` | String | Low, Medium, High, Critical |
| `status` | String | Open, In Progress, Resolved |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

## REST API

| Method | Endpoint | Response |
| --- | --- | --- |
| GET | `/api/health` | 200 process health |
| GET | `/api/bugs` | 200 list |
| GET | `/api/bugs/:id` | 200 bug |
| POST | `/api/bugs` | 201 created bug |
| PUT | `/api/bugs/:id` | 200 updated bug |
| DELETE | `/api/bugs/:id` | 204 no content |

POST and PUT require all four editable fields. Successful bug responses use `{ "data": ... }`. Invalid input returns 400 with a message and, when applicable, field errors; nonexistent records return 404. Unexpected errors return 500 without leaking stack traces.

Example request body:

```json
{
  "title": "Login button does not respond",
  "description": "On a narrow screen, clicking Login does not submit the form.",
  "priority": "High",
  "status": "Open"
}
```

## Testing

```bash
npm test
npm run test:db
npm run build
```

The first command tests validation and real HTTP behavior using a controlled in-memory test repository. It does not claim MongoDB persistence. The second starts an actual isolated MongoDB process using mongodb-memory-server and checks that the API writes, reads, updates and deletes real records. Its first run may download a MongoDB binary. Initial verification (ChatGPT-assisted development environment): 9 API/schema tests and 1 isolated real MongoDB integration test passed; the production build and browser CRUD workflow succeeded. Candidate verification on Windows: after the Code0-assisted test changes, `npm.cmd test` passed all 10 tests with no failures. The candidate also connected the application successfully to their own MongoDB Atlas cluster and started the app. See [testing notes](docs/TESTING.md) for the distinction between baseline and candidate verification.

## Screenshots / demonstration

The screenshots below show the running React app connected through Express to a real, isolated MongoDB process with fictional seeded data.

![Dashboard with bug overview, search, filters and list](screenshots/dashboard.png)

![New bug form with title, description, priority and status](screenshots/new-bug.png)

[View the responsive mobile screenshot](screenshots/mobile.png).

For submission, also verify the app with your own MongoDB configuration and optionally record a brief demonstration showing CRUD and persistence.

## AI development experience: Code0

I used the **CodeZero AI IDE (Code0) VS Code extension by Frigga Labs** to understand the implementation and improve its test coverage. The initial application and baseline automated tests were prepared with ChatGPT assistance; the three specific Code0 interactions below were performed subsequently in my VS Code workspace.

| Activity | Code0 assistance | Independent verification and outcome |
| --- | --- | --- |
| 1. Understand the application | Analyzed the client and server structure, Mongoose schema, routes, validation, repository and UI-to-API data flow. | Started the application with MongoDB Atlas and ran the existing API/schema tests. The analysis was consistent with the running application and test output. No source files were changed by this activity. |
| 2. Add a regression test for invalid updates | Added a test to `server/tests/api.test.js` that submits an invalid PUT request and checks that HTTP 400 is returned and all four editable fields remain unchanged. | Ran `npm.cmd test` on Windows; the suite increased from 9 to 10 passing tests. |
| 3. Refine assertions and test-record cleanup | In a separate follow-up request, added assertions for the `title` and `status` field errors and removed the created test record after the successful assertions. This refined the same test introduced in activity 2. | Independently re-ran `npm.cmd test`: 10 passed, 0 failed. The new assertions and cleanup ran without errors. |

See the [detailed Code0 activity log](CODE0-EXPERIENCE.md) for prompts, decisions, test evidence and limitations. Copilot access was unavailable, so I used Code0 through its OpenRouter free-model provider. The later dependency-security review could not be completed through Code0 because the free-model daily request quota was exhausted; it is not counted as a completed activity.

## Known limitations

- Single-user/local workspace; no authentication or authorization. Public GitHub source is fine, but do not expose a writable production API to the internet without access controls.
- List operations fetch all bugs and filter client-side, appropriate for a small dataset; pagination and server-side filtering are future improvements.
- No attachments, assignments, notifications or real-time multi-user synchronization. Use the refresh button to fetch external changes.
- The API health route confirms the process is reachable; it is not a database readiness probe.
- The original real MongoDB integration test and production build passed in the initial development workspace; the final candidate-side integration/build checks should be rerun locally.
- Dependency security: the latest candidate-side `npm audit` reported 4 critical findings in the MongoDB driver dependency chain (Mongoose and mongodb-memory-server). A breaking Mongoose upgrade was suggested. Remediation and regression testing remain open; no clean-audit claim is made. The prototype should remain local until the affected dependencies are upgraded and verified.

## Further reading

- [Code0 extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)
- [Understanding and explaining this project](docs/INTERVIEW.md)
