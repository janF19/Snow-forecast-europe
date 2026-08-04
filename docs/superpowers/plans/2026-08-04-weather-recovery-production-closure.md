# Weather Recovery and Production Closure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore deterministic weather generation and close the complete local, GitHub, Coolify, EPCI persistence, backup, and production browser acceptance path.

**Architecture:** Keep one canonical `requirements.txt`, exact-pin the NumPy/Open-Meteo decoder path proven on Python 3.12, and add clean-environment and workflow-preflight regressions before changing configuration. Generate a real candidate only in an isolated worktree, then publish through the validated weather-only workflow and prove the exact Coolify revision plus append-only persistent snapshots.

**Tech Stack:** Python 3.12, NumPy 2.5.1, Open-Meteo Requests 1.7.5, Open-Meteo SDK 1.27.2, FlatBuffers 25.9.23, Node.js 24, Node test runner, Python `unittest`, Docker, GitHub Actions/CLI, Coolify, PowerShell, POSIX shell, agent-browser.

---

## Fixed evidence and safety rules

- Approved design: `docs/superpowers/specs/2026-08-03-weather-recovery-production-closure-design.md`.
- Canonical baseline: `720b154c2bce0f9d78265a7148aae6fc515c06e4`.
- Planning-time dependency probe passed `pip check` and a real FlatBuffers
  `ValuesAsNumpy()` decode with:
  - `numpy==2.5.1`;
  - `openmeteo-requests==1.7.5`;
  - `openmeteo-sdk==1.27.2`;
  - `flatbuffers==25.9.23`;
  - `requests-cache==1.3.3`;
  - `retry-requests==2.0.0`.
- Do not hand-edit, copy over, or fabricate `weather_dataFull_7.json`.
- Do not weaken the 294-resort identity requirement, one-valid-lift-per-resort rule,
  single-issue-time rule, or eight-invalid-lift ceiling.
- Do not stage user-owned untracked files.
- Never display GitHub or Coolify secret values.
- Do not dispatch the weather workflow before both secret names and the Coolify volume
  contract are verified.
- Never rewrite, truncate, delete, or restore over live snapshot data.
- Any failed fetch or candidate validation must leave the prior artifact unchanged and
  invoke no deployment.

## Execution prerequisites

- Windows PowerShell with Git, Node.js 24, the Python 3.12 `py` launcher, Docker
  Desktop, GitHub CLI, and agent-browser available on `PATH`.
- Authenticated `git` and `gh` access to `janF19/Snow-forecast-europe`, including
  Actions, secrets metadata, pull-request, and merge permissions.
- Browser access to the canonical Coolify application. Supply only its non-secret URL
  through `COOLIFY_URL`; authenticate interactively in the headed browser.
- Supply the public application origin through `PRODUCTION_URL` only after the exact
  Coolify revision is healthy.
- Keep one execution evidence record containing every printed commit, URL, issue time,
  hash, row count, backup path, and browser evidence directory named later in the plan.

## File map

| Path | Change | Responsibility |
|---|---|---|
| `requirements.txt` | Modify | Exact canonical Python dependency contract |
| `test/weatherDependencyConfig.test.js` | Create | Regression for exact requirement pins and absence of loose weather pins |
| `tests/test_weather_dependencies.py` | Create | Real NumPy-backed FlatBuffers decoder regression |
| `test/workflowConfig.test.js` | Modify | Weather secret preflight, environment verification, publication ordering, and CI `pip check` contract |
| `.github/workflows/weather-cron.yml` | Modify | Fail-fast secret check plus clean dependency verification before network fetching |
| `.github/workflows/ci.yml` | Modify | Require `pip check` between build and full tests |
| `docs/operations/epci-snapshots.md` | Read only | Canonical Coolify, backup, rollback, and lock-recovery procedures |
| `docs/superpowers/plans/2026-07-15-production-deployment-closure.md` | Read only | Existing route, snapshot, and deployment evidence commands |
| `README.md` | Modify only after production capture proof | Replace the now-stale “no snapshot history” statement |
| `test/deploymentConfig.test.js` | Modify only after production capture proof | Require truthful active-snapshot wording |

### Task 1: Create the isolated implementation worktree and freeze the base

**Files:** none

- [ ] **Step 1: Verify the planning branch and canonical remote state.**

Run from the repository root:

```powershell
$expectedBranch = 'codex/weather-recovery-closure'
$expectedBaseline = '720b154c2bce0f9d78265a7148aae6fc515c06e4'
$expectedRemote = 'git@github.com:janF19/Snow-forecast-europe.git'
if ((git branch --show-current) -ne $expectedBranch) { throw 'wrong planning branch' }
if ((git remote get-url origin) -ne $expectedRemote) { throw 'origin is not canonical' }
git fetch origin --prune
if ((git rev-parse origin/main) -ne $expectedBaseline) {
  throw 'origin/main changed after design approval; review incoming commits before execution'
}
git diff --quiet
if ($LASTEXITCODE -ne 0) { throw 'tracked unstaged changes exist' }
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { throw 'staged changes exist' }
git status --short --branch
```

Expected: `origin/main` is still the approved baseline and only known user-owned
untracked paths are listed.

- [ ] **Step 2: Create the implementation worktree.**

```powershell
git check-ignore -q .worktrees
if ($LASTEXITCODE -ne 0) { throw '.worktrees must be ignored' }
$implementationPath = Join-Path (git rev-parse --show-toplevel) '.worktrees\weather-recovery-implementation'
if (Test-Path -LiteralPath $implementationPath) { throw "worktree path already exists: $implementationPath" }
git worktree add $implementationPath -b codex/weather-recovery-implementation HEAD
git -C $implementationPath status --short --branch
```

Expected: a new clean branch and worktree at `.worktrees/weather-recovery-implementation`,
starting from the committed spec.

- [ ] **Step 3: Record the worktree baseline.**

Run inside the implementation worktree:

```powershell
git rev-parse HEAD
git log -2 --oneline
git status --short --branch
```

Expected: HEAD includes `docs: specify weather recovery production closure`; there are
no tracked or staged changes.

### Task 2: Add the clean dependency regressions and exact pins

**Files:**
- Create: `test/weatherDependencyConfig.test.js`
- Create: `tests/test_weather_dependencies.py`
- Modify: `requirements.txt:1-8`

- [ ] **Step 1: Write the failing requirements configuration test.**

Create `test/weatherDependencyConfig.test.js`:

```javascript
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('weather decoder and fetch dependencies are explicit exact pins', () => {
  const lines = fs.readFileSync('requirements.txt', 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const expected = [
    'requests==2.31.0',
    'urllib3==2.0.7',
    'certifi==2023.7.22',
    'charset-normalizer==3.3.0',
    'idna==3.4',
    'numpy==2.5.1',
    'openmeteo-requests==1.7.5',
    'openmeteo-sdk==1.27.2',
    'flatbuffers==25.9.23',
    'requests-cache==1.3.3',
    'retry-requests==2.0.0',
  ];
  assert.deepEqual(lines, expected);
  assert.equal(lines.some((line) => line.includes('>=')), false);
});
```

- [ ] **Step 2: Write the real NumPy-backed decoder regression.**

Create `tests/test_weather_dependencies.py`:

```python
import unittest

import flatbuffers
import numpy as np
from openmeteo_sdk import VariableWithValues as variable_module


class WeatherDependencyTests(unittest.TestCase):
    def test_openmeteo_values_decode_through_numpy(self):
        builder = flatbuffers.Builder(0)
        builder.StartVector(4, 2, 4)
        builder.PrependFloat32(2.0)
        builder.PrependFloat32(1.0)
        values = builder.EndVector()
        builder.StartObject(13)
        builder.PrependUOffsetTRelativeSlot(3, values, 0)
        root = builder.EndObject()
        builder.Finish(root)

        decoded = variable_module.VariableWithValues.GetRootAs(
            builder.Output(), 0
        ).ValuesAsNumpy()

        np.testing.assert_allclose(
            decoded,
            np.array([1.0, 2.0], dtype=np.float32),
        )


if __name__ == '__main__':
    unittest.main()
```

