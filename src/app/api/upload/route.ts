import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("images") as File[];

    if (files.length < 5 || files.length > 10) {
      return NextResponse.json(
        { error: "5~10장의 이미지를 업로드해주세요" },
        { status: 400 }
      );
    }

    // Create session
    const sessionId = crypto.randomUUID();

    const { error: sessionError } = await supabase
      .from("analysis_sessions")
      .insert({ id: sessionId, status: "pending", image_urls: [] });

    if (sessionError) {
      console.error("Session creation error:", sessionError);
      return NextResponse.json(
        { error: "세션 생성에 실패했습니다" },
        { status: 500 }
      );
    }

    // Upload images to Supabase Storage
    const imageUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${sessionId}/${i}.${ext}`;

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from("fashion-images")
        .upload(filePath, buffer, {
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("fashion-images").getPublicUrl(filePath);

      imageUrls.push(publicUrl);
    }

    // Update session with image URLs
    await supabase
      .from("analysis_sessions")
      .update({ image_urls: imageUrls })
      .eq("id", sessionId);

    return NextResponse.json({ sessionId, imageUrls });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "업로드 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
