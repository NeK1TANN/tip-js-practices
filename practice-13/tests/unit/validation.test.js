import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../../src/errors.js';
import { validateTaskInput } from '../../src/task-validation.js';
import { parseFilters, parsePositiveId } from '../../src/validation.js';

const categories = new Set([1, 2, 3]);

test('parsePositiveId принимает диапазон integer PostgreSQL', () => {
  assert.equal(parsePositiveId('1'), 1);
  assert.equal(parsePositiveId('2147483647'), 2147483647);
});

test('parsePositiveId отклоняет неоднозначные и недопустимые значения', () => {
  for (const value of ['0', '-1', '+1', '01', '1.0', ' 1', '2147483648', 'abc']) {
    assert.equal(parsePositiveId(value), null, value);
  }
});

test('parseFilters разбирает полный набор фильтров', () => {
  const params = new URLSearchParams({
    completed: 'false',
    priority: 'high',
    categoryId: '2',
    q: '  ПРОВЕР  ',
  });
  assert.deepEqual(parseFilters(params), {
    completed: false,
    priority: 'high',
    categoryId: 2,
    q: 'ПРОВЕР',
  });
});

test('parseFilters возвращает нейтральные значения без query', () => {
  assert.deepEqual(parseFilters(new URLSearchParams()), {
    completed: null,
    priority: null,
    categoryId: null,
    q: '',
  });
});

test('parseFilters отклоняет неизвестный и повторённый параметр', () => {
  assert.throws(
    () => parseFilters(new URLSearchParams('page=1')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
  assert.throws(
    () => parseFilters(new URLSearchParams('q=a&q=b')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
});

test('validateTaskInput нормализует POST без изменения исходного объекта', () => {
  const source = { title: '  Новая задача  ', priority: 'medium', categoryId: 2 };
  const result = validateTaskInput(source, { categoryIds: categories });
  assert.deepEqual(result, { title: 'Новая задача', priority: 'medium', categoryId: 2 });
  assert.equal(source.title, '  Новая задача  ');
  assert.notEqual(result, source);
});

test('validateTaskInput сохраняет false при частичном обновлении', () => {
  assert.deepEqual(
    validateTaskInput({ completed: false }, { partial: true, categoryIds: categories }),
    { completed: false },
  );
});


test('валидация отклоняет не-объекты и массивы',()=>{for(const value of [null,[],1,'x'])assert.throws(()=>validateTaskInput(value,{categoryIds:categories}),e=>e.status===400&&e.code==='VALIDATION_ERROR');});
test('POST сообщает обязательные и неизвестные поля',()=>{assert.throws(()=>validateTaskInput({title:'X',alien:1},{categoryIds:categories}),e=>Object.hasOwn(e.details,'priority')&&Object.hasOwn(e.details,'categoryId')&&Object.hasOwn(e.details,'alien'));});
test('PATCH запрещает пустой объект и отсутствующую категорию',()=>{for(const value of [{},{categoryId:99}])assert.throws(()=>validateTaskInput(value,{partial:true,categoryIds:categories}),e=>e.status===400);});
test('валидация проверяет границы названия, приоритет и boolean completed',()=>{for(const value of [{title:' ',priority:'low',categoryId:1},{title:'x'.repeat(101),priority:'low',categoryId:1},{title:'X',priority:'urgent',categoryId:1},{completed:'false'}])assert.throws(()=>validateTaskInput(value,{partial:true,categoryIds:categories}),e=>e.code==='VALIDATION_ERROR');});
