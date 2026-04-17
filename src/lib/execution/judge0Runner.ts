import { LogCallback } from "./jsRunner";

const JUDGE0_BASE_URL = "https://judge0-ce.p.rapidapi.com";
const RAPIDAPI_KEY = process.env.NEXT_PUBLIC_JUDGE0_RAPIDAPI_KEY || "";

const LANGUAGE_MAP: Record<string, number> = {
    c: 50,
    cpp: 54,
    java: 62,
    rust: 73,
    go: 60
};

export const executeJudge0 = async (code: string, language: string, onLog: LogCallback): Promise<void> => {
    try {
        const languageId = LANGUAGE_MAP[language];
        if (!languageId) {
            onLog("stderr", `Unsupported language for Judge0: ${language}`);
            return;
        }

        if (!RAPIDAPI_KEY) {
            onLog("system", "Warning: NEXT_PUBLIC_JUDGE0_RAPIDAPI_KEY is not set. Execution may fail if hitting the public CE without keys.");
        }

        // Must encode source_code in base64 to avoid JSON payload mangling as requested
        const encodedCode = btoa(unescape(encodeURIComponent(code)));

        onLog("system", "Submitting code to Judge0 via RapidAPI...");

        // 1. Submit Code
        const submitResponse = await fetch(`${JUDGE0_BASE_URL}/submissions?base64_encoded=true&wait=true`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
                "x-rapidapi-key": RAPIDAPI_KEY
            },
            body: JSON.stringify({
                language_id: languageId,
                source_code: encodedCode
            })
        });

        if (!submitResponse.ok) {
            throw new Error(`Judge0 API error: ${submitResponse.statusText}`);
        }

        const data = await submitResponse.json();

        // 2. Process Output
        // Decode base64 outputs back to utf-8 strings
        const decodeBase64 = (str: string | null) => {
            if (!str) return null;
            try {
                return decodeURIComponent(escape(atob(str)));
            } catch (e) {
                return atob(str);
            }
        };

        const stdout = decodeBase64(data.stdout);
        const stderr = decodeBase64(data.stderr);
        const compileOut = decodeBase64(data.compile_output);
        const statusDescription = data.status?.description;

        if (compileOut) {
            onLog("stderr", `[Compiler Output]\n${compileOut}`);
        }

        if (stdout) {
            onLog("stdout", stdout);
        }

        if (stderr) {
            onLog("stderr", stderr);
        }

        if (statusDescription && statusDescription !== "Accepted") {
            onLog("system", `Execution finished with status: ${statusDescription}`);
        }

    } catch (err: any) {
        onLog("stderr", `Execution Error: ${err.message}`);
    }
};
