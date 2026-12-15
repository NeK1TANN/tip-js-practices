import { ApiError } from './errors.js';

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseFilters(searchParams) {
  const allowed = new Set(['completed', 'priority', 'categoryId', 'q']);
  for (const name of searchParams.keys()) {
    if (!allowed.has(name)) throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр: ${name}.`);
    if (searchParams.getAll(name).length !== 1) throw new ApiError(400, 'INVALID_QUERY', `Параметр ${name} не должен повторяться.`);
  }
  const value = (name) => searchParams.has(name) ? searchParams.get(name) : null;
  const completedRaw = value('completed');
  if (completedRaw !== null && completedRaw !== 'true' && completedRaw !== 'false') {
    throw new ApiError(400, 'INVALID_QUERY', 'Параметр completed должен быть true или false.');
  }
  const priority = value('priority');
  if (priority !== null && !['low', 'medium', 'high'].includes(priority)) {
    throw new ApiError(400, 'INVALID_QUERY', 'Недопустимый приоритет.');
  }
  const categoryRaw = value('categoryId');
  let categoryId = null;
  if (categoryRaw !== null) {
    if (!/^[1-9]\d*$/.test(categoryRaw) || !Number.isSafeInteger(Number(categoryRaw))) {
      throw new ApiError(400, 'INVALID_QUERY', 'categoryId должен быть положительным безопасным целым числом.');
    }
    categoryId = Number(categoryRaw);
  }
  const q = (value('q') ?? '').trim();
  if (q.length > 100) throw new ApiError(400, 'INVALID_QUERY', 'Длина q не должна превышать 100 символов.');
  return { completed: completedRaw === null ? null : completedRaw === 'true', priority, categoryId, q };
}
