-- Вариант 5 (номер 21 приводится по формуле ((21-1) % 8) + 1): категории с двумя и более выполненными задачами.
SELECT c.id, c.name, count(t.id) FILTER (WHERE t.completed) AS completed_count
FROM public.categories c
JOIN public.tasks t ON t.category_id=c.id
GROUP BY c.id,c.name
HAVING count(t.id) FILTER (WHERE t.completed) >= 2
ORDER BY c.id;
