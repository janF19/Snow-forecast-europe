# Weather Recovery and Production Closure Design

**Date:** 2026-08-03

**Status:** Approved for implementation planning

**Repository baseline:** `720b154c2bce0f9d78265a7148aae6fc515c06e4`

## Objective

Restore reliable weather generation in clean Python 3.12 environments, prove that a
real 294-resort forecast artifact is candidate-valid, verify the application locally
and in browsers, and close the Coolify deployment and EPCI snapshot lifecycle through
production evidence.

Completion requires more than a green application build. It requires an exact-commit
CI result, a validated weather-only publication, an exact-revision Coolify deployment,
durable snapshot capture, duplicate-safe restart, append-only next-batch behavior,
backup readiness, and healthy production routes and browser behavior.

## Current state and evidence

The release branch and its deployment handoff were merged into `main`. Local `main`
and `origin/main` were freshly synchronized at the baseline above before this design
was written. GitHub application CI passed for that exact commit on 2026-07-20.

The weather workflow is not healthy:

- scheduled weather runs fail during `Fetch weather data`;
- the 2026-08-02 clean runner resolved `openmeteo-requests==1.7.5`,
  `openmeteo-sdk==1.28.0`, and `flatbuffers==25.9.23`;
- `requirements.txt` does not declare NumPy;
- `openmeteo-requests` and `openmeteo-sdk` do not declare NumPy as a required
  dependency;
- the fetcher directly calls FlatBuffers-generated `ValuesAsNumpy()` methods;
- FlatBuffers raises `NumpyRequiredForThisFeature: Numpy was not found` when that
  optional module is absent;
- the fetcher catches the per-lift exception, which leaves every resort without valid
  lifts; the batch validator then rejects the batch at `Alpendorf (Ski amedé)`;
- the current committed artifact contains 294 resorts and 881 lifts but zero
  `issue_time_utc` values and is not candidate-valid;
- the local global Python installation includes NumPy indirectly, masking the clean
  runner failure;
- existing unit tests use injected or synthetic fetch results and do not exercise a
  clean dependency installation followed by NumPy-backed decoding.

The GitHub repository currently exposes neither required repository-level secret name:

- `COOLIFY_DEPLOY_HOOK_URL`
- `COOLIFY_API_TOKEN`

The canonical Coolify application's storage, environment, auto-deploy, and current
revision have not yet been verified in this recovery cycle.

## Scope

This recovery includes:

1. an explicit and reproducible weather-decoder dependency contract;
2. test-first regression coverage for the missing dependency and workflow preflight;
3. clean Python 3.12 installation and decode verification;
4. all JavaScript, Python, build, audit, candidate, and Docker release gates;
5. one isolated real 294-resort forecast generation;
6. local HTTP and agent-browser application QA using candidate-valid data;
7. exact-commit GitHub CI and weather workflow verification;
8. Coolify configuration, deployment, persistent storage, and revision proof;
9. EPCI first capture, duplicate restart, and next-batch append proof;
10. host-side backup, rollback readiness, production HTTP smoke, browser smoke, and
    final evidence handoff.

## Non-goals

This recovery does not:

- redesign the user interface;
- change the EPCI formula, snapshot schema, or historical methodology;
- add Python to the production runtime image;
- hand-edit or fabricate `weather_dataFull_7.json`;
- weaken the candidate validator or increase the eight-invalid-lift ceiling merely to
  make a run publish;
- introduce a general Python packaging migration or split all Python requirements into
  multiple environments;
- print, commit, copy, or rotate secret values;
- rewrite, truncate, delete, or restore over live snapshot data;
- treat the favicon 404 or the known desktop freeride internal horizontal scrolling as
  deployment blockers unless testing reveals a new functional regression.

## Chosen approach

Use controlled dependency recovery in the existing `requirements.txt` rather than a
one-line unbounded NumPy addition or a broad packaging restructure.

