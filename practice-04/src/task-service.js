const priorities = new Set(["low", "medium", "high"]);
const validTitle = (title) => typeof title === "string" && title.trim().length >= 1 && title.trim().length <= 100;
const validId = (id) => Number.isSafeInteger(id) && id > 0;
const fail = (error) => ({ ok: false, error });
export function createTask(id,title,priority="medium") { if(!validId(id)) return fail("Идентификатор должен быть положительным целым числом."); if(!validTitle(title)) return fail("Название должно содержать от 1 до 100 символов."); if(!priorities.has(priority)) return fail("Недопустимый приоритет."); return {ok:true,task:{id,title:title.trim(),completed:false,priority}}; }
export function findTaskById(tasks,id){return tasks.find(t=>t.id===id)}
export function getPendingTasks(tasks){return tasks.filter(t=>!t.completed)}
export function getTaskTitles(tasks){return tasks.map(t=>t.title)}
export function getTaskStats(tasks){const total=tasks.length,completed=tasks.filter(t=>t.completed).length;return {total,completed,pending:total-completed,progress:total?completed/total*100:0}}
export function addTask(tasks,id,title,priority="medium"){const r=createTask(id,title,priority); if(!r.ok)return r; if(findTaskById(tasks,id))return fail("Задача с таким id уже существует."); return {ok:true,tasks:[...tasks,r.task]}}
export function setTaskCompleted(tasks,id,completed){if(!validId(id)||typeof completed!=="boolean")return fail("Некорректный id или статус."); if(!findTaskById(tasks,id))return fail("Задача не найдена.");return {ok:true,tasks:tasks.map(t=>t.id===id?{...t,completed}:{...t})}}
export function renameTask(tasks,id,title){if(!validId(id)||!findTaskById(tasks,id))return fail("Задача не найдена.");if(!validTitle(title))return fail("Название должно содержать от 1 до 100 символов.");return {ok:true,tasks:tasks.map(t=>t.id===id?{...t,title:title.trim()}:{...t})}}
export function removeTask(tasks,id){if(!validId(id)||!findTaskById(tasks,id))return fail("Задача не найдена.");return {ok:true,tasks:tasks.filter(t=>t.id!==id)}}
export function updateTask(tasks,id,title,priority){if(!validId(id)||!findTaskById(tasks,id))return fail("Задача не найдена.");if(!validTitle(title))return fail("Название должно содержать от 1 до 100 символов.");if(!priorities.has(priority))return fail("Недопустимый приоритет.");return {ok:true,tasks:tasks.map(t=>t.id===id?{...t,title:title.trim(),priority}:t)}}