- [ ] **Step 3: Verify RED in repository configuration and a clean Python 3.12 environment.**

Run inside the implementation worktree:

```powershell
node --test test/weatherDependencyConfig.test.js
```

Expected: FAIL because `requirements.txt` has loose Open-Meteo pins and no NumPy,
SDK, or FlatBuffers pin.

Then create a disposable clean environment using the current requirements:

```powershell
$redEnvironment = Join-Path $env:TEMP ("powder-weather-red-" + [guid]::NewGuid().ToString('N'))
py -3.12 -m venv $redEnvironment
$redPython = Join-Path $redEnvironment 'Scripts\python.exe'
& $redPython -m pip install --disable-pip-version-check --quiet -r requirements.txt
& $redPython -m unittest tests.test_weather_dependencies -v
if ($LASTEXITCODE -eq 0) { throw 'decoder regression unexpectedly passed without declared NumPy' }
Write-Output "redEnvironment=$redEnvironment"
```

Expected: FAIL because NumPy is absent from the clean environment. Preserve the printed
temporary path until the task is complete; do not add it to the repository.

- [ ] **Step 4: Replace `requirements.txt` with the proven exact contract.**

Set `requirements.txt` to exactly:

```text
requests==2.31.0
urllib3==2.0.7
certifi==2023.7.22
charset-normalizer==3.3.0
idna==3.4
numpy==2.5.1
openmeteo-requests==1.7.5
openmeteo-sdk==1.27.2
flatbuffers==25.9.23
requests-cache==1.3.3
retry-requests==2.0.0
```

- [ ] **Step 5: Verify GREEN in a second clean Python 3.12 environment.**

```powershell
$greenEnvironment = Join-Path $env:TEMP ("powder-weather-green-" + [guid]::NewGuid().ToString('N'))
py -3.12 -m venv $greenEnvironment
$greenPython = Join-Path $greenEnvironment 'Scripts\python.exe'
& $greenPython -m pip install --disable-pip-version-check --quiet -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'clean dependency install failed' }
& $greenPython -m pip check
if ($LASTEXITCODE -ne 0) { throw 'pip check failed' }
& $greenPython -m unittest tests.test_weather_dependencies -v
if ($LASTEXITCODE -ne 0) { throw 'NumPy-backed decoder regression failed' }
node --test test/weatherDependencyConfig.test.js
if ($LASTEXITCODE -ne 0) { throw 'requirements configuration regression failed' }
& $greenPython -m pip freeze | Select-String 'numpy|openmeteo|flatbuffers|requests-cache|retry-requests'
Write-Output "greenEnvironment=$greenEnvironment"
```

Expected: `pip check` reports `No broken requirements found`; both focused tests pass;
the frozen decoder versions equal the required pins.

- [ ] **Step 6: Run the existing Python weather batch tests.**

```powershell
& $greenPython -m unittest tests.test_weather_batch -v
```

Expected: all atomic batch, invalid-lift, provenance, and failure-preservation tests pass.

- [ ] **Step 7: Commit the dependency contract.**

```powershell
git add -- requirements.txt test/weatherDependencyConfig.test.js tests/test_weather_dependencies.py
git diff --cached --check
git commit -m "fix: pin weather decoder dependencies"
```

### Task 3: Add fail-fast weather workflow preflight and environment verification

**Files:**
- Modify: `test/workflowConfig.test.js`
- Modify: `.github/workflows/weather-cron.yml`

- [ ] **Step 1: Add failing workflow ordering tests.**

Append to `test/workflowConfig.test.js`:

```javascript
test('weather workflow checks deploy prerequisites before installing or fetching', () => {
  const text = fs.readFileSync('.github/workflows/weather-cron.yml', 'utf8');
  const preflight = text.indexOf('- name: Verify deployment prerequisites');
  const install = text.indexOf('- name: Install dependencies');
  const fetch = text.indexOf('- name: Fetch weather data');
  assert.ok(preflight >= 0, 'deployment preflight is missing');
  assert.ok(preflight < install, 'deployment preflight must precede dependency installation');
  assert.ok(preflight < fetch, 'deployment preflight must precede weather fetching');
  assert.match(text, /COOLIFY_DEPLOY_HOOK_URL:\s*\$\{\{\s*secrets\.COOLIFY_DEPLOY_HOOK_URL\s*\}\}/);
  assert.match(text, /COOLIFY_API_TOKEN:\s*\$\{\{\s*secrets\.COOLIFY_API_TOKEN\s*\}\}/);
  assert.match(text, /test -n "\$COOLIFY_DEPLOY_HOOK_URL"/);
  assert.match(text, /test -n "\$COOLIFY_API_TOKEN"/);
});

test('weather workflow verifies the installed Python environment before fetching', () => {
  const text = fs.readFileSync('.github/workflows/weather-cron.yml', 'utf8');
  const verify = text.indexOf('- name: Verify Python environment');
  const fetch = text.indexOf('- name: Fetch weather data');
  assert.ok(verify >= 0, 'Python environment verification is missing');
  assert.ok(verify < fetch, 'Python environment verification must precede weather fetching');
  assert.match(text, /python -m pip check/);
  assert.match(text, /python -m unittest tests\.test_weather_dependencies -v/);
});
```

- [ ] **Step 2: Verify RED.**

```powershell
node --test test/workflowConfig.test.js
```

Expected: the existing workflow contract test passes; both new tests fail because the
preflight and Python environment steps do not exist.

- [ ] **Step 3: Add the secret preflight before dependency installation.**

Insert after `Set up Python` and before `Install dependencies` in
`.github/workflows/weather-cron.yml`:

```yaml
      - name: Verify deployment prerequisites
        shell: bash
        env:
          COOLIFY_DEPLOY_HOOK_URL: ${{ secrets.COOLIFY_DEPLOY_HOOK_URL }}
          COOLIFY_API_TOKEN: ${{ secrets.COOLIFY_API_TOKEN }}
        run: |
          test -n "$COOLIFY_DEPLOY_HOOK_URL"
          test -n "$COOLIFY_API_TOKEN"
```

This checks presence only. Do not add `echo`, `printenv`, `set -x`, or any command that
could display a value.

- [ ] **Step 4: Add dependency verification after installation and before fetching.**

Insert after `Install dependencies`:

```yaml
      - name: Verify Python environment
        run: |
          python -m pip check
          python -m unittest tests.test_weather_dependencies -v
```

- [ ] **Step 5: Verify GREEN and publication ordering.**

```powershell
node --test test/workflowConfig.test.js test/weatherDependencyConfig.test.js
```

Expected: every workflow and dependency configuration test passes. The workflow order
is preflight -> install -> environment verification -> fetch -> candidate validation ->
weather-only push -> Coolify hook.

- [ ] **Step 6: Commit the weather workflow hardening.**

```powershell
git add -- .github/workflows/weather-cron.yml test/workflowConfig.test.js
git diff --cached --check
git commit -m "ci: fail fast before weather publication"
```

### Task 4: Require dependency integrity in application CI

**Files:**
- Modify: `test/workflowConfig.test.js`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Tighten the existing CI contract test.**

Inside the existing `application CI pins Node 24 and Python 3.12 and runs the full gate`
test, add after the command loop:

```javascript
  assert.match(text, /python -m pip check/);
  const build = text.indexOf('- run: npm run build');
  const pipCheck = text.indexOf('- run: python -m pip check');
  const tests = text.indexOf('- run: npm test');
  assert.ok(build < pipCheck && pipCheck < tests,
    'CI must run pip check after dependency installation and before tests');
```

