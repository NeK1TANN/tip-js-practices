import { useCallback,useEffect,useRef,useState } from 'react';
export function useTaskData({api,filters}){
 const [snapshot,setSnapshot]=useState({tasks:[],categories:[],meta:{total:0}}),[status,setStatus]=useState('loading'),[error,setError]=useState(null),[mutationError,setMutationError]=useState(null),[pending,setPending]=useState(false),[reload,setReload]=useState(0);
 const mounted=useRef(false),requestId=useRef(0),mutation=useRef(null),busy=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;requestId.current++;mutation.current?.abort();};},[]);
 useEffect(()=>{const ctl=new AbortController(),id=++requestId.current;setStatus('loading');setError(null);api.loadInitialData(filters,{signal:ctl.signal}).then(data=>{if(mounted.current&&id===requestId.current&&!ctl.signal.aborted){setSnapshot(data);setStatus('ready');setError(null);}}).catch(cause=>{if(mounted.current&&id===requestId.current&&!ctl.signal.aborted){setStatus('error');setError(cause);}});return()=>ctl.abort();},[api,filters,reload]);
 const refresh=useCallback(()=>setReload(x=>x+1),[]);
 const mutate=useCallback(async operation=>{if(busy.current||!mounted.current)return false;busy.current=true;const ctl=new AbortController();mutation.current=ctl;setPending(true);setMutationError(null);try{await operation(ctl.signal);if(!mounted.current||ctl.signal.aborted)return false;refresh();return true;}catch(cause){if(mounted.current&&!ctl.signal.aborted)setMutationError(cause);return false;}finally{if(mutation.current===ctl)mutation.current=null;busy.current=false;if(mounted.current)setPending(false);}},[refresh]);
 const saveTask=useCallback((id,value)=>mutate(signal=>id==null?api.createTask(value,{signal}):api.updateTask(id,value,{signal})),[api,mutate]);
 const toggleTask=useCallback(task=>mutate(signal=>api.setTaskCompleted(task.id,!task.completed,{signal})),[api,mutate]);
 const deleteTask=useCallback(id=>mutate(signal=>api.deleteTask(id,{signal})),[api,mutate]);
 const resetData=useCallback(()=>mutate(signal=>api.resetDemoData({signal})),[api,mutate]);
 return {snapshot,status,error,mutationError,pending,refresh,saveTask,toggleTask,deleteTask,resetData};
}
