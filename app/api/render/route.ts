import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      templateId,
      width = 1080,
      height = 1920,
      durationInFrames = 150,
      format = "mp4", // "mp4" | "gif"
      ...restProps
    } = body;

    if (!templateId || !restProps.text) {
      return NextResponse.json(
        { error: "Missing required fields: templateId, text" },
        { status: 400 }
      );
    }

    const outputDir = path.join(process.cwd(), "public", "renders");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const isGif = format === "gif";
    const ext = isGif ? "gif" : "mp4";
    const filename = `${templateId}-${Date.now()}.${ext}`;
    const outputLocation = path.join(outputDir, filename);

    const { bundle } = await import("@remotion/bundler");
    const { renderMedia, selectComposition } = await import("@remotion/renderer");

    const bundleLocation = await bundle({
      entryPoint: path.join(process.cwd(), "remotion", "index.ts"),
      webpackOverride: (config) => config,
    });

    // Pass ALL custom props (text, bgColor, textColor + every template-specific prop)
    const inputProps = { ...restProps };

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: templateId,
      inputProps,
    });

    const finalComposition = {
      ...composition,
      width,
      height,
      durationInFrames,
    };

    if (isGif) {
      // GIF export — Remotion renders each frame as PNG then assembles the GIF
      await renderMedia({
        composition: finalComposition,
        serveUrl: bundleLocation,
        codec: "gif",
        outputLocation,
        inputProps,
        imageFormat: "png", // highest quality per-frame images
      });
    } else {
      // MP4 export — CRF 18 gives noticeably higher quality than the default ~23
      await renderMedia({
        composition: finalComposition,
        serveUrl: bundleLocation,
        codec: "h264",
        outputLocation,
        inputProps,
        crf: 18,
        pixelFormat: "yuv420p", // widest compatibility
      });
    }

    const videoUrl = `/renders/${filename}`;
    return NextResponse.json({ success: true, videoUrl, filename, format: ext });
  } catch (error) {
    console.error("Render error:", error);
    const message = error instanceof Error ? error.message : "Unknown render error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
