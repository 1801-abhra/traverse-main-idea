# VS Code extension

## Setup and navigation

Use the repository [setup instructions](../README.md) for workspace dependencies
and the [extension quickstart](./vsc-extension-quickstart.md) to launch the editor
host. Open `vscode-extension` as the editor workspace, not the mono root.
The [webview guide](./webview/README.md) distinguishes the standalone Vite server
from the bundled webview loaded by the extension.

Start with the owner and boundary tests for the area you change.

| Area                                 | Owners                                                                                                                                                                                                                                                | Boundary tests                                                                                                                                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Host activation and webview messages | [extension.ts](./src/extension.ts), [SidebarProvider.ts](./src/panels/SidebarProvider.ts), [message contracts](./src/typings/messages.ts)                                                                                                             | [Registered receiver](./src/panels/SidebarProvider.test.ts)                                                                                                                                      |
| Review admission and uploads         | [reviewCode.ts](./src/commands/reviewCode.ts), [request construction](./src/commands/review-request.ts), [Git file selection](./src/services/git-api.ts)                                                                                              | [Review command](./src/commands/reviewCode.test.ts), [serialized payload](./src/commands/review-request.test.ts), [filesystem containment](./src/services/git-api-workspace-containment.test.ts) |
| Review events and cancellation       | [subscribe.ts](./src/services/subscribe.ts), [event queue](./src/services/event-queue.ts), [cancel-review.ts](./src/services/cancel-review.ts)                                                                                                        | [Subscription](./src/services/subscribe.test.ts), [sidebar cancellation](./src/panels/stop-review.integration.test.ts)                                                                           |
| Persistence and webview projection   | [storage-service.ts](./src/services/storage-service.ts), [storage keys](./src/utils/getStorageKey.ts), [getState.ts](./src/utils/getState.ts), [updateState.ts](./src/utils/updateState.ts), [projection](./src/utils/transform-state-for-webview.ts) | [Storage](./src/services/storage-service.test.ts), [state reads](./src/utils/getState.test.ts)                                                                                                   |
| Login and browser callbacks          | [login.ts](./src/commands/login.ts), [uriHandler.ts](./src/handlers/uriHandler.ts), [token-management.ts](./src/token-management.ts)                                                                                                                  | [Login](./src/commands/login.test.ts), [tokens](./src/token-management.test.ts)                                                                                                                  |
| Webview state and rendering          | [App.tsx](./webview/src/App.tsx), [AppContext.tsx](./webview/src/context/AppContext.tsx), [Sidebar.tsx](./webview/src/Sidebar.tsx), [editor bridge](./webview/src/utils/vscode.ts)                                                                    | [Mounted App](./webview/src/App.test.ts), [Sidebar](./webview/src/Sidebar.test.ts)                                                                                                               |

## Verification

Run these commands from the mono root. Use the root build, typecheck, and test
entry points for dependency ordering and the [shared CPU budget](../scripts/local-cpu-budget.md).
Select the checks needed for the changed boundary.

```sh
pnpm build --filter=coderabbit-vscode --filter=coderabbit-vscode-webview
pnpm typecheck --filter=coderabbit-vscode --filter=coderabbit-vscode-webview
pnpm test --filter=coderabbit-vscode --filter=coderabbit-vscode-webview
```

For a focused test after its workspace dependencies are built, pass the test
path to the package launcher. These commands do not build dependencies.

```sh
pnpm --dir vscode-extension test src/panels/stop-review.integration.test.ts
pnpm --dir vscode-extension/webview test src/App.test.ts
```

Use the [extension context](./src/test-fixtures/extension-context.ts) and
[URI](./src/test-fixtures/vscode-uri.ts) fixtures where they fit. The context
fixture has inert storage, so use the owning storage tests for persistence.
The host and webview have separate Vitest configurations and test commands.

For actual editor review and cancellation behavior, reuse the
[IDE review and cancellation recovery flow](../.agents/skills/e2e-test/scenarios/reviews/get-review.md#ide-review-and-cancellation-recovery).
It requires a running editor host and a ready Hutch backend.
For deterministic simulated-host UI checks, use the
[browser scenarios](./webview/README.md#exercise-browser-scenarios) and
[scenario API tests](./webview/src/dev/scenario-host.test.ts). These checks do
not prove native or backend review execution.
For release artifacts, follow the [publish workflow](../.github/workflows/publish-vscode-extension.yaml)
and [VSIX leak guard](./scripts/check-no-source-leak.mjs), which packages an
artifact. Unit tests and captured editor calls do not prove native delivery or
release artifact contents.

For the isolated native credential-refresh SDK flow, build its committed control
and a fresh inspected stock VSIX with Node 26.12 and Bun 1.4.4 on PATH using
`node scripts/prepare-vscode-refresh-editor.mjs` from the mono root.
The command uses shared CPU admission, builds/typechecks workspace dependencies,
and prints a new private `editor-input.json`; it never launches an editor.
After it exits successfully, pass that absolute input path to
`node scripts/test-helpers/vscode-refresh-editor-harness.mjs '<absolute editor app>' '<exact version>' '<absolute editor-input.json>'`.
Run the supported minimum and current editor separately. This supplemental SDK
flow uses a dedicated development extension, manual activation and an owned
loopback peer. It does not replace the sidebar/Hutch review scenario or establish
durable OS-keychain encryption. Keep generated control/VSIX/receipts outside Git.
Pass `--login` to the preparation command for the login, cancellation, logout,
and rollback SDK flow. Provider/browser responses and webview IPC are simulated,
and cancellation gates run before SDK writes are admitted.

## Test ownership

- Exercise review admission and file history through the real command and
  request payload. Keep billing consent, cancellation and upload containment
  assertions at those boundaries rather than exporting helper predicates.
- Use real filesystem fixtures for containment and race regressions. Assert
  safe bytes reach the serialized request as well as excluding external
  secrets; empty or unexercised uploads are insufficient negative proof.
- Test browser login context at its actual admission, callback and continuation
  owner. Seed stale state before cleanup assertions and keep negative inputs
  valid except for the guard under test. Preserve other clients' state.
- Exercise the mounted webview and registered host message receiver for UI and
  handshake behavior. Keep visual styling out of unit assertions.
- Mock external I/O instead of reproducing the policy being asserted. Resolve
  real AI handler registrations and principal derivation when those are the
  contract. Distinguish captured editor calls from actual native execution.
- Keep native and release harnesses in their owning runner. Missing platform
  capabilities must be reported as explicit skips or unrun limits.
