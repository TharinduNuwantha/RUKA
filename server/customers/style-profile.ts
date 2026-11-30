import crypto from "crypto";
import type {
  CustomerStyleProfile,
  CustomerReferencePhoto,
  PhotoAccessLog,
  UserRole,
} from "@/types/database";

export class ConsentRequiredError extends Error {
  code = "CONSENT_REQUIRED";
  constructor(message: string) {
    super(message);
    this.name = "ConsentRequiredError";
  }
}

export class ConsentRevokedError extends Error {
  code = "CONSENT_REVOKED";
  constructor(message: string) {
    super(message);
    this.name = "ConsentRevokedError";
  }
}

export class InvalidPhotoFileError extends Error {
  code = "INVALID_PHOTO_FILE";
  constructor(message: string) {
    super(message);
    this.name = "InvalidPhotoFileError";
  }
}

export class UnauthorizedPhotoAccessError extends Error {
  code = "UNAUTHORIZED_PHOTO_ACCESS";
  constructor(message: string) {
    super(message);
    this.name = "UnauthorizedPhotoAccessError";
  }
}

const ALLOWED_MIME_TYPES = new Map<string, string[]>([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]],
  ["image/webp", [".webp"]],
]);

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function getSigningSecret(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "ruka-dev-private-photo-signing-key";
}

// In-memory stores for fast server/test operation
export const memoryStyleProfiles: CustomerStyleProfile[] = [];
export const memoryReferencePhotos: CustomerReferencePhoto[] = [];
export const memoryPhotoAccessLogs: PhotoAccessLog[] = [];

export function resetMemoryStyleProfilesForTesting(): void {
  memoryStyleProfiles.length = 0;
  memoryReferencePhotos.length = 0;
  memoryPhotoAccessLogs.length = 0;
}

function isStaffOrAdminRole(role: UserRole): boolean {
  return ["owner", "admin", "manager", "receptionist", "barber", "staff"].includes(role);
}

/**
 * Retrieves a customer's style profile with strict separation between
 * customer-visible preferences and internal operational staff notes.
 */
export async function getCustomerStyleProfile(input: {
  customerId: string;
  viewerRole: UserRole;
}): Promise<CustomerStyleProfile | null> {
  const profile = memoryStyleProfiles.find((p) => p.customer_id === input.customerId);
  if (!profile) return null;

  if (!isStaffOrAdminRole(input.viewerRole)) {
    // Strip internal staff notes from customer view
    return {
      ...profile,
      internal_staff_notes: null,
    };
  }

  return { ...profile };
}

/**
 * Creates or updates a customer's style profile.
 * Customers cannot modify internal_staff_notes.
 */