The weather decoding stack must be explicit and repeatable:

- NumPy is a direct exact-pinned dependency because application code requires
  `ValuesAsNumpy()`;
- `openmeteo-requests`, `openmeteo-sdk`, and `flatbuffers` are exact-pinned to a set
  proven together on Python 3.12;
- `requests-cache` and `retry-requests` are exact-pinned because they are part of the
  fetch transport path;
- existing exact HTTP library pins remain unless the compatibility proof demonstrates
  a concrete conflict;
- `python -m pip check` must pass after installation;
- no `>=` specifier remains on the weather execution path.

The implementation selects the exact NumPy and decoder-stack versions by testing one
set in a clean Python 3.12 environment. The selected values are then recorded as
literal `==` pins in the repository and must be the same values installed by local
verification and GitHub Actions.

## Architecture and execution flow

### 1. Dependency contract

`requirements.txt` remains the canonical Python dependency input used by the build and
weather workflow. Regression tests inspect it as configuration and require the direct
NumPy declaration plus exact pins for the decoder and fetch stack.

A Python dependency-contract test imports NumPy and the generated Open-Meteo SDK
decoder, proves its NumPy binding is available, and decodes a representative
FlatBuffers vector through the same `ValuesAsNumpy()` path used by the fetcher. This is
not replaced by an import-only assertion.

The dependency regression must be demonstrated in a clean Python 3.12 virtual
environment. A developer's global site-packages are not evidence because they can
silently provide undeclared modules.

### 2. Workflow preflight and publication safety

The weather workflow adds a preflight before dependency installation and network
fetching. It maps the two Coolify secrets into environment variables and verifies only
that both are nonempty. It never echoes values. If either is absent, the workflow fails
before spending time on weather calls or creating a candidate.

After installation, the workflow runs `python -m pip check` and the dependency-contract
test before fetching real weather.

The existing atomic publication order remains:

1. fetch all resorts into an in-memory batch under one UTC issue time;
2. validate resort identity, lift data, provenance, and invalid-lift ceiling;
3. atomically replace the workspace candidate only after validation;
4. run the independent Node candidate validator;
5. stage only `weather_dataFull_7.json`;
6. commit and push only when the file changed;
7. invoke the Coolify hook only after the validated weather commit is pushed.

A fetch, decode, validation, dependency, or secret-preflight failure produces no
weather commit and no deploy hook invocation.

If the validated weather commit is pushed but the deploy hook later fails because of a
network or Coolify error, recovery redeploys that exact weather commit. It does not
regenerate a second issue time to mask the deployment failure.

### 3. Clean-room and local release verification

Implementation occurs on a dedicated branch/worktree. Before a real API call, the
following local gates run from clean installations:

- dependency configuration regression tests;
- clean Python 3.12 install and `pip check`;
- NumPy-backed Open-Meteo decoder regression;
- all Python unit tests;
- deterministic `npm ci` and application build;
- all JavaScript tests;
- non-candidate validation of the committed weather artifact;
- `npm audit`;
- Docker build and runtime contract: Node 24, no Python executable, and
  `DATA_DIR=/app/data`.

The current committed artifact is allowed to remain pre-provenance while code recovery
is tested. It is not accepted as the production candidate.

### 4. Real candidate generation

One complete real forecast batch is generated in an isolated worktree or disposable
clone so the release worktree's committed weather file cannot be accidentally staged.
The process uses the exact pinned dependency set and Python 3.12.

The resulting artifact must satisfy all of these conditions:

- exactly 294 configured resort identities and no unexpected identity;
- at least one valid lift per resort;
- no more than eight missing or invalid lifts across the batch;
- exactly one nonempty UTC `issue_time_utc` across all valid lifts;
- `generated_at` equals the batch issue time;
- required provenance, coordinates, units, and daily arrays are present;
- both the Python candidate validator and Node candidate validator pass;
- the file is valid UTF-8 JSON;
- the release worktree remains free of tracked weather changes after evidence is
  recorded.

