const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('weather workflow uses the supported dependency and deploy contract', () => {
  const text = fs.readFileSync('.github/workflows/weather-cron.yml', 'utf8');
  assert.match(text, /python-version:\s*['"]3\.12['"]/);
  assert.match(text, /python -m pip install -r requirements\.txt/);
  assert.doesNotMatch(text, /pandas|pip install requests==/);
  assert.match(text, /node scripts\/validateWeatherData\.js/);
  assert.match(text, /id:\s*publish/);
  assert.match(text, /steps\.publish\.outputs\.changed == 'true'/);
  assert.match(text, /curl --fail-with-body/);
});

test('application CI pins Node 24 and Python 3.12 and runs the full gate', () => {
  const text = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
  assert.match(text, /node-version:\s*['"]24['"]/);
  assert.match(text, /python-version:\s*['"]3\.12['"]/);
  for (const command of ['npm ci', 'npm run build', 'python -m pip check', 'npm test']) assert.match(text, new RegExp(command.replaceAll(' ', '\\s+')));
  const buildIndex = text.indexOf('- run: npm run build');
  const pipCheckIndex = text.indexOf('- run: python -m pip check');
  const testIndex = text.indexOf('- run: npm test');
  assert.ok(
    buildIndex < pipCheckIndex && pipCheckIndex < testIndex,
    'CI must run pip check after dependency installation and before tests',
  );
  assert.match(text, /paths-ignore:[\s\S]*weather_dataFull_7\.json/);
});

test('weather workflow checks deploy prerequisites before installing or fetching', () => {
  const text = fs.readFileSync('.github/workflows/weather-cron.yml', 'utf8');
  const preflightIndex = text.indexOf('- name: Verify deployment prerequisites');
  const installIndex = text.indexOf('- name: Install dependencies');
  const fetchIndex = text.indexOf('- name: Fetch weather data');

  assert.ok(preflightIndex >= 0);
  assert.ok(preflightIndex < installIndex);
  assert.ok(preflightIndex < fetchIndex);
  assert.match(text, /COOLIFY_DEPLOY_HOOK_URL:\s*\$\{\{ secrets\.COOLIFY_DEPLOY_HOOK_URL \}\}/);
  assert.match(text, /COOLIFY_API_TOKEN:\s*\$\{\{ secrets\.COOLIFY_API_TOKEN \}\}/);
  assert.match(text, /test -n "\$COOLIFY_DEPLOY_HOOK_URL"/);
  assert.match(text, /test -n "\$COOLIFY_API_TOKEN"/);
});

test('weather workflow verifies the installed Python environment before fetching', () => {
  const text = fs.readFileSync('.github/workflows/weather-cron.yml', 'utf8');
  const verifyIndex = text.indexOf('- name: Verify Python environment');
  const fetchIndex = text.indexOf('- name: Fetch weather data');

  assert.ok(verifyIndex >= 0);
  assert.ok(verifyIndex < fetchIndex);
  assert.match(text, /python -m pip check/);
  assert.match(text, /python -m unittest tests\.test_weather_dependencies -v/);
});
