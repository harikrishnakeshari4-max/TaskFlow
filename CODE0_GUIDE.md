# Code0 usage guide for the Frigga Cloud assessment

The assessment explicitly requires use of the Code0 VS Code extension and a record of 3–5 real development activities.

## Install
1. Open VS Code.
2. Open Extensions (`Ctrl+Shift+X`).
3. Search for **Code0** or open the official listing: https://marketplace.visualstudio.com/items?itemName=frigga.code0
4. Install the extension and follow its sign-in/setup instructions.
5. Open the TaskFlow project folder in VS Code.
6. Use Code0 on a focused task at a time. Review the generated changes before accepting them.

## Suggested real activities and prompts

Use these as prompts while actually working in Code0. Do not paste these into the README as completed work unless you performed the activity and verified the result.

### Activity 1 — Understand the architecture
Prompt: "Review this TaskFlow MERN repository. Explain the request flow from the React task form to the Express route, controller, Mongoose model and MongoDB. Do not change files. Identify any architecture risks."

Verify: Follow the imports yourself and confirm the explanation matches the code.

### Activity 2 — API validation and ownership
Prompt: "Review the task create and update endpoints. Check validation, allowed fields, and whether a user can read or modify another user's tasks. Suggest the smallest safe fixes and explain each change."

Verify: Inspect the middleware and database filters. Test with two different user accounts and invalid payloads.

### Activity 3 — React task workflow
Prompt: "Review the task create/edit modal and task list. Find state or UX issues that could cause stale task data. Suggest a minimal change without replacing the app architecture."

Verify: Create, edit, filter, complete and delete a task in the browser.

### Activity 4 — Debug and test
Prompt: "Review the existing API tests and identify missing high-value cases for TaskFlow. Add tests only for behavior that exists in the API. Explain how to run them."

Verify: Run `npm test`, inspect failures, and confirm the tests use a test database rather than personal or production data.

### Activity 5 — Refactoring and documentation
Prompt: "Review this repository for duplicated logic, unclear names and missing setup instructions. Recommend small maintainability improvements. Do not claim anything has been tested unless it has."

Verify: Review the diff, run the build and tests, and follow the README from a fresh terminal.

## Evidence to retain
For each activity, keep:
- The actual prompt used in Code0
- A short description of the suggested or generated change
- What you inspected or tested independently
- The actual outcome, including any issue that remained

The assessment says you must explain every component. Never accept code you cannot explain.
