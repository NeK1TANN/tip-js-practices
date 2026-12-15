export function createRequestTracker() {
  let activeRequests = 0;
  const waiters = new Set();
  const finishWaiters = () => {
    if (activeRequests !== 0) return;
    for (const resolve of waiters) resolve();
    waiters.clear();
  };
  return {
    get activeCount() { return activeRequests; },
    begin() {
      activeRequests += 1;
      let finished = false;
      return () => {
        if (finished) return;
        finished = true;
        activeRequests -= 1;
        finishWaiters();
      };
    },
    waitForZero() {
      return activeRequests === 0 ? Promise.resolve() : new Promise(resolve => waiters.add(resolve));
    },
    middleware() {
      return (_req, res, next) => {
        const finish = this.begin();
        res.once('finish', finish);
        res.once('close', finish);
        next();
      };
    },
  };
}