The real candidate is test evidence only. The canonical publication is generated later
by the repaired GitHub workflow after the recovery commit reaches `main`.

### 5. Local application and browser QA

Run the application or release container against candidate-valid data on a controlled
local port. Verify required routes over HTTP before browser automation.

Use `agent-browser` with its current core and dogfood guidance. At 390x844 and
1440x1000, inspect:

- `/decision?mode=go-soon`;
- `/decision?mode=go-soon&page=2`;
- `/decision?mode=plan-future`;
- `/freeride`;
- `/allHistory`;
- `/powder-quality`.

Acceptance requires:

- no uncaught JavaScript exception;
- no application 5xx request;
- every route renders meaningful nonempty content;
- the first decision page contains ranks 1-50 and page 2 begins at rank 51;
- expanded decision evidence works;
- freeride metrics remain visible at both viewports;
- no mobile document overflow;
- EPCI is identified as experimental and missing inputs are not shown as favorable
  zeroes;
- favicon-only 404 is recorded separately as cosmetic.

Screenshots and measurements are evidence, not product changes. Any new functional UI
failure discovered during QA becomes a separately test-driven fix inside this recovery
only when it blocks the required acceptance behavior.

### 6. Source integration and GitHub verification

Before source publication, fetch the canonical remote and require no incoming commits
relative to the recovery branch's base. If `main` changed, review and integrate it,
then rerun affected gates.

Push the recovery branch and use the repository's normal review/integration path. The
exact merged `main` commit must complete application CI successfully. CI evidence must
show the build and both test suites passing under Node 24 and Python 3.12.

No weather workflow is manually dispatched until the required secrets and Coolify
contract are verified.

### 7. Coolify and GitHub prerequisites

Verify these literal settings in the canonical Coolify application:

- repository: `janF19/Snow-forecast-europe`;
- branch: `main`;
- build pack: Dockerfile;
- container port: `3002`;
- persistent storage name: `powder-forecast-data`;
- persistent storage destination: `/app/data`;
- runtime environment: `DATA_DIR=/app/data`;
- repository auto-deploy: disabled.

Add the two GitHub repository secrets through GitHub's protected secret interface and
verify their names without reading their values. The validated weather workflow hook
remains the sole automatic deployment trigger.

Missing storage, `DATA_DIR`, secret names, or disabled-auto-deploy configuration is a
release blocker.

### 8. Canonical weather publication and deployment

Manually dispatch the repaired weather workflow from `main`. Require dependency
preflight, real fetch, candidate validation, weather-only commit, push, and Coolify hook
steps to complete successfully.

Fetch the resulting commit and verify:

- exactly one changed path: `weather_dataFull_7.json`;
- both candidate validators pass;
- exactly one issue time is present;
- the generated artifact differs from the pre-provenance committed artifact;
- Coolify reports the full 40-character weather commit as its deployed source revision.

An application health check from an older image is not deployment evidence.

### 9. Snapshot persistence and duplicate safety

In the deployed container, verify Node 24, absence of Python, `DATA_DIR=/app/data`, and
the mounted snapshot directory.

The first capture must create a nonempty monthly JSONL file whose rows:

- all match the weather artifact's exact issue time;
- all use `epci/v1`;
- parse as valid JSON;
- preserve required coordinates and factor evidence.

Record file path, line count, SHA-256, issue time, and the structured `captured` log
event. There must be no recurring `invalid_forecast`, `invalid_existing_snapshot`, or
`storage_error` event.

Before restarting the same release, persist the file hash and line count on the volume.
After restart, require the same deployed revision, an unchanged hash and count, and one
`duplicate` event with `written:0`.

Before the next successful scheduled batch, persist a byte-for-byte baseline of the
existing monthly file. After the deployment:

- in the same month, prior lines remain an exact prefix and the file grows;
- across a month boundary, the prior monthly file remains byte-identical and a new
  nonempty monthly file is created;
