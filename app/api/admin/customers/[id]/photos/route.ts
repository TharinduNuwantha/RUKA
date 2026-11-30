import { NextResponse } from "next/server";
import { requireAuthUser } from "@/server/auth/guards";
import {
  setPhotoConsent,
  uploadReferencePhoto,
  deleteReferencePhoto,
  ConsentRequiredError,
  InvalidPhotoFileError,
} from "@/server/customers/style-profile";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthUser("staff");
    const { id } = await context.params;
    const body = (await request.json()) as {
      action: "consent" | "upload";
      granted?: boolean;
      fileName?: string;
      mimeType?: string;
      fileSizeBytes?: number;
    };

    if (body.action === "consent") {
      const profile = await setPhotoConsent({
        customerId: id,
        granted: Boolean(body.granted),
        actorId: user.id,
        actorRole: user.role,
      });
      return NextResponse.json({ success: true, profile });
    }

    if (!body.fileName || !body.mimeType || !body.fileSizeBytes) {
      return NextResponse.json(
        { success: false, error: "fileName, mimeType, and fileSizeBytes are required." },
        { status: 400 }
      );
    }

    const photo = await uploadReferencePhoto({
      customerId: id,
      fileName: body.fileName,
      mimeType: body.mimeType,
      fileSizeBytes: body.fileSizeBytes,
      actorId: user.id,
      actorRole: user.role,
    });

    return NextResponse.json({ success: true, photo });
  } catch (error: unknown) {
    let status = 400;
    if (error instanceof ConsentRequiredError) status = 403;
    if (error instanceof InvalidPhotoFileError) status = 422;

    const message = error instanceof Error ? error.message : "Photo operation failed.";
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireAuthUser("staff");
    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get("photoId");

    if (!photoId) {
      return NextResponse.json(
        { success: false, error: "photoId query parameter is required." },
        { status: 400 }
      );
    }

    await deleteReferencePhoto({
      photoId,
      actorId: user.id,
      actorRole: user.role,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete photo.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
