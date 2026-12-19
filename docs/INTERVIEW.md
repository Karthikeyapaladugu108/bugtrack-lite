# Explain the implementation in your own words

This is a study guide; verify each answer against the source code and actual running app.

## Why this project?

Relate the problem to your own debugging, API integration and task-management experience. The solution serves a real developer workflow without overbuilding. It extends a basic task list into a prioritized issue tracker with a database-backed REST API.

## Trace a create request

1. New Bug opens the controlled React form. Input values live in React state.
2. The submit handler trims text, calls the API service and awaits its response.
3. fetch posts JSON to `/api/bugs`. Vite forwards it to Express during development.
4. Express JSON middleware parses the body; validation middleware rejects invalid text, enum values and unexpected fields.
5. The controller calls the repository; Mongoose validates and writes a bug document to MongoDB.
6. Express returns 201 with the stored document, including its generated ID and timestamps.
7. The frontend adds that document to state; derived totals and the table update automatically.

## Key questions

- **Why use React state instead of fetching for each search?** The app is deliberately small; client filtering is fast for a small list. Server-side filtering and pagination would be appropriate for large datasets.
- **Why both API and schema validation?** API validation gives useful HTTP errors; Mongoose is another integrity boundary for database writes.
- **Why separate routes, controllers, validation, repository and model?** Each has one responsibility. The repository can be substituted in API tests without changing route behavior.
- **Why PUT rather than PATCH?** The edit form sends all four editable fields. PUT is used for the complete editable record.
- **How is data persisted?** Mongoose connects to MongoDB before listening; the repository reads and writes the bugs collection. UI state is not persistent by itself.
- **How are errors handled?** Client errors have appropriate 400/404 status; unexpected rejected async handlers reach centralized middleware and a safe 500 response. The UI handles loading, failed calls and field errors.
- **Why no authentication?** Assessment scope is small and intended for a local single workspace. A public deployment with writable endpoints would require authentication, access control, rate limiting and stronger operational safeguards.
- **How were tests performed?** Explain the difference between HTTP tests with a substitute repository, Mongoose schema tests, and a real ephemeral MongoDB persistence test. Report only actual results.
- **How did you use Code0?** Explain the actual prompts and changes from your completed activity log, including suggestions you rejected and independently tested.

## GitHub submission checklist

Before publishing:

- [ ] Run and verify CRUD against your MongoDB instance.
- [ ] Complete 3–5 real Code0 activities and revise the README and log.
- [ ] Record screenshots/demonstration and replace pending test results with actual observations.
- [ ] Run npm test, npm run test:db and npm run build.
- [ ] Confirm that server/.env, any Atlas credentials, node_modules and dist are not tracked.
- [ ] Create a public repository named bugtrack-lite (or your preferred unique repository name).
- [ ] Push source, package-lock.json, README, documentation and screenshots.
- [ ] Open the public repo in an unsigned-in browser and ensure the README is readable.
- [ ] Share the verified repository link and any optional demo link before the actual deadline.
