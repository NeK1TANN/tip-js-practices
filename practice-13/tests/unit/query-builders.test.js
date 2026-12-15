import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildListTasksQuery,
  buildUpdateTaskQuery,
  escapeLikePattern,
} from '../../src/query-builders.js';

const compact = (value) => value.replace(/\s+/g, ' ').trim();
const empty = { completed: null, priority: null, categoryId: null, q: '' };

test('escapeLikePattern не изменяет обычный текст', () => {
  assert.equal(escapeLikePattern('обычный текст'), 'обычный текст');
});

test('SELECT без фильтров не содержит WHERE и имеет порядок', () => {
  const query = buildListTasksQuery(empty);
  assert.deepEqual(query.values, []);
  assert.doesNotMatch(query.text, /\bWHERE\b/i);
  assert.match(compact(query.text), /FROM public\.tasks ORDER BY id$/i);
});

test('SELECT нумерует все параметры в фиксированном порядке', () => {
  const query = buildListTasksQuery({
    completed: false,
    priority: 'high',
    categoryId: 2,
    q: 'api',
  });
  assert.deepEqual(query.values, [false, 'high', 2, '%api%']);
  assert.match(compact(query.text), /completed = \$1.*priority = \$2.*category_id = \$3/i);
  assert.match(compact(query.text), /title ILIKE \$4 ESCAPE '\\'/i);
});

test('UPDATE использует фиксированный порядок независимо от JSON', () => {
  const query = buildUpdateTaskQuery(34, {
    categoryId: 3,
    priority: 'low',
    title: 'Готово',
  });
  assert.deepEqual(query.values, ['Готово', 'low', 3, 34]);
  assert.match(
    compact(query.text),
    /SET title = \$1, priority = \$2, category_id = \$3 WHERE id = \$4/i,
  );
});


test('LIKE экранирует %, _ и обратный слеш',()=>assert.equal(escapeLikePattern('a%_\\b'), 'a\\%\\_\\\\b'));
test('значение q передаётся параметром, а не в SQL',()=>{const q='x\' OR 1=1 --';const built=buildListTasksQuery({...empty, q});assert.ok(!built.text.includes(q));assert.equal(built.values[0],`%${q}%`);});
test('UPDATE completed=false сохраняется параметром',()=>{const q=buildUpdateTaskQuery(4,{completed:false});assert.deepEqual(q.values,[false,4]);assert.match(q.text,/completed = \$1/);});
test('UPDATE отклоняет пустые и неизвестные изменения',()=>{assert.throws(()=>buildUpdateTaskQuery(4,{}),/хотя бы одно/i);assert.throws(()=>buildUpdateTaskQuery(4,{wat:1}),/неизвестное/i);});
