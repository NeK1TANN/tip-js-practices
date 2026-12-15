import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

async function withApi(options, run) {
  const running = await startServer(createApp(options));
  try {
    await run(running.origin);
  } finally {
    await running.close();
  }
}

function json(value, method = 'POST') {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  };
}

test('health подтверждает БД и не раскрывает Express', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const { response, body } = await request(origin, '/api/health');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { data: { status: 'ok', database: 'connected' } });
    assert.equal(response.headers.get('x-powered-by'), null);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});

test('GET списка применяет четыре фильтра', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const answer = await request(
      origin,
      '/api/tasks?completed=false&priority=high&categoryId=2&q=%D0%BC%D0%BE%D0%B4%D0%B5%D0%BB%D1%8C',
    );
    assert.equal(answer.response.status, 200);
    assert.deepEqual(
      answer.body.data.map((task) => task.id),
      [4],
    );
    assert.equal(answer.body.meta.total, 1);
  });
});

test('GET по id различает неверный, отсутствующий и существующий id', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    assert.equal((await request(origin, '/api/tasks/0')).response.status, 400);
    assert.equal((await request(origin, '/api/tasks/999')).response.status, 404);
    const found = await request(origin, '/api/tasks/4');
    assert.equal(found.response.status, 200);
    assert.equal(found.body.data.title, 'Подготовить модель задач');
  });
});

test('POST → PATCH → DELETE сохраняет контракт', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const created = await request(
      origin,
      '/api/tasks',
      json({ title: '  Проверить тесты  ', priority: 'high', categoryId: 2 }),
    );
    assert.equal(created.response.status, 201);
    assert.equal(created.body.data.title, 'Проверить тесты');
    assert.equal(created.response.headers.get('location'), `/api/tasks/${created.body.data.id}`);

    const updated = await request(
      origin,
      `/api/tasks/${created.body.data.id}`,
      json({ completed: true }, 'PATCH'),
    );
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.data.completed, true);
    assert.equal(updated.body.data.title, 'Проверить тесты');

    const deleted = await request(origin, `/api/tasks/${created.body.data.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.response.status, 204);
    assert.equal(deleted.body, null);
  });
});

test('debug reset доступен только при явном включении', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    assert.equal(
      (await request(origin, '/api/debug/reset', { method: 'POST' })).response.status,
      404,
    );
  });
  await withApi({ store: createFakeStore(), enableDebugReset: true }, async (origin) => {
    const answer = await request(origin, '/api/debug/reset', { method: 'POST' });
    assert.equal(answer.response.status, 200);
    assert.deepEqual(answer.body, { data: { reset: true, total: 3 } });
  });
});


test('Вариант 6: пустой и сломанный JSON отклоняются с INVALID_JSON',async()=>{await withApi({store:createFakeStore()},async origin=>{const wrong=await request(origin,'/api/tasks',{method:'POST',headers:{'Content-Type':'text/plain'},body:'{}'});assert.equal(wrong.response.status,415);assert.equal(wrong.body.error.code,'UNSUPPORTED_MEDIA_TYPE');const empty=await request(origin,'/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:''});assert.equal(empty.response.status,400);assert.equal(empty.body.error.code,'INVALID_JSON');const broken=await request(origin,'/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:'{' });assert.equal(broken.response.status,400);assert.equal(broken.body.error.code,'INVALID_JSON');});});
test('validation rejects unknown fields and category without mutating tasks',async()=>{await withApi({store:createFakeStore()},async origin=>{const before=(await request(origin,'/api/tasks')).body;for(const value of [{title:'X',priority:'high',categoryId:2,extra:true},{title:'X',priority:'high',categoryId:999}]){const r=await request(origin,'/api/tasks',json(value));assert.equal(r.response.status,400);assert.equal(r.body.error.code,'VALIDATION_ERROR');}assert.deepEqual((await request(origin,'/api/tasks')).body,before);});});
test('405 includes Allow and OPTIONS returns CORS headers',async()=>{await withApi({store:createFakeStore()},async origin=>{const r=await request(origin,'/api/tasks',{method:'PUT'});assert.equal(r.response.status,405);assert.match(r.response.headers.get('allow'),/POST/);const pre=await request(origin,'/api/tasks',{method:'OPTIONS'});assert.equal(pre.response.status,204);assert.match(pre.response.headers.get('access-control-allow-methods'),/PATCH/);});});
test('database SQLSTATEs become safe API errors',async()=>{const store=createFakeStore();store.createTask=async()=>{throw Object.assign(new Error('secret db detail'),{code:'23503'});};await withApi({store},async origin=>{const r=await request(origin,'/api/tasks',json({title:'X',priority:'high',categoryId:2}));assert.equal(r.response.status,400);assert.equal(r.body.error.code,'VALIDATION_ERROR');assert.doesNotMatch(JSON.stringify(r.body),/secret db detail/);});const unavailable=createFakeStore();unavailable.listCategories=async()=>{throw Object.assign(new Error('secret host'),{code:'08006'});};await withApi({store:unavailable},async origin=>{const r=await request(origin,'/api/categories');assert.equal(r.response.status,503);assert.equal(r.body.error.code,'DATABASE_UNAVAILABLE');assert.doesNotMatch(JSON.stringify(r.body),/secret host/);});});
test('PATCH returns 404 if row disappears after resource lookup',async()=>{const store=createFakeStore();store.updateTask=async()=>null;await withApi({store},async origin=>{const r=await request(origin,'/api/tasks/4',json({title:'Changed'},'PATCH'));assert.equal(r.response.status,404);assert.equal(r.body.error.code,'TASK_NOT_FOUND');});});
