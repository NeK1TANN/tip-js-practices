import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';
export default function TaskForm({categories,initialTask=null,onSave,onCancel}) {
 const empty=()=>({title:'',priority:'medium',categoryId:String(categories[0]?.id??'')});
 const [draft,setDraft]=useState(()=>initialTask?{title:initialTask.title,priority:initialTask.priority,categoryId:String(initialTask.categoryId)}:empty());
 const [errors,setErrors]=useState({}),[notice,setNotice]=useState('');
 const change=e=>setDraft(d=>({...d,[e.target.name]:e.target.value}));
 function submit(e){e.preventDefault();const result=validateTaskDraft(draft,categories);setErrors(result.errors);if(!result.valid)return;const ok=onSave(result.value);if(ok){setNotice('Сохранено.');if(!initialTask)setDraft(empty());}else setNotice('Не удалось сохранить задачу.');}
 return <section><h2>{initialTask?'Редактирование задачи':'Новая задача'}</h2><form onSubmit={submit} noValidate><label htmlFor="task-title">Название</label><input id="task-title" name="title" value={draft.title} onChange={change} aria-invalid={Boolean(errors.title)} aria-describedby="title-error"/><p id="title-error" className="error">{errors.title}</p><label htmlFor="task-priority">Приоритет</label><select id="task-priority" name="priority" value={draft.priority} onChange={change}>{['low','medium','high'].map((p,i)=><option key={p} value={p}>{['Низкий','Средний','Высокий'][i]}</option>)}</select><p className="error">{errors.priority}</p><label htmlFor="task-category">Категория</label><select id="task-category" name="categoryId" value={draft.categoryId} onChange={change}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><p className="error">{errors.categoryId}</p><button>Сохранить</button>{initialTask&&<button type="button" onClick={onCancel}>Отмена</button>}</form><p role="status">{notice}</p></section>;
}