- [ ] **Step 2: Verify RED.**

```powershell
node --test test/workflowConfig.test.js
```

Expected: FAIL because `.github/workflows/ci.yml` has no `python -m pip check` step.

- [ ] **Step 3: Add the CI integrity step.**

Change the end of `.github/workflows/ci.yml` to:

```yaml
      - run: npm ci
      - run: npm run build
      - run: python -m pip check
      - run: npm test
```

- [ ] **Step 4: Verify GREEN.**

```powershell
node --test test/workflowConfig.test.js
```

Expected: all workflow configuration tests pass.

- [ ] **Step 5: Commit the CI integrity gate.**

```powershell
git add -- .github/workflows/ci.yml test/workflowConfig.test.js
git diff --cached --check
git commit -m "ci: verify Python dependency integrity"
```

### Task 5: Run the complete local release gate

**Files:** no intended source changes; `history_season_records.json` must remain deterministic

- [ ] **Step 1: Refresh the clean Node installation.**

```powershell
npm ci
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
```

- [ ] **Step 2: Create a clean release Python environment and install exact requirements.**

```powershell
$releaseEnvironment = Join-Path $env:TEMP ("powder-weather-release-" + [guid]::NewGuid().ToString('N'))
py -3.12 -m venv $releaseEnvironment
$releasePython = Join-Path $releaseEnvironment 'Scripts\python.exe'
& $releasePython -m pip install --disable-pip-version-check --quiet -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'release dependency install failed' }
& $releasePython -m pip check
if ($LASTEXITCODE -ne 0) { throw 'release pip check failed' }
```

- [ ] **Step 3: Prove the history build is deterministic.**

```powershell
& $releasePython -m history.build_records --generated-at 2026-07-11T00:00:00Z
if ($LASTEXITCODE -ne 0) { throw 'first history build failed' }
$firstHash = (Get-FileHash history_season_records.json -Algorithm SHA256).Hash
& $releasePython -m history.build_records --generated-at 2026-07-11T00:00:00Z
if ($LASTEXITCODE -ne 0) { throw 'second history build failed' }
$secondHash = (Get-FileHash history_season_records.json -Algorithm SHA256).Hash
if ($firstHash -ne $secondHash) { throw 'history build is nondeterministic' }
git diff --exit-code -- history_season_records.json
if ($LASTEXITCODE -ne 0) { throw 'history build changed the committed artifact' }
```

Expected: hashes match and the committed history artifact has no diff.

- [ ] **Step 4: Run every JavaScript and Python test with the clean interpreter.**

```powershell
node --test
if ($LASTEXITCODE -ne 0) { throw 'JavaScript tests failed' }
& $releasePython -m unittest discover -s tests -v
if ($LASTEXITCODE -ne 0) { throw 'Python tests failed' }
```

Expected: exit 0 with no failing or skipped regression.

- [ ] **Step 5: Run the committed-artifact and package security checks.**

```powershell
node scripts/validateWeatherData.js
if ($LASTEXITCODE -ne 0) { throw 'committed weather identity validation failed' }
npm audit --audit-level=high
if ($LASTEXITCODE -ne 0) { throw 'npm audit found a high or critical vulnerability' }
```

Expected: 294-resort identity validation succeeds and npm reports no high/critical
vulnerability. Candidate validation is deliberately deferred to Task 6 because the
committed artifact still predates provenance.

- [ ] **Step 6: Build and inspect the production image.**

```powershell
docker build --pull -t powder-forecast:weather-recovery .
if ($LASTEXITCODE -ne 0) { throw 'Docker build failed' }
docker run --rm --entrypoint sh powder-forecast:weather-recovery -lc 'node --version && ! command -v python3 && test "$DATA_DIR" = /app/data'
if ($LASTEXITCODE -ne 0) { throw 'Docker runtime contract failed' }
```

Expected: Node major version 24, no Python executable, and `DATA_DIR=/app/data`.

- [ ] **Step 7: Verify the worktree is clean.**

```powershell
git diff --quiet
if ($LASTEXITCODE -ne 0) { throw 'release gate left tracked unstaged changes' }
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { throw 'release gate left staged changes' }
git status --short --branch
```

### Task 6: Generate and validate one real 294-resort candidate in isolation

**Files:** `weather_dataFull_7.json` changes only in a detached evidence worktree and is never committed there

- [ ] **Step 1: Create the detached candidate worktree from the verified recovery HEAD.**

Run from the implementation worktree:

```powershell
$implementationRoot = git rev-parse --show-toplevel
$worktreesRoot = Split-Path $implementationRoot -Parent
$candidateRoot = Join-Path $worktreesRoot 'weather-real-candidate'
if (Test-Path -LiteralPath $candidateRoot) { throw "candidate worktree already exists: $candidateRoot" }
git worktree add --detach $candidateRoot HEAD
git -C $candidateRoot status --short --branch
```

Expected: a clean detached worktree at the same verified recovery commit.

- [ ] **Step 2: Create a clean Python 3.12 candidate environment.**

```powershell
$candidateEnvironment = Join-Path $env:TEMP ("powder-weather-candidate-" + [guid]::NewGuid().ToString('N'))
py -3.12 -m venv $candidateEnvironment
$candidatePython = Join-Path $candidateEnvironment 'Scripts\python.exe'
& $candidatePython -m pip install --disable-pip-version-check --quiet -r (Join-Path $candidateRoot 'requirements.txt')
if ($LASTEXITCODE -ne 0) { throw 'candidate dependency install failed' }
& $candidatePython -m pip check
if ($LASTEXITCODE -ne 0) { throw 'candidate pip check failed' }
& $candidatePython -m unittest discover -s (Join-Path $candidateRoot 'tests') -v
if ($LASTEXITCODE -ne 0) { throw 'candidate Python tests failed' }
```

- [ ] **Step 3: Record the pre-generation artifact identity.**

```powershell
$candidateWeather = Join-Path $candidateRoot 'weather_dataFull_7.json'
$beforeCandidateHash = (Get-FileHash $candidateWeather -Algorithm SHA256).Hash
Write-Output "beforeCandidateHash=$beforeCandidateHash"
```

- [ ] **Step 4: Run the real Open-Meteo batch.**

```powershell
Push-Location $candidateRoot
try {
  & $candidatePython getForecastFull_all_resorts.py
  $generationExit = $LASTEXITCODE
} finally {
  Pop-Location
}
if ($generationExit -ne 0) {
  $afterFailureHash = (Get-FileHash $candidateWeather -Algorithm SHA256).Hash
  if ($afterFailureHash -ne $beforeCandidateHash) {
    throw 'failed weather generation mutated the prior artifact'
  }
  throw 'real weather generation failed; prior artifact remained byte-identical'
}
```

Expected: the run completes after all resort/lift requests, the Python batch validator
passes, and the atomic writer replaces only the candidate worktree artifact. If it
fails, compare the current hash to `$beforeCandidateHash`; require equality, stop, and
investigate rather than editing the file or loosening validation.

- [ ] **Step 5: Run the independent Node candidate validator.**

```powershell
Push-Location $candidateRoot
try {
  node scripts/validateWeatherData.js --candidate
  if ($LASTEXITCODE -ne 0) { throw 'Node candidate validation failed' }
} finally {
  Pop-Location
}
```

Expected: 294 resorts, at least one valid lift per resort, and no more than eight
missing/invalid lifts.

- [ ] **Step 6: Prove one atomic issue time and required provenance.**

Run from the repository root; the block enters the candidate worktree and retains the
validated issue time for the remaining local QA steps:

