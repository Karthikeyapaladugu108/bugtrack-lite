# Code0 development experience

## Environment and scope

**Project:** BugTrack Lite — MERN stack  
**Tool:** CodeZero AI IDE, by Frigga Labs (`frigga.code0`)  
**IDE:** Visual Studio Code on Windows  
**Provider used for the successful activities:** Code0 with the OpenRouter free-model provider

The initial project, documentation, baseline tests and example screenshots were prepared with ChatGPT assistance. I then installed the required Code0 extension and used it for the following three specific development interactions in the actual project workspace. These entries describe the actual activity, not planned or fabricated usage.

## Activity 1 — Application understanding and architecture analysis

**Prompt:** Analyze my BugTrack Lite MERN project. Explain the application architecture, folder structure, MongoDB data model, REST API endpoints, and how data flows between React, Express and MongoDB. Do not modify any files yet.

I supplied the location of the open project on Windows and asked Code0 to inspect the `client` and `server` directories, package metadata and README, without accessing `.env` credentials.

**Code0's assistance:** Its analysis explained the layered request path from React to the fetch service, Express routes, validation middleware, controllers, MongoDB repository and Mongoose model. It identified the four editable bug fields, timestamps, API routes, injected test repository, error handling and local-workspace limitations.

**My verification:** I started the application with my MongoDB Atlas database connected. I ran the API and schema test suite on Windows; the original 9 tests passed. These checks validate the application startup and the main API/schema workflows described in the analysis; they do not independently prove every detail of the AI's explanation.

**Final outcome:** A clearer understanding of the codebase, which helps explain the application in the interview. No files were modified during the architecture analysis.

## Activity 2 — Automated regression test development

**Prompt:** Review server/tests/api.test.js and server/src/middleware/validation.js. Add an automated test that checks an invalid PUT request returns HTTP 400 and leaves the existing bug record unchanged. Explain the implementation. Do not modify unrelated files or access .env credentials.

**Code0's assistance:** It added a regression test titled `invalid PUT request returns 400 and leaves the bug unchanged` to `server/tests/api.test.js`. The test creates a baseline bug through the API, submits an update with an invalid whitespace-only title and invalid status, expects HTTP 400, and re-fetches the record to check title, description, priority and status.

**My verification:** I independently ran `npm.cmd test`. The new test passed. It verifies that validation prevents invalid changes before the controller writes to the repository. This test uses the in-memory repository through real HTTP requests, not the Atlas database.

**Final outcome:** API regression coverage increased from 9 to 10 total API/schema tests. All 10 passed with zero failures.

## Activity 3 — Refine error assertions and clean up test data

**Prompt:** Refine the newly added invalid PUT test to verify the field-specific errors and clean up its created test record after execution. Keep the change limited to this test.

**Code0's assistance:** In a distinct follow-up interaction, it expanded the test introduced in activity 2 to parse the HTTP 400 response, assert that errors for the `title` and `status` fields are present, and issue a DELETE request to remove the created test record after the successful assertions.

**My verification:** I independently ran the complete `npm.cmd test` suite again after the refinement. All 10 tests passed. The invalid update test still confirmed all four original fields remained unchanged; the added field-error assertions and cleanup ran as part of the passing test.

**Final outcome:** More precise validation regression coverage and test-record cleanup with no regression in the existing suite. This was a separate refinement task on the same test, not an additional test case. A future robustness improvement would be to place cleanup in a `finally` block so it also executes when an assertion fails.

## Independent test evidence

Actual candidate terminal result following the Code0 changes:

```text
> node --test tests/api.test.js tests/validation.test.js

✔ complete create, list, get, update and delete workflow
✔ invalid input receives field-specific 400 response
✔ invalid PUT request returns 400 and leaves the bug unchanged
✔ invalid ID, unknown ID, unknown route and malformed JSON are handled
✔ database failure is returned as a safe 500 response
✔ accepts valid details and trims text
✔ rejects blank text, invalid enums and unexpected fields
✔ rejects over-length and non-string fields
✔ rejects null and arrays
✔ Mongoose schema independently enforces required fields and enum values
tests 10
pass 10
fail 0
```

## Reflection

The most useful part of Code0 was its ability to use repository context and propose a narrowly scoped improvement. I kept the application's scope small and chose not to add authentication or unrelated functionality. I independently verified the test changes rather than relying only on the AI's claim that they worked.

I also ran a dependency audit. It reported four critical findings associated with the MongoDB driver dependency chain. I did not accept a forced breaking upgrade without regression testing. A further Code0-assisted audit review was attempted but could not complete after the free-model quota was exhausted, so that attempt is **not** counted as a completed activity. Dependency remediation remains a known limitation.
