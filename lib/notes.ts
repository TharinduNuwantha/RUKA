export interface ParsedBookingNotes {
  customerNotes: string | null;
  internalNotes: string | null;
}

/**
 * Parses notes stored in booking into separated customer-visible and internal staff notes.
 * Client-safe helper with no server or database dependencies.
 */
export function parseBookingNotes(notes: string | null): ParsedBookingNotes {
  if (!notes) {
    return { customerNotes: null, internalNotes: null };
  }

  // Check if notes are encoded as JSON
  if (notes.trim().startsWith("{") && notes.trim().endsWith("}")) {
    try {
      const parsed = JSON.parse(notes);
      return {
        customerNotes: parsed.customer || parsed.customerNotes || null,
        internalNotes: parsed.internal || parsed.internalNotes || null,
      };
    } catch {
      // Fallback to plain string if JSON parse fails
    }
  }

  // Check for [INTERNAL] separator tag
  const internalTag = "[INTERNAL]";
  if (notes.includes(internalTag)) {
    const parts = notes.split(internalTag);
    return {
      customerNotes: parts[0]?.trim() || null,
      internalNotes: parts[1]?.trim() || null,
    };
  }

  return {
    customerNotes: notes.trim(),
    internalNotes: null,
  };
}

/**
 * Encodes separated customer and internal notes into a persisted string.
 */
export function encodeBookingNotes(
  customerNotes?: string | null,
  internalNotes?: string | null
): string | null {
  const c = customerNotes?.trim() || null;
  const i = internalNotes?.trim() || null;

  if (!c && !i) return null;
  if (!i) return c;
  if (!c) return `[INTERNAL] ${i}`;

  return JSON.stringify({
    customer: c,
    internal: i,
  });
}
