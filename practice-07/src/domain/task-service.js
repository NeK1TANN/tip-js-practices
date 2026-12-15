// Pure domain helpers shared by the interface and checks.
export function validateTaskDraft(draft, categories) {
  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  const categoryId = typeof draft.categoryId === 'number' ? draft.categoryId : Number(draft.categoryId);
  const value = { title, priority: draft.priority, categoryId };
  const errors = {};
  if (!title || title.length > 100) errors.title = 'Название должно содержать от 1 до 100 символов.';
  if (!['low', 'medium', 'high'].includes(value.priority)) errors.priority = 'Выберите допустимый приоритет.';
  if (!Number.isSafeInteger(categoryId) || !categories.some(c => c.id === categoryId)) errors.categoryId = 'Выберите существующую категорию.';
  return { valid: Object.keys(errors).length === 0, value, errors };
}
export function selectTasks(tasks, filters) {
  const q = String(filters.q ?? '').trim().toLocaleLowerCase('ru-RU');
  return tasks.filter(t => (!q || t.title.toLocaleLowerCase('ru-RU').includes(q)) && (!['true','false'].includes(filters.completed) || t.completed === (filters.completed === 'true')) && (!filters.priority || t.priority === filters.priority) && (!filters.categoryId || t.categoryId === Number(filters.categoryId)));
}
export function getTaskStats(tasks) { const completed = tasks.filter(t => t.completed).length; return { total: tasks.length, completed, active: tasks.length - completed }; }
export function addTask(tasks, value, id) { if (!Number.isSafeInteger(id) || id <= 0 || tasks.some(t => t.id === id)) throw new TypeError('Некорректный или занятый id задачи.'); return [...tasks, { id, ...value, completed: false }]; }
export function updateTask(tasks, id, value) { return tasks.map(t => t.id === id ? { ...t, title: value.title, priority: value.priority, categoryId: value.categoryId } : t); }
export function toggleTask(tasks, id) { return tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t); }
export function removeTask(tasks, id) { return tasks.filter(t => t.id !== id); }
