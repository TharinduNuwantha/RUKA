import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/guards";
import {
  verifySignedPhotoToken,
  UnauthorizedPhotoAccessError,
  ConsentRevokedError,
} from "@/server/customers/style-profile";

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Authentication required to access private photos." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const expStr = searchParams.get("exp");
    const sig = searchParams.get("sig");

    if (!id || !expStr || !sig) {
      return NextResponse.json(
        { success: false, error: "Missing signed URL parameters." },
        { status: 400 }
      );
    }

    const photo = await verifySignedPhotoToken({
      photoId: id,
      exp: Number(expStr),
      sig,
    });

    return NextResponse.json({
      success: true,
      photo: {
        id: photo.id,
        storagePath: photo.storage_path,
        mimeType: photo.mime_type,
      },
    });
  } catch (error: unknown) {
    let status = 400;
    if (error instanceof UnauthorizedPhotoAccessError) status = 403;
    if (error instanceof ConsentRevokedError) status = 410;
    const message = error instanceof Error ? error.message : "Photo access denied.";
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
