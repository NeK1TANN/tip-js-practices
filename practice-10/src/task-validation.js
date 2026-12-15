import { ApiError } from './errors.js';

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  const details = Object.create(null);
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    details.body = 'Тело запроса должно быть JSON-объектом.';
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }

  const allowed = new Set(partial
    ? ['title', 'priority', 'categoryId', 'completed']
    : ['title', 'priority', 'categoryId']);
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) details[key] = key === 'id'
      ? 'Поле id назначается сервером.'
      : `Поле ${key} не разрешено.`;
  }

  const result = {};
  if (!partial || Object.hasOwn(value, 'title')) {
    if (typeof value.title !== 'string') details.title = 'Название должно быть строкой.';
    else {
      const title = value.title.trim();
      if (title.length < 1 || title.length > 100) details.title = 'Название должно содержать от 1 до 100 символов.';
      else result.title = title;
    }
  }
  if (!partial || Object.hasOwn(value, 'priority')) {
    if (!['low', 'medium', 'high'].includes(value.priority)) details.priority = 'Приоритет должен быть low, medium или high.';
    else result.priority = value.priority;
  }
  if (!partial || Object.hasOwn(value, 'categoryId')) {
    if (!Number.isSafeInteger(value.categoryId) || value.categoryId <= 0) details.categoryId = 'Категория должна быть положительным целым числом.';
    else if (!(categoryIds instanceof Set) || !categoryIds.has(value.categoryId)) details.categoryId = 'Неизвестная категория.';
    else result.categoryId = value.categoryId;
  }
  if (partial && Object.hasOwn(value, 'completed')) {
    if (typeof value.completed !== 'boolean') details.completed = 'Статус должен быть boolean.';
    else result.completed = value.completed;
  }
  if (partial && Object.keys(value).length === 0) details.body = 'PATCH должен содержать хотя бы одно поле.';
  if (Object.keys(details).length) throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  return result;
}
