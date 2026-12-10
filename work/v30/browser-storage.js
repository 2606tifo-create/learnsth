(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasBrowserStorage = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function create(access, options = {}) {
    const memory = new Map(), failedWrites = new Set(), failureKinds = new Map(), failedRequests = new Map(), readKeys = new Set();
    let native, initialized = false, temporary = false;

    function state() { return { temporary, failedWrites: Array.from(failedWrites), failureKinds:Array.from(new Set(failureKinds.values())) }; }
    function notify() { if (typeof options.onChange === "function") options.onChange(state()); }
    function useTemporary() {
      if (temporary) return;
      temporary = true;
      // Never replay this partial in-memory view into previously unread browser data.
      // Reloading after access is restored starts a new view from the real storage.
      notify();
    }
    function target() {
      if (!initialized) {
        initialized = true;
        try {
          native = access();
          if (!native || typeof native.getItem !== "function" || typeof native.setItem !== "function"
            || typeof native.removeItem !== "function" || typeof native.key !== "function") throw Error("Storage unavailable");
        } catch (_) { useTemporary(); }
      }
      return native;
    }
    function read(action, fallback) {
      const real = target();
      if (!temporary) {
        try { return action(real); }
        catch (_) { useTemporary(); }
      }
      return fallback();
    }
    function write(key, action, update, request) {
      const before=memory.get(key)??null,known=readKeys.has(key);
      const real = target();
      if (!temporary) {
        try { action(real); }
        catch (error) {
          const kind=["QuotaExceededError","NS_ERROR_DOM_QUOTA_REACHED"].includes(error?.name)?"quota":error?.name==="SecurityError"?"blocked":"unknown";
          const changed=!failedWrites.has(key)||failureKinds.get(key)!==kind;
          failedRequests.set(key,{...request,before,known});
          failedWrites.add(key);failureKinds.set(key,kind);if(changed)notify();
          // Quota/write failures must not pretend that an edit was committed.
          // Existing stores retain their drafts and report the unsuccessful save.
          throw error;
        }
      }
      update();
      // Temporary-session updates are usable in this page, never durable commits.
      if(!temporary){
        failedRequests.delete(key);
        failureKinds.delete(key);
        if (failedWrites.delete(key)) notify();
      }
    }
    const storage = {
      get length() { return read(real => real.length, () => memory.size); },
      key(index) { return read(real => real.key(index), () => Array.from(memory.keys())[index] ?? null); },
      getItem(key) {
        key = String(key);
        return read(real => {
          const value = real.getItem(key);
          readKeys.add(key);
          if (value === null) memory.delete(key); else memory.set(key, value);
          return value;
        }, () => memory.get(key) ?? null);
      },
      setItem(key, value) {
        key = String(key); value = String(value);
        write(key, real => real.setItem(key, value), () => memory.set(key, value), {operation:"set",value});
      },
      removeItem(key) {
        key = String(key);
        write(key, real => real.removeItem(key), () => memory.delete(key), {operation:"remove"});
      }
    };
    function retryFailedWrites(accept,commit) {
      const real=target();if(temporary)return;
      for(const [key,request]of Array.from(failedRequests)){
        if(!request.known||!accept(key,request.operation,request.value))continue;
        let current;try{current=real.getItem(key);}catch(_){continue;}
        // Never replay over another tab's newer bytes, or a replaced request.
        const alreadySaved=request.operation==="set"?current===request.value:current===null;
        if(current!==request.before&&!alreadySaved||failedRequests.get(key)!==request)continue;
        try{commit(key,request.operation,request.value);}catch(_){/* Keep the real failed key and pending request. */}
      }
    }
    return { storage, isTemporary: () => temporary, hasWriteFailures: () => failedWrites.size > 0, state, retryFailedWrites };
  }
  return { create };
});
