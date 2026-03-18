import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { promises as fsPromises, existsSync, statSync } from "fs";

// GET /api/download/KineticText-1234567890.mp4
// GET /api/download/KineticText-1234567890.gif
// Serves the rendered file with Content-Disposition: attachment so Windows
// browsers always save it with the proper extension.
// Having the filename in the URL path resolves issues with Android WebView "guessFileName"
export async function GET(
    request: NextRequest,
    context: { params: { file?: string } | Promise<{ file?: string }> }
) {
    // Safely handle params whether they are a Promise (Next 15) or an object (Next 14)
    const params = await context.params;
    const fileParam = params?.file;
    const filename = fileParam ? decodeURIComponent(fileParam) : "";

    // Safety: only allow safe alphanumeric filenames ending in .mp4 or .gif
    if (!filename || !/^[\w\s\-+.]*\.(mp4|gif)$/.test(filename)) {
        return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "public", "renders", filename);

    if (!existsSync(filePath)) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const stat = statSync(filePath);
    const fileSize = stat.size;
    const isGif = filename.endsWith(".gif");
    const contentType = isGif ? "image/gif" : "video/mp4"; 

    // Read full buffer instead of streaming to avoid Transfer-Encoding: chunked, 
    // which breaks Android WebView's DownloadManager.
    const buffer = await fsPromises.readFile(filePath);

    return new NextResponse(buffer, {
        status: 200,
        headers: {
            "Content-Type": contentType,
            // Removing quotes around filename is necessary for some Android WebViews
            "Content-Disposition": `attachment; filename=${filename}`,
            "Content-Length": String(fileSize),
            "Cache-Control": "no-store",
        },
    });
}