export async function upsertCustomerStyleProfile(input: {
  customerId: string;
  actorRole: UserRole;
  updates: Partial<{
    haircut_name: string | null;
    fade_type: string | null;
    guard_number: string | null;
    top_length: string | null;
    beard_style: string | null;
    preferred_staff_id: string | null;
    products_used: string | null;
    quiet_appointment: boolean;
    customer_notes: string | null;
    internal_staff_notes: string | null;
  }>;
}): Promise<CustomerStyleProfile> {
  const nowIso = new Date().toISOString();
  let profile = memoryStyleProfiles.find((p) => p.customer_id === input.customerId);

  const canEditInternal = isStaffOrAdminRole(input.actorRole);

  if (!profile) {
    profile = {
      id: `sty_${crypto.randomBytes(8).toString("hex")}`,
      customer_id: input.customerId,
      haircut_name: input.updates.haircut_name ?? null,
      fade_type: input.updates.fade_type ?? null,
      guard_number: input.updates.guard_number ?? null,
      top_length: input.updates.top_length ?? null,
      beard_style: input.updates.beard_style ?? null,
      preferred_staff_id: input.updates.preferred_staff_id ?? null,
      products_used: input.updates.products_used ?? null,
      quiet_appointment: input.updates.quiet_appointment ?? false,
      customer_notes: input.updates.customer_notes ?? null,
      internal_staff_notes: canEditInternal ? (input.updates.internal_staff_notes ?? null) : null,
      photo_consent_granted: false,
      photo_consent_updated_at: null,
      updated_at: nowIso,
    };
    memoryStyleProfiles.push(profile);
  } else {
    if (input.updates.haircut_name !== undefined) profile.haircut_name = input.updates.haircut_name;
    if (input.updates.fade_type !== undefined) profile.fade_type = input.updates.fade_type;
    if (input.updates.guard_number !== undefined) profile.guard_number = input.updates.guard_number;
    if (input.updates.top_length !== undefined) profile.top_length = input.updates.top_length;
    if (input.updates.beard_style !== undefined) profile.beard_style = input.updates.beard_style;
    if (input.updates.preferred_staff_id !== undefined)
      profile.preferred_staff_id = input.updates.preferred_staff_id;
    if (input.updates.products_used !== undefined) profile.products_used = input.updates.products_used;
    if (input.updates.quiet_appointment !== undefined)
      profile.quiet_appointment = input.updates.quiet_appointment;
    if (input.updates.customer_notes !== undefined)
      profile.customer_notes = input.updates.customer_notes;
    if (canEditInternal && input.updates.internal_staff_notes !== undefined) {
      profile.internal_staff_notes = input.updates.internal_staff_notes;
    }
    profile.updated_at = nowIso;
  }

  return getCustomerStyleProfile({ customerId: input.customerId, viewerRole: input.actorRole }) as Promise<CustomerStyleProfile>;
}

/**
 * Grants or revokes private reference photo consent.
 * Revoking consent immediately disables all active photos and logs revocation events.
 */
export async function setPhotoConsent(input: {
  customerId: string;
  granted: boolean;
  actorId: string;
  actorRole: UserRole;
}): Promise<CustomerStyleProfile> {
  const nowIso = new Date().toISOString();
  let profile = memoryStyleProfiles.find((p) => p.customer_id === input.customerId);

  if (!profile) {
    profile = await upsertCustomerStyleProfile({
      customerId: input.customerId,
      actorRole: input.actorRole,
      updates: {},
    });
    profile = memoryStyleProfiles.find((p) => p.customer_id === input.customerId)!;
  }

  profile.photo_consent_granted = input.granted;
  profile.photo_consent_updated_at = nowIso;
  profile.updated_at = nowIso;

  if (!input.granted) {
    const activePhotos = memoryReferencePhotos.filter(
      (ph) => ph.customer_id === input.customerId && ph.is_active
    );
    for (const ph of activePhotos) {
      ph.is_active = false;
      ph.revoked_at = nowIso;
      memoryPhotoAccessLogs.push({
        id: `plog_${crypto.randomBytes(6).toString("hex")}`,
        photo_id: ph.id,
        customer_id: input.customerId,
        actor_id: input.actorId,
        actor_role: input.actorRole,
        action: "revoked",
        created_at: nowIso,
      });
    }
  }

  return { ...profile };
}

/**
 * Validates and registers a private customer reference photo in private storage.
 * Enforces explicit consent, MIME whitelist, extension check, and size limit.
 */