```powershell
Push-Location $candidateRoot
try {
  $candidateSummary = @'
const fs = require('node:fs');
const weather = JSON.parse(fs.readFileSync('weather_dataFull_7.json', 'utf8'));
const issueTimes = new Set();
let lifts = 0;
for (const [resortName, resort] of Object.entries(weather)) {
  for (const [liftName, lift] of Object.entries(resort.elevations || {})) {
    if (!lift?.provenance?.issue_time_utc) continue;
    lifts += 1;
    issueTimes.add(lift.provenance.issue_time_utc);
    if (lift.provenance.generated_at !== lift.provenance.issue_time_utc) {
      throw new Error(`${resortName}/${liftName} generated_at mismatch`);
    }
    if (!Number.isFinite(Number(lift.elevation_m))) {
      throw new Error(`${resortName}/${liftName} missing elevation`);
    }
  }
}
if (Object.keys(weather).length !== 294) throw new Error('expected 294 resorts');
if (issueTimes.size !== 1) throw new Error(`expected one issue time, found ${issueTimes.size}`);
console.log(JSON.stringify({ resorts: Object.keys(weather).length, validLifts: lifts, issueTime: [...issueTimes][0] }));
'@ | node - | ConvertFrom-Json
  if ($LASTEXITCODE -ne 0) { throw 'candidate provenance validation failed' }
} finally {
  Pop-Location
}
$candidateIssueTime = $candidateSummary.issueTime
if (-not $candidateIssueTime) { throw 'candidate issue time was not captured' }
$candidateSummary | Format-List
```

Expected: `$candidateIssueTime` contains the one printed UTC issue time for local
browser and snapshot evidence.

- [ ] **Step 7: Prove isolation.**

```powershell
$candidateChanged = @(git -C $candidateRoot diff --name-only)
if ($candidateChanged.Count -ne 1 -or $candidateChanged[0] -ne 'weather_dataFull_7.json') {
  throw "unexpected candidate worktree changes: $($candidateChanged -join ', ')"
}
git status --short --branch
git diff --quiet
if ($LASTEXITCODE -ne 0) { throw 'implementation worktree was modified by candidate generation' }
```

Do not stage or commit the candidate file. Keep the detached worktree for Task 7.

### Task 7: Run local container, HTTP, snapshot, and agent-browser QA

**Files:** no repository changes; evidence is written beneath the system temp directory

- [ ] **Step 1: Load the current browser QA guidance before browser commands.**

```powershell
agent-browser skills get core --full
agent-browser skills get dogfood
```

Read the issue taxonomy referenced by the dogfood guide before exploratory testing.

- [ ] **Step 2: Build the candidate-data container and start it with isolated storage.**

```powershell
$containerName = "powder-weather-local-$PID"
$localData = Join-Path $env:TEMP ("powder-weather-data-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $localData | Out-Null
docker build --pull -t powder-forecast:weather-recovery-candidate $candidateRoot
if ($LASTEXITCODE -ne 0) { throw 'candidate container build failed' }
$containerId = docker run -d --name $containerName -p 3199:3002 -v "${localData}:/app/data" -e DATA_DIR=/app/data powder-forecast:weather-recovery-candidate
if ($LASTEXITCODE -ne 0 -or -not $containerId) { throw 'candidate container start failed' }
Write-Output "containerName=$containerName"
Write-Output "containerId=$containerId"
```

- [ ] **Step 3: Wait for readiness and smoke every required local route.**

```powershell
$origin = 'http://127.0.0.1:3199'
$deadline = [DateTimeOffset]::UtcNow.AddSeconds(60)
do {
  try { $ready = (Invoke-WebRequest -UseBasicParsing -Uri "$origin/" -TimeoutSec 5).StatusCode -eq 200 } catch { $ready = $false }
  if (-not $ready) { Start-Sleep -Seconds 1 }
} until ($ready -or [DateTimeOffset]::UtcNow -ge $deadline)
if (-not $ready) { docker logs $containerName; throw 'local container did not become ready' }
foreach ($route in @('/', '/decision?mode=go-soon', '/decision?mode=go-soon&page=2', '/decision?mode=plan-future', '/freeride', '/allHistory', '/powder-quality')) {
  $response = Invoke-WebRequest -UseBasicParsing -Uri "$origin$route" -TimeoutSec 30
  if ($response.StatusCode -ne 200 -or $response.RawContentLength -eq 0) {
    throw "$route failed local HTTP smoke"
  }
  Write-Output "$route $($response.StatusCode) $($response.RawContentLength) bytes"
}
```

- [ ] **Step 4: Verify the local first snapshot matches the real candidate.**

```powershell
$snapshotFiles = @(Get-ChildItem -LiteralPath (Join-Path $localData 'forecast_snapshots') -Filter '*.jsonl' -File)
if ($snapshotFiles.Count -ne 1) { throw "expected one local snapshot file, found $($snapshotFiles.Count)" }
$snapshotFile = $snapshotFiles[0].FullName
@'
const fs = require('node:fs');
const [file, expectedIssueTime] = process.argv.slice(2);
const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
if (!rows.length) throw new Error('local snapshot is empty');
if (rows.some((row) => row.issue_time_utc !== expectedIssueTime)) throw new Error('local snapshot issue time mismatch');
if (rows.some((row) => row.epci_version !== 'epci/v1')) throw new Error('local snapshot version mismatch');
console.log({ rows: rows.length, issueTime: expectedIssueTime });
'@ | node - $snapshotFile $candidateIssueTime
if ($LASTEXITCODE -ne 0) { throw 'local snapshot validation failed' }
docker logs $containerName 2>&1 | Select-String '"event":"captured"'
```

- [ ] **Step 5: Run mobile agent-browser acceptance.**

```powershell
$qaRoot = Join-Path $env:TEMP ("powder-weather-qa-" + [guid]::NewGuid().ToString('N'))
$screenshotRoot = Join-Path $qaRoot 'screenshots'
New-Item -ItemType Directory -Path $screenshotRoot -Force | Out-Null
$session = 'powder-weather-local-mobile'
agent-browser --session $session set viewport 390 844
agent-browser --session $session open "$origin/decision?mode=go-soon"
agent-browser --session $session wait --load networkidle
agent-browser --session $session screenshot --annotate (Join-Path $screenshotRoot 'mobile-decision-page-1.png')
agent-browser --session $session get count '.decision-row'
agent-browser --session $session eval "Array.from(document.querySelectorAll('.decision-row')).map(r => Number(r.cells[0].textContent.trim()))"
agent-browser --session $session click '.decision-toggle'
agent-browser --session $session eval "({expanded:document.querySelector('.decision-toggle').getAttribute('aria-expanded'),hidden:document.querySelector('.decision-detail').hidden,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
agent-browser --session $session errors
agent-browser --session $session console
agent-browser --session $session network requests
```

Expected: 50 decision rows, ranks 1-50, expanded evidence with `aria-expanded=true`,
detail `hidden=false`, `overflow=false`, no page error, no uncaught console exception,
and no 5xx request.

- [ ] **Step 6: Verify page 2 and the remaining mobile routes.**

```powershell
agent-browser --session $session open "$origin/decision?mode=go-soon&page=2"
agent-browser --session $session wait --load networkidle
agent-browser --session $session eval "({rows:document.querySelectorAll('.decision-row').length,firstRank:Number(document.querySelector('.decision-row').cells[0].textContent.trim()),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
agent-browser --session $session screenshot --annotate (Join-Path $screenshotRoot 'mobile-decision-page-2.png')
foreach ($entry in @(
  @{Name='plan-future'; Route='/decision?mode=plan-future'},
  @{Name='freeride'; Route='/freeride'},
  @{Name='history'; Route='/allHistory'},
  @{Name='powder-quality'; Route='/powder-quality'}
)) {
  agent-browser --session $session open "$origin$($entry.Route)"
  agent-browser --session $session wait --load networkidle
  agent-browser --session $session screenshot --annotate (Join-Path $screenshotRoot "mobile-$($entry.Name).png")
  agent-browser --session $session eval "({text:document.body.innerText.length,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
  agent-browser --session $session errors
  agent-browser --session $session console
  agent-browser --session $session network requests
}
```

