/**
 * Official RUKA BARBER Concierge WhatsApp Hotline.
 * Timezone: Asia/Colombo | Location: Colombo, Sri Lanka
 */
export const SALON_WHATSAPP_PHONE = "+94771234567";
export const SALON_WHATSAPP_NORMALIZED = "94771234567";

export interface WhatsAppLinkParams {
  reference?: string;
  customerName?: string;
  serviceNames?: string[];
  dateTime?: string;
  inquiryType?: "booking_inquiry" | "reschedule" | "cancellation" | "general";
  locale?: "en" | "si";
}

export interface WhatsAppLinkResult {
  url: string;
  prefilledText: string;
  disclaimerEn: string;
  disclaimerSi: string;
}

export const WHATSAPP_DISCLAIMER_EN =
  "WhatsApp messages are customer-initiated inquiries and do not constitute an automated confirmed booking. All reservations require verified confirmation from the RUKA reception team.";

export const WHATSAPP_DISCLAIMER_SI =
  "WhatsApp පණිවිඩ පාරිභෝගිකයා විසින් ආරම්භ කරන ලද විමසීම් වන අතර, ඒවා ස්වයංක්‍රීයව තහවුරු කළ වෙන්කිරීමක් නොවේ. සියලුම හමුවීම් රුකා පිළිගැනීමේ කවුන්ටරය මඟින් තහවුරු කළ යුතුය.";

/**
 * Builds safe, URL-encoded WhatsApp click-to-chat links using the salon's confirmed number.
 * Omits any sensitive payment information, credentials, or private customer photos.
 */
export function buildWhatsAppClickToChatLink(params: WhatsAppLinkParams = {}): WhatsAppLinkResult {
  const {
    reference,
    customerName,
    serviceNames = [],
    dateTime,
    inquiryType = "booking_inquiry",
    locale = "en",
  } = params;

  let text = "";
  const isSi = locale === "si";

  if (inquiryType === "booking_inquiry") {
    if (reference) {
      text = isSi
        ? `ආයුබෝවන් රුකා බාබර්. මගේ වෙන්කිරීමේ අංකය ${reference} සම්බන්ධයෙන් විමසීමක් කිරීමට අවශ්‍යයි.`
        : `Hello RUKA BARBER. I would like to inquire about my appointment (Ref: ${reference}).`;
    } else {
      const servicesStr = serviceNames.length > 0 ? serviceNames.join(", ") : isSi ? "කොණ්ඩ මෝස්තර" : "grooming services";
      text = isSi
        ? `ආයුබෝවන් රුකා බාබර්. ${servicesStr} සේවාවන් සඳහා වේලාවක් වෙන්කරවා ගැනීමට අවශ්‍යයි.`
        : `Hello RUKA BARBER. I would like to inquire about booking an appointment for ${servicesStr}.`;
    }
  } else if (inquiryType === "reschedule") {
    text = isSi
      ? `ආයුබෝවන් රුකා බාබර්. මගේ වෙන්කිරීමේ අංකය ${reference || ""} වෙනත් දිනයකට මාරු කිරීමට අවශ්‍යයි.`
      : `Hello RUKA BARBER. I would like to request rescheduling my appointment (Ref: ${reference || ""}).`;
  } else if (inquiryType === "cancellation") {
    text = isSi
      ? `ආයුබෝවන් රුකා බාබර්. මගේ වෙන්කිරීමේ අංකය ${reference || ""} අවලංගු කිරීමට අවශ්‍යයි.`
      : `Hello RUKA BARBER. I would like to request cancelling my appointment (Ref: ${reference || ""}).`;
  } else {
    text = isSi
      ? `ආයුබෝවන් රුකා බාබර්. සැලෝන් සේවාවන් සහ සාමාජිකත්ව පිළිබඳ තොරතුරු දැනගැනීමට අවශ්‍යයි.`
      : `Hello RUKA BARBER. I have a general inquiry about your salon services and membership plans.`;
  }

  if (customerName?.trim()) {
    text += isSi ? ` (නම: ${customerName.trim()})` : ` (Name: ${customerName.trim()})`;
  }
  if (dateTime?.trim()) {
    text += isSi ? ` (වේලාව: ${dateTime.trim()})` : ` (Time: ${dateTime.trim()})`;
  }

  const encoded = encodeURIComponent(text);
  const url = `https://wa.me/${SALON_WHATSAPP_NORMALIZED}?text=${encoded}`;

  return {
    url,
    prefilledText: text,
    disclaimerEn: WHATSAPP_DISCLAIMER_EN,
    disclaimerSi: WHATSAPP_DISCLAIMER_SI,
  };
}
