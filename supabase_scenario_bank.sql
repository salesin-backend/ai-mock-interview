-- ═══════════════════════════════════════════════════════════════════
-- SCENARIO BANK: Real-world multi-file engineering challenges
-- Replaces the hardcoded "Two Sum" problem with project-based scenarios
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.scenario_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Metadata
    title TEXT NOT NULL,                          -- "Refactor Legacy React Component"
    description TEXT NOT NULL,                    -- Full problem statement (shown to candidate)
    category TEXT NOT NULL,                       -- 'refactoring', 'debugging', 'feature', 'testing'
    difficulty TEXT NOT NULL DEFAULT 'medium',    -- 'easy', 'medium', 'hard', 'expert'
    tags TEXT[] DEFAULT '{}',                     -- ['react', 'tailwind', 'error-boundaries']
    time_limit_minutes INTEGER DEFAULT 45,

    -- Multi-File Project Tree
    file_tree JSONB NOT NULL,                     -- { "src/App.tsx": "code...", "utils/api.ts": "..." }
    entry_file TEXT NOT NULL DEFAULT 'src/App.tsx', -- Which file opens by default in the editor
    readonly_files TEXT[] DEFAULT '{"README.md"}',  -- Files the candidate cannot edit

    -- Grading Context (sent to n8n/DeepSeek for evaluation)
    known_bugs TEXT[],                            -- ["XSS vulnerability in line 23 of App.tsx"]
    expected_improvements TEXT[],                  -- ["Add error boundary", "Extract custom hook"]
    grading_rubric JSONB,                         -- Detailed rubric for the evaluator

    -- Admin
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- RLS
ALTER TABLE public.scenario_bank ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Scenarios are publicly readable" ON public.scenario_bank
    FOR SELECT USING (is_active = true);

-- ═══════════════════════════════════════════════════════════════════
-- Link interview_sessions to a scenario
-- ═══════════════════════════════════════════════════════════════════
ALTER TABLE public.interview_sessions
    ADD COLUMN IF NOT EXISTS scenario_id UUID REFERENCES public.scenario_bank(id);

-- ═══════════════════════════════════════════════════════════════════
-- SEED: Demo scenario for development/testing
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.scenario_bank (title, description, category, difficulty, tags, time_limit_minutes, file_tree, entry_file, readonly_files, known_bugs, expected_improvements)
VALUES (
    'Refactor Legacy React Login Component',
    E'You are given a legacy React login component that has several issues:\n\n1. **No error handling** — API failures crash the app\n2. **Inline styles** — Should use Tailwind CSS utility classes\n3. **No loading state** — User gets no feedback during login\n4. **Missing validation** — Form submits with empty fields\n5. **No TypeScript types** — Everything is `any`\n\nYour task:\n- Refactor the component to fix all issues above\n- Add proper TypeScript interfaces\n- Add an Error Boundary wrapper\n- Write a basic test in the test file\n\nYou may use the AI Copilot to assist you — but remember, HOW you use AI matters as much as your code.',
    'refactoring',
    'medium',
    ARRAY['react', 'typescript', 'tailwind', 'error-boundaries', 'testing'],
    45,
    '{
        "README.md": "# Login Component Refactoring Challenge\n\nRefactor the legacy login component. See the interview panel for full instructions.",
        "src/App.tsx": "import React from \"react\";\nimport Login from \"./components/Login\";\n\nexport default function App() {\n  return (\n    <div>\n      <Login />\n    </div>\n  );\n}",
        "src/components/Login.tsx": "import React, { useState } from \"react\";\n\nexport default function Login() {\n  const [email, setEmail] = useState(\"\");\n  const [password, setPassword] = useState(\"\");\n\n  const handleSubmit = async () => {\n    const res = await fetch(\"/api/login\", {\n      method: \"POST\",\n      body: JSON.stringify({ email, password }),\n    });\n    const data = await res.json();\n    window.location.href = \"/dashboard\";\n  };\n\n  return (\n    <div style={{ padding: 40, maxWidth: 400, margin: \"auto\" }}>\n      <h1 style={{ fontSize: 24, fontWeight: \"bold\" }}>Login</h1>\n      <input\n        style={{ display: \"block\", width: \"100%\", padding: 8, marginTop: 16, border: \"1px solid gray\" }}\n        placeholder=\"Email\"\n        value={email}\n        onChange={(e) => setEmail(e.target.value)}\n      />\n      <input\n        style={{ display: \"block\", width: \"100%\", padding: 8, marginTop: 8, border: \"1px solid gray\" }}\n        type=\"password\"\n        placeholder=\"Password\"\n        value={password}\n        onChange={(e) => setPassword(e.target.value)}\n      />\n      <button\n        style={{ marginTop: 16, padding: \"8px 24px\", background: \"blue\", color: \"white\", border: \"none\" }}\n        onClick={handleSubmit}\n      >\n        Sign In\n      </button>\n    </div>\n  );\n}",
        "src/utils/api.ts": "// API utility — feel free to use this for your refactored fetch calls\n\nexport async function apiPost(url: string, body: any) {\n  const res = await fetch(url, {\n    method: \"POST\",\n    headers: { \"Content-Type\": \"application/json\" },\n    body: JSON.stringify(body),\n  });\n  if (!res.ok) {\n    throw new Error(`API Error: ${res.status}`);\n  }\n  return res.json();\n}",
        "tests/Login.test.ts": "// Write your tests here\n// You can use any testing pattern you prefer\n\ndescribe(\"Login Component\", () => {\n  it(\"should render without crashing\", () => {\n    // TODO: implement\n  });\n});"
    }'::jsonb,
    'src/components/Login.tsx',
    ARRAY['README.md'],
    ARRAY['No error handling in handleSubmit — res.json() can throw', 'No Content-Type header in fetch', 'Redirect happens even on failed login', 'No form validation'],
    ARRAY['Add try/catch or Error Boundary', 'Add loading state with spinner', 'Replace inline styles with Tailwind', 'Add TypeScript interfaces', 'Add form validation', 'Write at least one test']
);