Expected: page 2 starts at rank 51; every page has nonempty text and no mobile document
overflow, application error, or 5xx request. On `/freeride`, confirm visible Vertical,
Mapped length, and Route count text. On forecast/EPCI pages, confirm experimental and
unavailable/degraded language rather than favorable zero substitution.

- [ ] **Step 7: Run desktop agent-browser acceptance.**

```powershell
$desktopSession = 'powder-weather-local-desktop'
agent-browser --session $desktopSession set viewport 1440 1000
foreach ($entry in @(
  @{Name='decision'; Route='/decision?mode=go-soon'},
  @{Name='freeride'; Route='/freeride'},
  @{Name='history'; Route='/allHistory'},
  @{Name='powder-quality'; Route='/powder-quality'}
)) {
  agent-browser --session $desktopSession open "$origin$($entry.Route)"
  agent-browser --session $desktopSession wait --load networkidle
  agent-browser --session $desktopSession screenshot --annotate (Join-Path $screenshotRoot "desktop-$($entry.Name).png")
  agent-browser --session $desktopSession eval "({text:document.body.innerText.length,documentOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
  agent-browser --session $desktopSession errors
  agent-browser --session $desktopSession console
  agent-browser --session $desktopSession network requests
}
```

Expected: meaningful content, no document overflow, no application error, and no 5xx
request. Record the known freeride container-only internal horizontal width separately
if still present and required metrics remain visible.

- [ ] **Step 8: Reproduce and document any discovered issue immediately.**

For each reproducible functional issue, follow the dogfood workflow: record the exact
route and viewport, capture annotated screenshots, record a video only for interactive
behavior, and write reproducible steps under `$qaRoot`. A favicon-only 404 is cosmetic.
Do not change product code until a failing automated regression reproduces any blocker.

- [ ] **Step 9: Close browser sessions and stop only the exact local container.**

```powershell
agent-browser --session $session close
agent-browser --session $desktopSession close
$runningId = docker inspect --format '{{.Id}}' $containerName
if ($runningId -ne $containerId) { throw 'container identity changed; refusing cleanup' }
docker rm -f $containerName
Write-Output "qaRoot=$qaRoot"
Write-Output "localData=$localData"
```

Preserve QA screenshots and local snapshot evidence until production closure is complete.

### Task 8: Publish the recovery branch, merge through review, and prove exact-commit CI

**Files:** canonical remote branches and pull request only

- [ ] **Step 1: Reconfirm remote divergence before publication.**

```powershell
git fetch origin --prune
$counts = @(git rev-list --left-right --count origin/main...HEAD) -split '\s+'
if ([int]$counts[0] -ne 0) { throw 'origin/main has incoming commits; stop and review them' }
git diff --quiet
if ($LASTEXITCODE -ne 0) { throw 'tracked unstaged changes exist' }
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { throw 'staged changes exist' }
git log --oneline origin/main..HEAD
```

Expected: `mainOnly=0`; the branch contains only the spec, plan, dependency, workflow,
and CI recovery commits.

- [ ] **Step 2: Push the implementation branch.**

This is an external publication checkpoint. Confirm authorization immediately before:

```powershell
$recoveryCommit = git rev-parse HEAD
git push --set-upstream origin codex/weather-recovery-implementation
if ($LASTEXITCODE -ne 0) { throw 'recovery branch push failed' }
$remoteCommit = (git ls-remote origin refs/heads/codex/weather-recovery-implementation).Split("`t")[0]
if ($remoteCommit -ne $recoveryCommit) { throw 'remote recovery branch mismatch' }
```

- [ ] **Step 3: Create the pull request and wait for PR CI.**

```powershell
$prUrl = gh pr create --repo janF19/Snow-forecast-europe --base main --head codex/weather-recovery-implementation --title 'Fix weather dependency recovery and deployment preflight' --body 'Pins the NumPy/Open-Meteo decoder stack, adds clean decode regression coverage, fails fast when Coolify prerequisites are absent, and requires pip dependency integrity in CI. Implements the approved weather recovery production-closure design.'
if ($LASTEXITCODE -ne 0) { throw 'pull request creation failed' }
gh pr checks $prUrl --repo janF19/Snow-forecast-europe --watch
if ($LASTEXITCODE -ne 0) { throw 'pull request checks failed' }
Write-Output $prUrl
```

- [ ] **Step 4: Review and merge the pull request.**

After code review approval and explicit merge authorization:

```powershell
gh pr merge $prUrl --repo janF19/Snow-forecast-europe --merge --delete-branch
if ($LASTEXITCODE -ne 0) { throw 'pull request merge failed' }
git fetch origin --prune
$releaseCommit = git rev-parse origin/main
Write-Output "releaseCommit=$releaseCommit"
```

- [ ] **Step 5: Watch application CI for the exact merged commit.**

```powershell
$run = gh run list --repo janF19/Snow-forecast-europe --workflow ci.yml --branch main --event push --limit 10 --json databaseId,headSha,status,conclusion,url | ConvertFrom-Json | Where-Object headSha -eq $releaseCommit | Select-Object -First 1
if (-not $run) { throw 'no application CI run found for release commit' }
gh run watch $run.databaseId --repo janF19/Snow-forecast-europe --exit-status
if ($LASTEXITCODE -ne 0) {
  gh run view $run.databaseId --repo janF19/Snow-forecast-europe --log-failed
  throw 'application CI failed'
}
Write-Output "applicationCi=$($run.url)"
```

Expected: exact merged commit passes build, `pip check`, JavaScript tests, and Python tests.

### Task 9: Establish GitHub and Coolify deployment prerequisites

**Files:** GitHub protected secrets and canonical Coolify application configuration only

- [ ] **Step 1: Verify required GitHub repository secret names without values.**

```powershell
$names = @(gh secret list --repo janF19/Snow-forecast-europe --json name | ConvertFrom-Json | ForEach-Object name)
foreach ($required in @('COOLIFY_DEPLOY_HOOK_URL', 'COOLIFY_API_TOKEN')) {
  if ($required -notin $names) { throw "missing GitHub Actions secret: $required" }
}
```

If either is absent, stop and have the repository owner add it through GitHub's
protected secret interface. Never request or paste a value into chat, a command line,
a file, or a browser snapshot.

- [ ] **Step 2: Load browser guidance and open the operator-supplied Coolify URL.**

```powershell
if (-not $env:COOLIFY_URL) { throw 'COOLIFY_URL is not set' }
agent-browser skills get core --full
agent-browser --session powder-coolify --headed open $env:COOLIFY_URL
agent-browser --session powder-coolify wait --load networkidle
agent-browser --session powder-coolify snapshot -i
```

If authentication is required, pause for the user to authenticate in the headed
browser. Do not accept credentials or tokens in chat.

- [ ] **Step 3: Verify the literal Coolify application contract.**

Using the canonical application settings pages, require:

```text
Repository: janF19/Snow-forecast-europe
Branch: main
Build pack: Dockerfile
Container port: 3002
Persistent storage name: powder-forecast-data
Persistent storage destination: /app/data
Runtime environment: DATA_DIR=/app/data
Repository auto-deploy: disabled
```

Capture a screenshot of each relevant settings panel with no secret value visible.
If any non-secret setting differs, correct it in Coolify, save it, reload the settings
page, and capture the corrected panel. Missing volume, destination, `DATA_DIR`, or
disabled auto-deploy remains a release blocker until the exact contract is visible.

- [ ] **Step 4: Close the settings browser session after recording the application identity.**

```powershell
agent-browser --session powder-coolify get url
agent-browser --session powder-coolify close
```

Record the Coolify application name/identifier and rollback image shown in the UI.

### Task 10: Publish one canonical weather artifact and deploy its exact commit

**Files:** automated weather-only commit on canonical `main`

- [ ] **Step 1: Dispatch the repaired weather workflow.**

```powershell
$dispatchedAt = [DateTimeOffset]::UtcNow
gh workflow run weather-cron.yml --repo janF19/Snow-forecast-europe --ref main
if ($LASTEXITCODE -ne 0) { throw 'weather workflow dispatch failed' }
Start-Sleep -Seconds 3
$weatherRun = gh run list --repo janF19/Snow-forecast-europe --workflow weather-cron.yml --event workflow_dispatch --limit 10 --json databaseId,createdAt,headBranch,status,conclusion,url | ConvertFrom-Json | Where-Object { $_.headBranch -eq 'main' -and [DateTimeOffset]$_.createdAt -ge $dispatchedAt.AddMinutes(-1) } | Sort-Object createdAt -Descending | Select-Object -First 1
if (-not $weatherRun) { throw 'dispatched weather run was not found' }
gh run watch $weatherRun.databaseId --repo janF19/Snow-forecast-europe --exit-status
if ($LASTEXITCODE -ne 0) {
  gh run view $weatherRun.databaseId --repo janF19/Snow-forecast-europe --log-failed
  throw 'weather generation/validation/deploy workflow failed'
}
Write-Output "weatherWorkflow=$($weatherRun.url)"
```

Expected: prerequisite check, dependency install, `pip check`, decoder regression,
real fetch, both validators, weather-only push, and Coolify hook succeed.

- [ ] **Step 2: Verify the automated commit is weather-only.**

```powershell
git fetch origin --prune
$weatherCommit = git rev-parse origin/main
$changed = @(git diff-tree --no-commit-id --name-only -r $weatherCommit)
if ($changed.Count -ne 1 -or $changed[0] -ne 'weather_dataFull_7.json') {
  throw "unexpected weather commit paths: $($changed -join ', ')"
}
git show --no-patch --format='%H %an <%ae> %s' $weatherCommit
```

Expected: GitHub Actions bot commit changing only `weather_dataFull_7.json`.

- [ ] **Step 3: Fast-forward local main and run both candidate validators.**

```powershell
git switch main
git pull --ff-only origin main
if ($LASTEXITCODE -ne 0) { throw 'local main could not fast-forward to weather commit' }
node scripts/validateWeatherData.js --candidate
if ($LASTEXITCODE -ne 0) { throw 'published artifact fails Node candidate validation' }
$publishedEnvironment = Join-Path $env:TEMP ("powder-published-weather-" + [guid]::NewGuid().ToString('N'))
py -3.12 -m venv $publishedEnvironment
$publishedPython = Join-Path $publishedEnvironment 'Scripts/python.exe'
& $publishedPython -m pip install --disable-pip-version-check -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'published validation dependency install failed' }
& $publishedPython -m pip check
if ($LASTEXITCODE -ne 0) { throw 'published validation pip check failed' }
$publishedSummary = @'
import json
from weather_batch import validate_weather_candidate