- exactly one new issue time appears;
- logs contain a new `captured` event.

### 10. Backup, rollback, and production health

Execute the documented host-side backup command against the exact Docker volume and
record a nonempty archive path and size. Do not restore over the live volume.

Record the rollback image identifier. A rollback changes the application image only;
the `powder-forecast-data` mount remains attached and snapshot bytes remain intact.

Every required production route must return HTTP 200:

- `/`;
- `/decision?mode=go-soon`;
- `/decision?mode=go-soon&page=2`;
- `/decision?mode=plan-future`;
- `/freeride`;
- `/allHistory`;
- `/powder-quality`.

Repeat the focused agent-browser checks against the public production origin at both
viewports. No application exception or 5xx request is accepted.

## Testing strategy

Testing follows red-green-refactor for every code or configuration change:

1. add a regression that fails for the current undeclared dependency or missing
   workflow preflight;
2. run it and confirm the failure reason;
3. make the smallest dependency/workflow change;
4. rerun the focused test;
5. run clean-room integration verification;
6. run full local release gates;
7. generate and validate the real isolated candidate;
8. run local HTTP and browser acceptance;
9. require exact-commit GitHub CI;
10. run production publication, persistence, backup, and browser acceptance.

External API generation and Coolify operations complement automated tests; they do not
replace them.

## Failure handling

- Dependency or decoder failure: stop before real fetch; no artifact mutation.
- Secret preflight failure: stop before dependency installation and network fetch.
- Resort fetch or candidate failure: preserve the last committed artifact; no commit or
  deployment.
- Source divergence: stop, review incoming commits, integrate, and rerun affected gates.
- CI failure: do not dispatch weather or alter Coolify.
- Weather push succeeds but hook fails: redeploy the exact pushed weather commit after
  correcting the hook/Coolify problem.
- Coolify revision mismatch: reject deployment evidence and redeploy the expected
  commit.
- Snapshot validation or storage error: keep forecast serving, preserve all bytes, and
  begin a separate recovery review.
- Browser regression: capture route, viewport, console/network evidence, and reproduce
  locally before any fix.

## Evidence and handoff record

The final production handoff records:

- recovery commit and merged `main` commit;
- clean dependency versions and `pip check` result;
- local build/test/audit/Docker results;
- real isolated candidate issue time and validator summaries;
- local browser routes, viewports, and findings;
- application CI and weather workflow URLs;
- weather-only commit and deployed Coolify revision;
- snapshot file, rows, issue time, and SHA-256;
- duplicate event and unchanged restart hash;
- next-batch file behavior, row increase, and new issue time;
- backup archive path and size;
- rollback image identifier and retained volume mount;
- production HTTP statuses and browser results;
- any cosmetic, explicitly non-blocking observations.

## Acceptance criteria

The recovery is complete only when all of the following are true:

- local `main` was the latest canonical baseline before work began;
- the NumPy/Open-Meteo decoder dependency contract is explicit and exact-pinned;
- a clean Python 3.12 install passes `pip check` and NumPy-backed decode regression;
- full JavaScript and Python suites, build, audit, candidate, and Docker gates pass;
- a real isolated 294-resort candidate has one issue time and passes both validators;
- local HTTP and agent-browser acceptance passes;
- the recovery reaches `main` and exact-commit application CI passes;
- both Coolify secret names and the exact storage/runtime/auto-deploy contract exist;
- the repaired weather workflow publishes one candidate-valid weather-only commit;
- Coolify runs that exact weather commit with Node 24 and no Python;
- first EPCI capture is nonempty and matches the weather issue time;
- same-release restart is duplicate-safe and byte-preserving;
- the next successful batch adds exactly one issue time without altering prior rows;
- a nonempty host backup and rollback identifier are recorded with the volume retained;
- all production HTTP and focused browser checks pass;
- the final evidence handoff is complete.
