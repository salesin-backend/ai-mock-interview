import { NextResponse } from "next/server";
export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("resume") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        let parsedText = "";

        if (file.type === "application/pdf") {
            try {
                const pdfParse = require("pdf-parse");
                const data = await pdfParse(buffer);
                parsedText = data.text;
            } catch (pdfError: any) {
                console.warn("pdf-parse failed, falling back to raw text extraction:", pdfError.message);
                // Fallback: strip non-printable chars from binary to get some readable text
                parsedText = buffer.toString("utf-8").replace(/[^\x20-\x7E\n]/g, '');
            }
        } else {
            // Fallback for txt files
            parsedText = buffer.toString("utf-8");
        }

        return NextResponse.json({ text: parsedText });
    } catch (error: any) {
        console.error("Resume parse error:", error.message, error.stack);
        return NextResponse.json(
            { error: "Failed to parse resume", details: error.message || String(error) },
            { status: 500 }
        );
    }
}