with open('weather_dataFull_7.json', encoding='utf-8') as stream:
    weather = json.load(stream)
with open('resorts_for_forecast.json', encoding='utf-8') as stream:
    resorts = json.load(stream)
issue_times = {
    lift['provenance']['issue_time_utc']
    for resort in weather.values()
    for lift in resort.get('elevations', {}).values()
    if lift.get('provenance', {}).get('issue_time_utc')
}
if len(issue_times) != 1:
    raise SystemExit(f'expected one issue time, found {len(issue_times)}')
issue_time = next(iter(issue_times))
summary = validate_weather_candidate(weather, resorts, issue_time)
print(json.dumps({'validation': summary, 'issueTime': issue_time}, sort_keys=True))
'@ | & $publishedPython - | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'published artifact fails Python candidate validation' }
$weatherIssueTime = $publishedSummary.issueTime
if (-not $weatherIssueTime) { throw 'published issue time was not captured' }
$publishedSummary | ConvertTo-Json -Depth 10
```

Expected: `$weatherIssueTime` contains the single published UTC issue time.

- [ ] **Step 4: Match the deployed Coolify revision.**

Open the canonical Coolify deployment page and compare its full source revision to:

```powershell
git rev-parse origin/main
```

Expected: the full 40-character deployed revision equals `$weatherCommit`. A healthy
older image does not satisfy this step. If the weather commit exists but the hook
failed, repair the hook/Coolify issue and deploy this exact commit without dispatching
a second weather run.

### Task 11: Prove first durable capture and same-release duplicate safety

**Files:** `/app/data/forecast_snapshots/YYYY-MM.jsonl` plus temporary verification records on the persistent volume

- [ ] **Step 1: Verify runtime and first snapshot against the exact issue time.**

In the deployed application terminal, set the recorded literal issue time, then run:

```sh
set -eu
: "${EXPECTED_ISSUE_TIME:?set EXPECTED_ISSUE_TIME to the Task 10 issue time}"
export EXPECTED_ISSUE_TIME
test "$DATA_DIR" = /app/data
test -d /app/data/forecast_snapshots
test "$(node --version | cut -d. -f1)" = v24
! command -v python3
MONTH="$(printf '%s' "$EXPECTED_ISSUE_TIME" | cut -c1-7)"
FILE="/app/data/forecast_snapshots/$MONTH.jsonl"
test -s "$FILE"
wc -l "$FILE"
sha256sum "$FILE"
node - "$FILE" <<'NODE'
const fs = require('node:fs');
const file = process.argv[2];
const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
if (!rows.length) throw new Error('snapshot file is empty');
if (rows.some((row) => row.issue_time_utc !== process.env.EXPECTED_ISSUE_TIME)) {
  throw new Error('snapshot issue time does not match deployed weather');
}
if (rows.some((row) => row.epci_version !== 'epci/v1')) {
  throw new Error('unexpected EPCI version');
}
console.log({ file, rows: rows.length, issueTime: process.env.EXPECTED_ISSUE_TIME });
NODE
```

Expected: nonempty `epci/v1` rows matching the exact weather issue time. Coolify logs
contain one `captured` JSON event and no recurring `invalid_forecast`,
`invalid_existing_snapshot`, or `storage_error` event.

- [ ] **Step 2: Persist the pre-restart identity on the volume.**

```sh
set -eu
MONTH="$(printf '%s' "$EXPECTED_ISSUE_TIME" | cut -c1-7)"
FILE="/app/data/forecast_snapshots/$MONTH.jsonl"
VERIFY_DIR=/app/data/release-verification
mkdir -p "$VERIFY_DIR"
sha256sum "$FILE" | tee "$VERIFY_DIR/epci-before.sha256"
wc -l < "$FILE" | tee "$VERIFY_DIR/epci-before.lines"
```

- [ ] **Step 3: Restart the same Coolify release.**

Use Coolify's restart action, not a new source build. Require the same full
`$weatherCommit` revision after the application returns healthy.

- [ ] **Step 4: Prove duplicate safety and clean verification records.**

```sh
set -eu
MONTH="$(printf '%s' "$EXPECTED_ISSUE_TIME" | cut -c1-7)"
FILE="/app/data/forecast_snapshots/$MONTH.jsonl"
VERIFY_DIR=/app/data/release-verification
sha256sum --check "$VERIFY_DIR/epci-before.sha256"
test "$(wc -l < "$FILE")" = "$(cat "$VERIFY_DIR/epci-before.lines")"
rm -f "$VERIFY_DIR/epci-before.sha256" "$VERIFY_DIR/epci-before.lines"
rmdir "$VERIFY_DIR"
```

Expected: hash and line count are unchanged; logs contain `duplicate` with `written:0`.

### Task 12: Prove the next weather batch is append-only, including month boundaries

**Files:** existing monthly snapshot data plus a temporary byte-for-byte baseline under `/app/data/release-verification`

- [ ] **Step 1: Record the current monthly file before the next scheduled run.**

Immediately before opening the application terminal, record the UTC lower bound used
to distinguish the future scheduled run from all existing runs:

```powershell
$nextBatchNotBefore = [DateTimeOffset]::UtcNow
Write-Output "nextBatchNotBefore=$($nextBatchNotBefore.ToString('O'))"
```

Retain this literal timestamp in the execution evidence. Then run in the deployed
application terminal:

```sh
set -eu
FILE="$(find /app/data/forecast_snapshots -maxdepth 1 -name '*.jsonl' -type f | sort | tail -n 1)"
test -s "$FILE"
VERIFY_DIR=/app/data/release-verification
mkdir -p "$VERIFY_DIR"
printf '%s\n' "$FILE" > "$VERIFY_DIR/epci-before.file"
cp "$FILE" "$VERIFY_DIR/$(basename "$FILE").before"
sha256sum "$FILE" > "$VERIFY_DIR/epci-before.sha256"
```

- [ ] **Step 2: Wait for the next successful scheduled weather workflow and exact deployment.**

Monitor the next `schedule` event:

```powershell
if (-not $nextBatchNotBefore) { throw 'restore nextBatchNotBefore from the recorded execution evidence' }
$deadline = [DateTimeOffset]::UtcNow.AddHours(26)
do {
  $nextRun = gh run list --repo janF19/Snow-forecast-europe --workflow weather-cron.yml --event schedule --limit 20 --json databaseId,createdAt,headSha,status,conclusion,url |
    ConvertFrom-Json |
    Where-Object { [DateTimeOffset]$_.createdAt -gt $nextBatchNotBefore } |
    Sort-Object createdAt |
    Select-Object -First 1
  if (-not $nextRun) { Start-Sleep -Seconds 30 }
} until ($nextRun -or [DateTimeOffset]::UtcNow -ge $deadline)
if (-not $nextRun) { throw 'no new scheduled weather workflow appeared within 26 hours' }
gh run watch $nextRun.databaseId --repo janF19/Snow-forecast-europe --exit-status
if ($LASTEXITCODE -ne 0) { throw 'next scheduled weather workflow failed' }
git fetch origin --prune
$nextWeatherCommit = git rev-parse origin/main
Write-Output "nextWeatherCommit=$nextWeatherCommit"
Write-Output "nextWeatherWorkflow=$($nextRun.url)"
```

Verify Coolify deploys `$nextWeatherCommit` before inspecting storage.

- [ ] **Step 3: Compare prior bytes and issue-time sets.**

Run in the deployed application terminal:

```sh
set -eu
VERIFY_DIR=/app/data/release-verification
BEFORE_FILE="$(cat "$VERIFY_DIR/epci-before.file")"
BEFORE_COPY="$VERIFY_DIR/$(basename "$BEFORE_FILE").before"
AFTER_FILE="$(find /app/data/forecast_snapshots -maxdepth 1 -name '*.jsonl' -type f | sort | tail -n 1)"
node - "$BEFORE_COPY" "$BEFORE_FILE" "$AFTER_FILE" <<'NODE'
const fs = require('node:fs');
const [beforeCopy, beforeFile, afterFile] = process.argv.slice(2);
const beforeLines = fs.readFileSync(beforeCopy, 'utf8').trim().split('\n');
const currentBeforeLines = fs.readFileSync(beforeFile, 'utf8').trim().split('\n');
const afterLines = fs.readFileSync(afterFile, 'utf8').trim().split('\n');
if (beforeFile === afterFile) {
  if (afterLines.length <= beforeLines.length) throw new Error('same-month snapshot did not grow');
  if (beforeLines.some((line, index) => afterLines[index] !== line)) throw new Error('existing rows changed');
} else {
  if (beforeLines.join('\n') !== currentBeforeLines.join('\n')) throw new Error('prior monthly file changed');
  if (!afterLines.length) throw new Error('new-month snapshot is empty');
}
const oldIssues = new Set(beforeLines.map((line) => JSON.parse(line).issue_time_utc));
const newIssues = new Set(afterLines.map((line) => JSON.parse(line).issue_time_utc));
const added = [...newIssues].filter((issue) => !oldIssues.has(issue));
if (added.length !== 1) throw new Error(`expected one new issue time, found ${added.length}`);
console.log({ beforeFile, afterFile, beforeRows: beforeLines.length, afterRows: afterLines.length, addedIssueTime: added[0] });
NODE
rm -f "$VERIFY_DIR/epci-before.file" "$VERIFY_DIR/epci-before.sha256" "$BEFORE_COPY"
rmdir "$VERIFY_DIR"
```

Expected: same-month files preserve the prior lines as an exact prefix and grow;
cross-month runs leave the prior file byte-identical and create a nonempty new file.
Exactly one new issue time appears, and logs contain a new `captured` event.

### Task 13: Prove backup, rollback readiness, production HTTP, and browser health

**Files:** host backup archive; no application repository mutation

- [ ] **Step 1: Execute the documented host-side backup.**

On the Docker host:

```sh
set -eu
VOLUME="$(docker volume ls --format '{{.Name}}' | grep 'powder-forecast-data' | head -n 1)"
test -n "$VOLUME"
BACKUP_DIR=/data/backups/powder-forecast
mkdir -p "$BACKUP_DIR"
docker run --rm -v "$VOLUME":/volume:ro -v "$BACKUP_DIR":/backup busybox \
  tar czf "/backup/epci-snapshots-$(date -u +%Y%m%dT%H%M%SZ).tar.gz" -C /volume .
