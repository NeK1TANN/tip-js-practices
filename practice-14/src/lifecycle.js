export function createShutdown({server,pool,logger,timeoutMs=10000}={}){
 let shutdownPromise;
 return function shutdown(signal='shutdown'){
  if(shutdownPromise)return shutdownPromise;
  shutdownPromise=(async()=>{
   logger?.info?.('shutdown_started',{signal});
   let timer;
   const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Shutdown timeout exceeded.')),timeoutMs);timer.unref?.();});
   const work=(async()=>{if(server?.listening) await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));if(pool)await pool.end();logger?.info?.('shutdown_complete',{signal});})();
   try { await Promise.race([work,timeout]); } finally { clearTimeout(timer); }
  })();
  return shutdownPromise;
 }
}
