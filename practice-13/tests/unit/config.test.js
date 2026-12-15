import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

test('readConfig читает полную корректную конфигурацию', () => {
  const config = readConfig({
    API_PORT: '5513',
    DATABASE_URL: 'postgresql://user:password@127.0.0.1:5432/test',
    ENABLE_DEBUG_RESET: 'true',
  });
  assert.deepEqual(config, {
    port: 5513,
    connectionString: 'postgresql://user:password@127.0.0.1:5432/test',
    enableDebugReset: true,
  });
});

test('readConfig использует безопасные значения по умолчанию', () => {
  const config = readConfig({ DATABASE_URL: 'postgresql://example' });
  assert.equal(config.port, 5505);
  assert.equal(config.enableDebugReset, false);
});


test('readConfig требует непустой DATABASE_URL',()=>{assert.throws(()=>readConfig({}),/DATABASE_URL/);assert.throws(()=>readConfig({DATABASE_URL:'  '}),/DATABASE_URL/);});
test('readConfig проверяет границы порта и boolean reset',()=>{for(const API_PORT of ['abc','1023','65536'])assert.throws(()=>readConfig({DATABASE_URL:'postgres://x',API_PORT}),/API_PORT/);assert.throws(()=>readConfig({DATABASE_URL:'postgres://x',ENABLE_DEBUG_RESET:'1'}),/ENABLE_DEBUG_RESET/);});
test('readConfig принимает только true/false для reset',()=>assert.equal(readConfig({DATABASE_URL:'postgres://x',ENABLE_DEBUG_RESET:'false'}).enableDebugReset,false));
