export type LogCallback = (type: "stdout" | "stderr" | "system", message: string) => void;

// Simple timeout duration for infinite loops
const EXECUTION_TIMEOUT_MS = 10000;

export const executeJavaScript = (code: string, onLog: LogCallback): Promise<void> => {
  return new Promise((resolve) => {
    // Generate the worker script dynamically to avoid Next.js bundling issues
    const workerScript = `
      self.onmessage = function(e) {
        const { code } = e.data;
        
        // Intercept console functions
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;
        const originalInfo = console.info;

        function stringifyArgs(args) {
          return Array.from(args).map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ).join(' ');
        }

        console.log = function() {
          self.postMessage({ type: 'stdout', message: stringifyArgs(arguments) });
        };
        console.info = function() {
          self.postMessage({ type: 'stdout', message: stringifyArgs(arguments) });
        };
        console.error = function() {
          self.postMessage({ type: 'stderr', message: stringifyArgs(arguments) });
        };
        console.warn = function() {
          self.postMessage({ type: 'stderr', message: stringifyArgs(arguments) });
        };

        try {
          // Execute using new Function or eval. Wait, new Function is safer.
          // Wrap in an async IIFE to allow top level await if needed, though simple eval is fine
          const func = new Function(code);
          func();
          self.postMessage({ type: 'done' });
        } catch (err) {
          self.postMessage({ type: 'stderr', message: err.toString() });
          self.postMessage({ type: 'done' });
        }
      };
    `;

    const blob = new Blob([workerScript], { type: "application/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let isDone = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      if (!isDone) {
        onLog("system", "Execution completed.");
      }
      resolve();
    };

    worker.onmessage = (e) => {
      const { type, message } = e.data;
      if (type === "done") {
        isDone = true;
        cleanup();
      } else {
        onLog(type, message);
      }
    };

    worker.onerror = (err) => {
      onLog("stderr", `Worker Error: ${err.message}`);
      isDone = true;
      cleanup();
    };

    // Timeout to prevent infinite loops from hanging the browser
    setTimeout(() => {
      if (!isDone) {
        onLog("stderr", "Execution Timeout: Script took too long to execute (infinite loop?). Terminating.");
        isDone = true;
        cleanup();
      }
    }, EXECUTION_TIMEOUT_MS);

    // Start execution
    worker.postMessage({ code });
  });
};
