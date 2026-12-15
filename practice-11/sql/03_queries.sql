-- Q1: задачи и название категории.
SELECT t.id, t.title, t.completed, t.priority, t.category_id AS "categoryId", c.name AS category_name
FROM public.tasks t JOIN public.categories c ON c.id=t.category_id ORDER BY t.id;

-- Q2: невыполненные high категории 2.
SELECT id, title FROM public.tasks WHERE completed=false AND priority='high' AND category_id=2 ORDER BY id;

-- Q3: поиск без учёта регистра.
SELECT id, title FROM public.tasks WHERE title ILIKE '%ПРОВЕР%' ORDER BY id;

-- Q4: число задач во всех категориях, включая пустые.
SELECT c.id, c.name, count(t.id) AS task_count FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name ORDER BY c.id;

-- Q5: выполненные и активные количества по категории.
SELECT c.id, c.name, count(t.id) FILTER (WHERE t.completed) AS completed_count, count(t.id) FILTER (WHERE t.id IS NOT NULL AND NOT t.completed) AS active_count
FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name ORDER BY c.id;

-- Q6: категории с четырьмя и более задачами.
SELECT c.id, c.name, count(t.id) AS task_count FROM public.categories c JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name HAVING count(t.id)>=4 ORDER BY c.id;

-- Q7: задача 4 в формате API.
SELECT id, title, completed, priority, category_id AS "categoryId" FROM public.tasks WHERE id=4 ORDER BY id;