export async function uploadReferencePhoto(input: {
  customerId: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  actorId: string;
  actorRole: UserRole;
}): Promise<CustomerReferencePhoto> {
  const profile = memoryStyleProfiles.find((p) => p.customer_id === input.customerId);
  if (!profile || !profile.photo_consent_granted) {
    throw new ConsentRequiredError(
      "Explicit customer consent is required before uploading reference photos."
    );
  }

  // Validate MIME & Extension
  const allowedExts = ALLOWED_MIME_TYPES.get(input.mimeType.toLowerCase());
  if (!allowedExts) {
    throw new InvalidPhotoFileError(
      `Unsupported file type "${input.mimeType}". Only JPEG, PNG, and WebP images are allowed.`
    );
  }

  const lowerName = input.fileName.toLowerCase();
  const matchedExt = allowedExts.find((ext) => lowerName.endsWith(ext));
  if (!matchedExt) {
    throw new InvalidPhotoFileError(
      `File extension does not match MIME type "${input.mimeType}".`
    );
  }

  if (input.fileSizeBytes <= 0 || input.fileSizeBytes > MAX_PHOTO_SIZE_BYTES) {
    throw new InvalidPhotoFileError(
      `Photo size must be between 1 byte and ${MAX_PHOTO_SIZE_BYTES / (1024 * 1024)} MB.`
    );
  }

  const photoId = `pho_${crypto.randomBytes(8).toString("hex")}`;
  const storagePath = `private-style-photos/${input.customerId}/${photoId}${matchedExt}`;
  const nowIso = new Date().toISOString();

  const photo: CustomerReferencePhoto = {
    id: photoId,
    customer_id: input.customerId,
    storage_path: storagePath,
    mime_type: input.mimeType.toLowerCase() as "image/jpeg" | "image/png" | "image/webp",
    file_size_bytes: input.fileSizeBytes,
    is_active: true,
    consent_recorded_at: profile.photo_consent_updated_at || nowIso,
    revoked_at: null,
    created_at: nowIso,
  };

  memoryReferencePhotos.push(photo);

  memoryPhotoAccessLogs.push({
    id: `plog_${crypto.randomBytes(6).toString("hex")}`,
    photo_id: photoId,
    customer_id: input.customerId,
    actor_id: input.actorId,
    actor_role: input.actorRole,
    action: "upload",
    created_at: nowIso,
  });

  return { ...photo };
}

/**
 * Generates a short-lived HMAC-signed URL for authorized viewers only.
 * Unauthenticated callers or revoked-consent photos are strictly rejected.
 */
export async function getSignedPhotoUrl(input: {
  photoId: string;
  actorId: string | null;
  actorRole: UserRole | null;
  actorCustomerId?: string | null;
  expiresInSeconds?: number;
  now?: Date;
}): Promise<{ url: string; expiresAt: number }> {
  if (!input.actorId || !input.actorRole) {
    throw new UnauthorizedPhotoAccessError("Authentication is required to access private photos.");
  }

  const photo = memoryReferencePhotos.find((p) => p.id === input.photoId);
  if (!photo) {
    throw new Error("Reference photo not found.");
  }

  const isStaff = isStaffOrAdminRole(input.actorRole);
  const isOwnerCustomer =
    input.actorRole === "customer" &&
    (input.actorCustomerId === photo.customer_id || input.actorId === photo.customer_id);

  if (!isStaff && !isOwnerCustomer) {
    throw new UnauthorizedPhotoAccessError("You are not authorized to view this customer's photo.");
  }

  const profile = memoryStyleProfiles.find((p) => p.customer_id === photo.customer_id);
  if (!photo.is_active || !profile || !profile.photo_consent_granted) {
    throw new ConsentRevokedError(
      "Photo access denied: customer consent has been revoked or photo is inactive."
    );
  }

  const now = input.now || new Date();
  const ttl = input.expiresInSeconds ?? 120;
  const expiresAt = Math.floor(now.getTime() / 1000) + ttl;
  const payload = `${photo.id}:${expiresAt}`;
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("hex");

  memoryPhotoAccessLogs.push({
    id: `plog_${crypto.randomBytes(6).toString("hex")}`,
    photo_id: photo.id,
    customer_id: photo.customer_id,
    actor_id: input.actorId,
    actor_role: input.actorRole,
    action: "signed_url_issued",
    created_at: now.toISOString(),
  });

  return {
    url: `/api/customers/photos/signed-url?id=${encodeURIComponent(photo.id)}&exp=${expiresAt}&sig=${sig}`,
    expiresAt,
  };
}

/**
 * Verifies a signed photo URL token, enforcing expiry and consent state.
 */
