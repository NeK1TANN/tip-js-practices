export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters) {
  const clauses = [], values = [];
  const add = (sql, value) => { values.push(value); clauses.push(`${sql} $${values.length}`); };
  if (filters.completed !== null) add('completed =', filters.completed);
  if (filters.priority !== null) add('priority =', filters.priority);
  if (filters.categoryId !== null) add('category_id =', filters.categoryId);
  if (filters.q) { add('title ILIKE', `%${escapeLikePattern(filters.q)}%`); clauses[clauses.length - 1] += ` ESCAPE '\\'`; }
  return { text: `SELECT ${taskColumns} FROM public.tasks${clauses.length ? ` WHERE ${clauses.join(' AND ')}` : ''} ORDER BY id`, values };
}

export function buildUpdateTaskQuery(id, changes) {
  const columns = [['title','title'],['completed','completed'],['priority','priority'],['categoryId','category_id']];
  const allowed = new Set(columns.map(([key]) => key));
  if (!changes || Object.keys(changes).some(key => !allowed.has(key))) throw new TypeError('Неизвестное поле изменения.');
  const values = [], assignments = [];
  for (const [key,column] of columns) if (Object.hasOwn(changes,key)) { values.push(changes[key]); assignments.push(`${column} = $${values.length}`); }
  if (!assignments.length) throw new TypeError('Нужно передать хотя бы одно поле изменения.');
  values.push(id);
  return { text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns}`, values };
}
