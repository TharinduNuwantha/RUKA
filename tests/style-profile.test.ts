import { describe, it, expect, beforeEach } from "vitest";
import {
  getCustomerStyleProfile,
  upsertCustomerStyleProfile,
  setPhotoConsent,
  uploadReferencePhoto,
  getSignedPhotoUrl,
  verifySignedPhotoToken,
  deleteReferencePhoto,
  getBarberAppointmentStyleView,
  resetMemoryStyleProfilesForTesting,
  memoryPhotoAccessLogs,
  ConsentRequiredError,
  ConsentRevokedError,
  InvalidPhotoFileError,
  UnauthorizedPhotoAccessError,
} from "@/server/customers/style-profile";

describe("Customer Style Profile and Private Reference Photos (Task 22)", () => {
  const CUSTOMER_ID = "cust_style_001";
  const OTHER_CUSTOMER_ID = "cust_style_002";
  const BARBER_ID = "barber_001";

  beforeEach(() => {
    resetMemoryStyleProfilesForTesting();
  });

  it("1. Saves style preferences and separates customer-visible notes from internal staff notes", async () => {
    await upsertCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      actorRole: "barber",
      updates: {
        haircut_name: "Executive Taper",
        fade_type: "Low Taper",
        guard_number: "#1.5",
        top_length: "2 inches",
        beard_style: "Boxed Beard",
        quiet_appointment: true,
        customer_notes: "Prefer matte clay finish",
        internal_staff_notes: "Crown cowlick on left side — cut dry first",
      },
    });

    // Customer view strips internal_staff_notes
    const customerView = await getCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      viewerRole: "customer",
    });
    expect(customerView?.haircut_name).toBe("Executive Taper");
    expect(customerView?.quiet_appointment).toBe(true);
    expect(customerView?.customer_notes).toBe("Prefer matte clay finish");
    expect(customerView?.internal_staff_notes).toBeNull();

    // Staff view sees internal notes
    const staffView = await getCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      viewerRole: "barber",
    });
    expect(staffView?.internal_staff_notes).toBe("Crown cowlick on left side — cut dry first");

    // Customer attempting to overwrite internal_staff_notes is ignored
    await upsertCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      actorRole: "customer",
      updates: {
        internal_staff_notes: "Injected note",
      },
    });
    const afterCustomerEdit = await getCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      viewerRole: "barber",
    });
    expect(afterCustomerEdit?.internal_staff_notes).toBe("Crown cowlick on left side — cut dry first");
  });

  it("2. Blocks photo upload without explicit consent and validates MIME, extension, and size", async () => {
    await upsertCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      actorRole: "customer",
      updates: { haircut_name: "Mid Fade" },
    });

    // Without consent -> ConsentRequiredError
    await expect(
      uploadReferencePhoto({
        customerId: CUSTOMER_ID,
        fileName: "cut.jpg",
        mimeType: "image/jpeg",
        fileSizeBytes: 120_000,
        actorId: CUSTOMER_ID,
        actorRole: "customer",
      })
    ).rejects.toThrow(ConsentRequiredError);

    // Grant consent
    await setPhotoConsent({
      customerId: CUSTOMER_ID,
      granted: true,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    // Reject SVG / non-whitelisted MIME
    await expect(
      uploadReferencePhoto({
        customerId: CUSTOMER_ID,
        fileName: "xss.svg",
        mimeType: "image/svg+xml",
        fileSizeBytes: 5_000,
        actorId: CUSTOMER_ID,
        actorRole: "customer",
      })
    ).rejects.toThrow(InvalidPhotoFileError);

    // Reject oversized (>5MB)
    await expect(
      uploadReferencePhoto({
        customerId: CUSTOMER_ID,
        fileName: "huge.png",
        mimeType: "image/png",
        fileSizeBytes: 6 * 1024 * 1024,
        actorId: CUSTOMER_ID,
        actorRole: "customer",
      })
    ).rejects.toThrow(InvalidPhotoFileError);

    // Valid JPEG succeeds into private path
    const photo = await uploadReferencePhoto({
      customerId: CUSTOMER_ID,
      fileName: "side_profile.jpg",
      mimeType: "image/jpeg",
      fileSizeBytes: 250_000,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });
    expect(photo.storage_path).toMatch(/^private-style-photos\/cust_style_001\//);
    expect(photo.is_active).toBe(true);
  });

  it("3. Enforces authentication, least-privilege access, and short-lived signed URL expiry", async () => {
    await setPhotoConsent({
      customerId: CUSTOMER_ID,
      granted: true,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    const photo = await uploadReferencePhoto({
      customerId: CUSTOMER_ID,
      fileName: "ref.webp",
      mimeType: "image/webp",
      fileSizeBytes: 150_000,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    // Unauthenticated caller rejected
    await expect(
      getSignedPhotoUrl({
        photoId: photo.id,
        actorId: null,
        actorRole: null,
      })
    ).rejects.toThrow(UnauthorizedPhotoAccessError);

    // Another customer rejected
    await expect(
      getSignedPhotoUrl({
        photoId: photo.id,
        actorId: OTHER_CUSTOMER_ID,
        actorRole: "customer",
        actorCustomerId: OTHER_CUSTOMER_ID,
      })
    ).rejects.toThrow(UnauthorizedPhotoAccessError);

    // Authorized barber receives short-lived signed URL
    const issuedTime = new Date("2026-12-01T06:00:00.000Z");
    const signed = await getSignedPhotoUrl({
      photoId: photo.id,
      actorId: BARBER_ID,
      actorRole: "barber",
      expiresInSeconds: 60,
      now: issuedTime,
    });

    const urlObj = new URL(`https://ruka.lk${signed.url}`);
    const exp = Number(urlObj.searchParams.get("exp"));
    const sig = urlObj.searchParams.get("sig")!;

    // Valid within TTL
    const verified = await verifySignedPhotoToken({
      photoId: photo.id,
      exp,
      sig,
      now: new Date(issuedTime.getTime() + 30_000),
    });
    expect(verified.id).toBe(photo.id);

    // Expired after TTL
    await expect(
      verifySignedPhotoToken({
        photoId: photo.id,
        exp,
        sig,
        now: new Date(issuedTime.getTime() + 90_000),
      })
    ).rejects.toThrow(UnauthorizedPhotoAccessError);
  });

  it("4. Revoking consent immediately disables active photos and blocks future access", async () => {
    await setPhotoConsent({
      customerId: CUSTOMER_ID,
      granted: true,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    const photo = await uploadReferencePhoto({
      customerId: CUSTOMER_ID,
      fileName: "front.png",
      mimeType: "image/png",
      fileSizeBytes: 100_000,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    // Revoke consent
    await setPhotoConsent({
      customerId: CUSTOMER_ID,
      granted: false,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    // Future signed URL requests blocked with ConsentRevokedError
    await expect(
      getSignedPhotoUrl({
        photoId: photo.id,
        actorId: BARBER_ID,
        actorRole: "barber",
      })
    ).rejects.toThrow(ConsentRevokedError);

    // Audit log captured upload + revoked
    const actions = memoryPhotoAccessLogs.map((l) => l.action);
    expect(actions).toContain("upload");
    expect(actions).toContain("revoked");
  });

  it("5. Supports photo deletion and least-privilege barber appointment style view", async () => {
    await upsertCustomerStyleProfile({
      customerId: CUSTOMER_ID,
      actorRole: "barber",
      updates: {
        haircut_name: "Skin Fade",
        quiet_appointment: false,
      },
    });
    await setPhotoConsent({
      customerId: CUSTOMER_ID,
      granted: true,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    const photo = await uploadReferencePhoto({
      customerId: CUSTOMER_ID,
      fileName: "back.jpg",
      mimeType: "image/jpeg",
      fileSizeBytes: 80_000,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
    });

    const barberView = await getBarberAppointmentStyleView({
      customerId: CUSTOMER_ID,
      actorId: BARBER_ID,
      actorRole: "barber",
    });
    expect(barberView.haircutName).toBe("Skin Fade");
    expect(barberView.signedPhotoUrls.length).toBe(1);

    await deleteReferencePhoto({
      photoId: photo.id,
      actorId: CUSTOMER_ID,
      actorRole: "customer",
      actorCustomerId: CUSTOMER_ID,
    });

    const barberViewAfterDelete = await getBarberAppointmentStyleView({
      customerId: CUSTOMER_ID,
      actorId: BARBER_ID,
      actorRole: "barber",
    });
    expect(barberViewAfterDelete.signedPhotoUrls.length).toBe(0);
  });
});
