# Test and verification notes

## Automated checks

Run from the root:

```bash
npm test
npm run test:db
npm run build
```

- API tests use real Express HTTP requests against an injectable, in-memory repository. They check CRUD, validation, invalid IDs, missing records, malformed JSON, unknown routes and sanitized error responses.
- Schema tests check Mongoose validation without a database.
- The separate MongoDB integration test uses an isolated ephemeral real MongoDB process and checks persisted records directly with Mongoose. No production/development data is modified.

## Initial verification in the development workspace

| Check | Actual result |
| --- | --- |
| `npm test` | PASS — 9 tests (HTTP workflow, validation, errors, Mongoose schema) |
| `npm run test:db` | PASS — 1 test against real isolated MongoDB 7.0.24 |
| `npm run build` | PASS — Vite production bundle |
| Browser workflow with actual MongoDB | PASS — created, refreshed, searched, filtered, edited, deleted with confirmation; checked persisted records directly |
| Urgent view | PASS — 3 unresolved high/critical sample bugs shown |
| Mobile 390px viewport | PASS — no horizontal document overflow |
| Escape key | PASS — create dialog closed |
| Browser page errors | PASS — none observed |

During testing, the temporary MongoDB process initially failed to start in the restricted development environment. Configuring the ephemeral test process to use TCP without Unix sockets or diagnostic collection resolved the issue. A browser check also exposed an ambiguous form select label; adding explicit accessible names allowed the priority and status controls to be found reliably. The revised build and workflows passed.

Screenshots in the repository were captured from this actual MongoDB-backed browser run. Test data is fictional. These checks do not replace your own local verification with your own MongoDB configuration.

## Candidate verification on Windows

| Check | Actual outcome |
| --- | --- |
| Node.js and Git | Node v26.14.0, Git v2.56.1.windows.2 |
| `npm.cmd ci` | Dependencies installed; audit reported 4 critical findings |
| `npm.cmd test` before Code0 changes | PASS — 9 tests |
| MongoDB Atlas connection | Connected successfully after correcting database user credentials and encoding the connection URI |
| Application launch | Candidate confirmed the app was running with Atlas connected |
| `npm.cmd test` after Code0 changes | PASS — 10 tests, 0 failures; includes invalid PUT regression and refined assertions/cleanup |
| `npm.cmd audit` | 4 critical findings in MongoDB driver dependency chain; remediation pending |
| Candidate-side isolated integration test and build | PASS - 1 real MongoDB integration test and production build completed successfully on Windows. |

The candidate-side API tests use a test repository, not the Atlas cluster. The successful Atlas connection is separate evidence. Do not confuse the two.

## Manual test checklist — complete during candidate verification

| Scenario | Expected result | Actual result |
|---|---|---|
| Open application after starting database/API | Dashboard loads, counts correct | Pending |
| Create a new valid bug | New row, success message, totals update | Pending |
| Enter empty/invalid text | Form cannot save, or field error appears | Pending |
| Search a known title / ID | Matching row appears | Pending |
| Search nonexistent text | No matching bugs state | Pending |
| Filter by status and priority | Only matching bugs shown | Pending |
| Click Needs attention | Unresolved High and Critical reports only | Pending |
| Sort priority | Critical → High → Medium → Low | Pending |
| Edit report and resolve it | Updated row and stats | Pending |
| Cancel deletion | Record remains | Pending |
| Confirm deletion | Record removed, totals update | Pending |
| Refresh browser after create/update/delete | Changes persist in MongoDB | Pending |
| Stop API, refresh, restart API and retry | Error displayed, retry recovers | Pending |
| Resize to phone width | No horizontal page overflow; cards usable | Pending |
| Open/close modal using keyboard | Focus remains in dialog, Escape closes | Pending |

## Demo recording / screenshots

1. Run the app and optionally seed the empty collection.
2. Review the supplied screenshots; optionally replace them with your own after local verification.
3. In a 60–90 second recording, create a bug, search/filter, change its status, refresh to demonstrate persistence, and delete it.
4. Save screenshots in `screenshots/` and add Markdown image links in README. Do not show database credentials.
5. Replace pending test results above with what you observed.

## Useful API checks in Postman

Base URL: `http://localhost:5000/api`.

- GET `/bugs`: expect 200.
- POST `/bugs`: use the example JSON in README, expect 201 and copy returned `_id`.
- GET `/bugs/<id>`: expect 200.
- PUT `/bugs/<id>`: send the complete object with status changed to Resolved, expect 200.
- DELETE `/bugs/<id>`: expect 204.
- GET that ID again: expect 404.
- GET `/bugs/bad-id`: expect 400.
- POST an invalid priority: expect 400.