ls -lh "$BACKUP_DIR"/epci-snapshots-*.tar.gz
```

Record the newest nonempty archive path and size. Do not restore over the live volume.

- [ ] **Step 2: Record rollback readiness.**

In Coolify, record the prior known-good application image/deployment identifier and
confirm the `powder-forecast-data` mount remains configured for rollback. Do not perform
a rollback merely to test it; rollback changes the image and never the snapshot volume.

- [ ] **Step 3: Smoke every required production route over HTTP.**

```powershell
if (-not $env:PRODUCTION_URL) { throw 'PRODUCTION_URL is not set' }
$productionOrigin = $env:PRODUCTION_URL.TrimEnd('/')
foreach ($route in @('/', '/decision?mode=go-soon', '/decision?mode=go-soon&page=2', '/decision?mode=plan-future', '/freeride', '/allHistory', '/powder-quality')) {
  $response = Invoke-WebRequest -UseBasicParsing -Uri "$productionOrigin$route" -TimeoutSec 30
  if ($response.StatusCode -ne 200 -or $response.RawContentLength -eq 0) {
    throw "$route failed production HTTP smoke"
  }
  Write-Output "$route $($response.StatusCode) $($response.RawContentLength) bytes"
}
```

- [ ] **Step 4: Repeat focused agent-browser QA in production.**

Load the browser guidance and create a separate evidence directory:

```powershell
agent-browser skills get core --full
agent-browser skills get dogfood
$productionQaRoot = Join-Path $env:TEMP ("powder-weather-production-qa-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $productionQaRoot -Force | Out-Null
$mobileSession = 'powder-weather-production-mobile'
$desktopSession = 'powder-weather-production-desktop'
```

Run the mobile decision assertions and capture every required mobile route:

```powershell
agent-browser --session $mobileSession set viewport 390 844
agent-browser --session $mobileSession open "$productionOrigin/decision?mode=go-soon"
agent-browser --session $mobileSession wait --load networkidle
agent-browser --session $mobileSession get count '.decision-row'
agent-browser --session $mobileSession eval "Array.from(document.querySelectorAll('.decision-row')).map(r => Number(r.cells[0].textContent.trim()))"
agent-browser --session $mobileSession click '.decision-toggle'
agent-browser --session $mobileSession eval "({expanded:document.querySelector('.decision-toggle').getAttribute('aria-expanded'),hidden:document.querySelector('.decision-detail').hidden,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
agent-browser --session $mobileSession screenshot --annotate (Join-Path $productionQaRoot 'mobile-decision-page-1.png')
agent-browser --session $mobileSession open "$productionOrigin/decision?mode=go-soon&page=2"
agent-browser --session $mobileSession wait --load networkidle
agent-browser --session $mobileSession eval "({rows:document.querySelectorAll('.decision-row').length,firstRank:Number(document.querySelector('.decision-row').cells[0].textContent.trim()),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
agent-browser --session $mobileSession screenshot --annotate (Join-Path $productionQaRoot 'mobile-decision-page-2.png')
foreach ($entry in @(
  @{Name='home'; Route='/'},
  @{Name='plan-future'; Route='/decision?mode=plan-future'},
  @{Name='freeride'; Route='/freeride'},
  @{Name='history'; Route='/allHistory'},
  @{Name='powder-quality'; Route='/powder-quality'}
)) {
  agent-browser --session $mobileSession open "$productionOrigin$($entry.Route)"
  agent-browser --session $mobileSession wait --load networkidle
  agent-browser --session $mobileSession screenshot --annotate (Join-Path $productionQaRoot "mobile-$($entry.Name).png")
  agent-browser --session $mobileSession eval "({text:document.body.innerText.length,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
  agent-browser --session $mobileSession errors
  agent-browser --session $mobileSession console
  agent-browser --session $mobileSession network requests
}
```

Run the desktop route checks and close both sessions:

```powershell
agent-browser --session $desktopSession set viewport 1440 1000
foreach ($entry in @(
  @{Name='home'; Route='/'},
  @{Name='decision'; Route='/decision?mode=go-soon'},
  @{Name='plan-future'; Route='/decision?mode=plan-future'},
  @{Name='freeride'; Route='/freeride'},
  @{Name='history'; Route='/allHistory'},
  @{Name='powder-quality'; Route='/powder-quality'}
)) {
  agent-browser --session $desktopSession open "$productionOrigin$($entry.Route)"
  agent-browser --session $desktopSession wait --load networkidle
  agent-browser --session $desktopSession screenshot --annotate (Join-Path $productionQaRoot "desktop-$($entry.Name).png")
  agent-browser --session $desktopSession eval "({text:document.body.innerText.length,documentOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"
  agent-browser --session $desktopSession errors
  agent-browser --session $desktopSession console
  agent-browser --session $desktopSession network requests
}
agent-browser --session $mobileSession close
agent-browser --session $desktopSession close
Write-Output "productionBrowserEvidence=$productionQaRoot"
```

Require:

```text
390x844: 50 decision rows on page 1, first page-2 rank 51, expanded evidence works,
         no mobile document overflow, all freeride metrics visible.
1440x1000: required route content visible; known internal freeride scroll recorded only
           if metrics remain visible.
Both: no page error, no uncaught console exception, no application 5xx request,
      experimental EPCI wording present, missing values not presented as favorable zero.
```

Capture annotated screenshots for every route and full reproduction evidence for every
new issue. Record favicon-only 404 separately as cosmetic.

- [ ] **Step 5: Assemble the final evidence handoff.**

The final execution report must contain literal recorded values for:

```text
Recovery branch commit
Merged main release commit
Application CI URL
Pinned dependency versions and pip-check result
Local JavaScript/Python/build/audit/Docker results
Real isolated candidate issue time and validator summaries
Local browser evidence directory and findings
GitHub weather workflow URL
Weather-only commit
Coolify deployed revision
First snapshot file, rows, issue time, SHA-256, captured event
Duplicate restart event and unchanged hash/count
Next-batch commit, workflow URL, new issue time, row/file comparison
Backup archive path and size
Rollback image/deployment identifier and retained volume
Production route status/byte counts
Production browser evidence and cosmetic observations
```

Do not claim production closure while any required value is absent.

### Task 14: Update snapshot-history wording only after capture and append proof

**Files:**
- Modify: `test/deploymentConfig.test.js`
- Modify: `README.md:44`

- [ ] **Step 1: Create a post-capture documentation branch.**

```powershell
git switch main
git pull --ff-only origin main
git switch -c codex/active-snapshot-docs
```

Expected: the branch begins at the exact weather commit already proven in production
and includes the later automated scheduled artifact if it has landed.

- [ ] **Step 2: Add the failing truthful-documentation regression.**

Append to `test/deploymentConfig.test.js`:

```javascript
test('README describes active immutable forecast snapshot accumulation', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  assert.match(readme, /production forecast snapshot accumulation is active/i);
  assert.doesNotMatch(readme, /no snapshot history has begun accumulating/i);
  assert.match(readme, /at least two winter seasons/i);
});
```

- [ ] **Step 3: Verify RED.**

```powershell
node --test test/deploymentConfig.test.js
```

Expected: FAIL because README still truthfully describes the pre-capture state.

- [ ] **Step 4: Replace the stale README sentence after Task 12 passes.**

Replace the long-term validation bullet with exactly:

```markdown
  - Long-term accuracy validation is underway but no accuracy claim is made: production forecast snapshot accumulation is active for successfully validated weather deployments. These immutable forecasts will be compared with observed conditions and transparent baselines across at least two winter seasons before any accuracy claim is considered — see `docs/epci-acceptance-gates.md`
