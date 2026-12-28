import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = "https://rwcrgwpvrjvadmahyrfm.supabase.co";
const SUPABASE_KEY = "sb_publishable_HDGySOuAFOffxp8njgXqnw_L6dweHq2";
const CATBOX_API = "https://catbox.moe/user/api.php";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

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
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only PNG, JPG, WEBP, or GIF images are allowed." },
      { status: 400 }
    );
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  const outForm = new FormData();
  outForm.append("reqtype", "fileupload");
  outForm.append("fileToUpload", file, file.name || "avatar.png");

  try {
    const catRes = await fetch(CATBOX_API, {
      method: "POST",
      body: outForm,
    });
    const text = (await catRes.text()).trim();
    if (!catRes.ok || !text.startsWith("https://files.catbox.moe/")) {
      return NextResponse.json(
        { error: "Catbox upload failed. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json({ url: text });
  } catch {
    return NextResponse.json(
      { error: "Could not reach Catbox right now." },
      { status: 502 }
    );
  }
}
