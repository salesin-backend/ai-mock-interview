import { LogCallback } from "./jsRunner";

let pyodideInstance: any = null;

// Loads Pyodide from CDN lazily
async function loadPyodideIfNeeded(onLog: LogCallback) {
    if (pyodideInstance) return pyodideInstance;

    onLog("system", "Downloading and initializing Pyodide environment...");

    // Inject Pyodide script
    if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load Pyodide CDN script"));
            document.body.appendChild(script);
        });
    }

    // Initialize
    pyodideInstance = await window.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/",
    });

    onLog("system", "Pyodide initialized successfully.");
    return pyodideInstance;
}

export const executePython = async (code: string, onLog: LogCallback): Promise<void> => {
    try {
        const pyodide = await loadPyodideIfNeeded(onLog);

        // Override stdout and stderr in Python
        // We bind it to Javascript functions that trigger the callback
        pyodide.setStdout({ batched: (str: string) => onLog("stdout", str) });
        pyodide.setStderr({ batched: (str: string) => onLog("stderr", str) });

        await pyodide.runPythonAsync(code);

        onLog("system", "Execution completed.");
    } catch (err: any) {
        onLog("stderr", err.toString());
    }
};

// Declare window types for TS
declare global {
    interface Window {
        loadPyodide: (args: any) => Promise<any>;
    }
}
