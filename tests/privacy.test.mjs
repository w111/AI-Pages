import assert from 'node:assert/strict';
import test from 'node:test';
import { check } from '../scripts/privacy.mjs';

test('Отсекает личные контакты, пути и секреты', () => {
  for (const value of [
    'author@' + 'private.invalid',
    '/' + 'Users/person/project',
    '/' + 'home/person/project',
    'C:' + '\\Users\\person',
    'laptop.' + 'local',
    'api_key="' + 'a'.repeat(32) + '"',
    '-----BEGIN ' + 'PRIVATE KEY-----',
  ])
    assert.ok(check(value));
});

test('Разрешает GitHub noreply и учебные примеры в исходниках', () => {
  assert.equal(check('1+tester@users.noreply.github.com', true), undefined);
  assert.equal(check('demo@example.org'), undefined);
  assert.ok(check('demo@example.org', true));
  assert.equal(check('C:' + '\\Users\\Guest'), undefined);
});