```

- [ ] **Step 5: Verify GREEN and the complete test suite.**

```powershell
node --test test/deploymentConfig.test.js
if ($LASTEXITCODE -ne 0) { throw 'README deployment contract test failed' }
npm test
if ($LASTEXITCODE -ne 0) { throw 'full test suite failed after README update' }
```

- [ ] **Step 6: Commit the truthful post-capture documentation.**

```powershell
git add -- README.md test/deploymentConfig.test.js
git diff --cached --check
git commit -m "docs: record active forecast snapshot history"
git push -u origin codex/active-snapshot-docs
```

Open and merge a reviewed pull request from `codex/active-snapshot-docs`. It does not
trigger the weather workflow or change snapshot bytes.

## Completion checklist

- [ ] Exact dependencies and clean NumPy-backed decoding pass on Python 3.12.
- [ ] Weather workflow fails fast when deploy prerequisites are absent and verifies the environment before fetching.
- [ ] CI runs `pip check`; all local build, test, audit, validation, and Docker gates pass.
- [ ] A real isolated 294-resort candidate has one issue time and passes both validators.
- [ ] Local HTTP, snapshot, mobile, and desktop agent-browser acceptance passes.
- [ ] Recovery reaches `main` and exact-commit application CI passes.
- [ ] GitHub secret names and the exact Coolify volume/environment/auto-deploy contract exist.
- [ ] One canonical weather-only commit publishes and deploys at the exact Coolify revision.
- [ ] First snapshot capture matches the weather issue time and is nonempty `epci/v1` JSONL.
- [ ] Same-release restart logs `duplicate` and preserves file hash/count.
- [ ] Next successful batch preserves old bytes and adds exactly one issue time.
- [ ] Host backup, rollback identifier, production HTTP, and browser evidence are recorded.
- [ ] README is updated only after real capture and append proof.
- [ ] Final evidence handoff contains every literal required value.
