const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('requirements pin the weather decoder dependency contract', () => {
  const requirements = fs
    .readFileSync(path.join(__dirname, '..', 'requirements.txt'), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  assert.deepEqual(requirements, [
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
  ]);
  assert.ok(requirements.every((requirement) => !requirement.includes('>=')));
});
