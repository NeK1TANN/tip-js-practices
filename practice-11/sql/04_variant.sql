-- Вариант 6: невыполненные задачи категории «Проект», кроме низкого приоритета. Ожидаемые id: 4, 28, 34.
SELECT t.id, t.title, t.priority, c.name AS category_name
FROM public.tasks AS t
JOIN public.categories AS c ON c.id = t.category_id
WHERE c.name = 'Проект'
  AND t.completed = false
  AND t.priority <> 'low'
ORDER BY t.id;