export async function verifySignedPhotoToken(input: {
  photoId: string;
  exp: number;
  sig: string;
  now?: Date;
}): Promise<CustomerReferencePhoto> {
  const nowSec = Math.floor((input.now || new Date()).getTime() / 1000);
  if (nowSec > input.exp) {
    throw new UnauthorizedPhotoAccessError("Signed photo URL has expired.");
  }

  const payload = `${input.photoId}:${input.exp}`;
  const expectedSig = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("hex");
  if (
    input.sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(input.sig), Buffer.from(expectedSig))
  ) {
    throw new UnauthorizedPhotoAccessError("Invalid photo signature.");
  }

  const photo = memoryReferencePhotos.find((p) => p.id === input.photoId);
  const profile = photo
    ? memoryStyleProfiles.find((p) => p.customer_id === photo.customer_id)
    : undefined;

  if (!photo || !photo.is_active || !profile?.photo_consent_granted) {
    throw new ConsentRevokedError("Photo is unavailable or consent was revoked.");
  }

  return { ...photo };
}

/**
 * Deletes a reference photo upon customer or manager request with audit logging.
 */
export async function deleteReferencePhoto(input: {
  photoId: string;
  actorId: string;
  actorRole: UserRole;
  actorCustomerId?: string | null;
}): Promise<void> {
  const photo = memoryReferencePhotos.find((p) => p.id === input.photoId);
  if (!photo) {
    throw new Error("Reference photo not found.");
  }

  const isStaff = isStaffOrAdminRole(input.actorRole);
  const isOwnerCustomer =
    input.actorRole === "customer" &&
    (input.actorCustomerId === photo.customer_id || input.actorId === photo.customer_id);

  if (!isStaff && !isOwnerCustomer) {
    throw new UnauthorizedPhotoAccessError("Not authorized to delete this photo.");
  }

  const nowIso = new Date().toISOString();
  photo.is_active = false;
  photo.revoked_at = nowIso;

  memoryPhotoAccessLogs.push({
    id: `plog_${crypto.randomBytes(6).toString("hex")}`,
    photo_id: photo.id,
    customer_id: photo.customer_id,
    actor_id: input.actorId,
    actor_role: input.actorRole,
    action: "deleted",
    created_at: nowIso,
  });
}

/**
 * Least-privilege barber appointment view: shows only style preferences,
 * quiet-appointment flag, staff notes, and active consented signed photo URLs.
 */
export async function getBarberAppointmentStyleView(input: {
  customerId: string;
  actorId: string;
  actorRole: UserRole;
}): Promise<{
  haircutName: string | null;
  fadeType: string | null;
  guardNumber: string | null;
  topLength: string | null;
  beardStyle: string | null;
  productsUsed: string | null;
  quietAppointment: boolean;
  customerNotes: string | null;
  internalStaffNotes: string | null;
  signedPhotoUrls: Array<{ photoId: string; url: string; expiresAt: number }>;
}> {
  if (!isStaffOrAdminRole(input.actorRole)) {
    throw new UnauthorizedPhotoAccessError("Only salon staff can view barber appointment sheets.");
  }

  const profile = memoryStyleProfiles.find((p) => p.customer_id === input.customerId);
  const activePhotos = profile?.photo_consent_granted
    ? memoryReferencePhotos.filter((ph) => ph.customer_id === input.customerId && ph.is_active)
    : [];

  const signedPhotoUrls = [];
  for (const ph of activePhotos) {
    const signed = await getSignedPhotoUrl({
      photoId: ph.id,
      actorId: input.actorId,
      actorRole: input.actorRole,
    });
    signedPhotoUrls.push({ photoId: ph.id, ...signed });
  }

  return {
    haircutName: profile?.haircut_name ?? null,
    fadeType: profile?.fade_type ?? null,
    guardNumber: profile?.guard_number ?? null,
    topLength: profile?.top_length ?? null,
    beardStyle: profile?.beard_style ?? null,
    productsUsed: profile?.products_used ?? null,
    quietAppointment: profile?.quiet_appointment ?? false,
    customerNotes: profile?.customer_notes ?? null,
    internalStaffNotes: profile?.internal_staff_notes ?? null,
    signedPhotoUrls,
  };
}
