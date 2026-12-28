import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SUPABASE_URL = "https://rwcrgwpvrjvadmahyrfm.supabase.co";
const SUPABASE_KEY = "sb_publishable_HDGySOuAFOffxp8njgXqnw_L6dweHq2";
const CATBOX_API = "https://catbox.moe/user/api.php";
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  // Verify the caller is an authenticated Supabase user
  const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: authHeader,
    },
  });
  if (!userRes.ok) {
    return NextResponse.json({ error: "Invalid or expired session." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload payload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
  }
  const ext = ALLOWED_EXT[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Only PNG, JPG, WEBP, or GIF images are allowed." },
      { status: 400 }
    );
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 4 MB." },
      { status: 400 }
    );
  }

  try {
    const bytes = await file.arrayBuffer();
    const outForm = new FormData();
    outForm.append("reqtype", "fileupload");
    outForm.append(
      "fileToUpload",
      new Blob([bytes], { type: file.type }),
      `avatar.${ext}`
    );

    const catRes = await fetch(CATBOX_API, {
      method: "POST",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ZyronWorkspace/1.0; +https://zyroncommunity.vercel.app)",
        Accept: "text/plain,*/*",
      },
      body: outForm,
    });
    const text = (await catRes.text()).trim();
    if (!catRes.ok || !text.startsWith("https://files.catbox.moe/")) {
      const detail = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140);
      return NextResponse.json(
        {
          error: detail
            ? `Catbox rejected upload (HTTP ${catRes.status}): ${detail}`
            : `Catbox upload failed (HTTP ${catRes.status}). Please try again.`,
        },
        { status: 502 }
      );
    }
    return NextResponse.json({ url: text });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not reach Catbox: ${err.message}`
            : "Could not reach Catbox right now.",
      },
      { status: 502 }
    );
  }
}
