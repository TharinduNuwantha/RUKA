import type { NotificationType } from "@/types/database";

export interface NotificationTemplateData {
  customerName: string;
  reference?: string;
  barberName?: string;
  dateTime?: string;
  serviceNames?: string[];
  totalPriceLkr?: number;
  reason?: string;
  planName?: string;
  validUntil?: string;
  paymentMethod?: string;
  promoTitle?: string;
  promoBody?: string;
  [key: string]: unknown;
}

export interface RenderedTemplate {
  subject: string;
  content: string;
}

/**
 * Localized notification template renderer for English (`en`) and Sinhala (`si`).
 * Formats appointment confirmation, cancellation, reminder, and payment receipts.
 */
export function renderNotificationTemplate(
  type: NotificationType,
  data: NotificationTemplateData,
  locale: "en" | "si" = "en"
): RenderedTemplate {
  const isSi = locale === "si";
  const name = data.customerName || (isSi ? "හිතවත් පාරිභෝගිකයා" : "Valued Customer");
  const ref = data.reference || "N/A";
  const services = data.serviceNames?.join(", ") || (isSi ? "කොණ්ඩ මෝස්තර සේවා" : "Grooming Services");
  const barber = data.barberName || (isSi ? "රුකා ප්‍රවීණ බාබර්" : "RUKA Master Barber");
  const time = data.dateTime || "";

  switch (type) {
    case "booking_confirmed":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — වෙන්කිරීම තහවුරුයි [${ref}]`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `ඔබගේ කොණ්ඩ මෝස්තර හමුවීම සාර්ථකව තහවුරු කරන ලදී.\n` +
            `• අංකය (Ref): ${ref}\n` +
            `• බාබර් ශිල්පී: ${barber}\n` +
            `• සේවාවන්: ${services}\n` +
            `• වේලාව: ${time} (Asia/Colombo)\n\n` +
            `කරුණාවෙන් සලකන්න: සැලෝන් එකට පැමිණීමේදී විනාඩි 15ක සහන කාලයක් පවතී. හමුවීමට අවම වශයෙන් විනාඩි 5කට පෙර පැමිණෙන්න.\n\n` +
            `ස්තූතියි,\nරුකා බාබර් කොළඹ`,
        };
      }
      return {
        subject: `RUKA BARBER — Appointment Confirmed [${ref}]`,
        content:
          `Dear ${name},\n\n` +
          `Your grooming appointment at RUKA BARBER is confirmed.\n` +
          `• Reference: ${ref}\n` +
          `• Master Barber: ${barber}\n` +
          `• Services: ${services}\n` +
          `• Scheduled Time: ${time} (Asia/Colombo)\n\n` +
          `Please arrive 5 minutes early. A courtesy 15-minute grace period applies.\n\n` +
          `Warm regards,\nRUKA BARBER Colombo`,
      };

    case "booking_rescheduled":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — හමුවීම වෙනස් කෙරිණි [${ref}]`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `ඔබගේ හමුවීම (අංකය: ${ref}) නව වේලාවකට සාර්ථකව මාරු කරන ලදී.\n` +
            `• බාබර් ශිල්පී: ${barber}\n` +
            `• නව වේලාව: ${time} (Asia/Colombo)\n\n` +
            `ස්තූතියි,\nරුකා බාබර් කොළඹ`,
        };
      }
      return {
        subject: `RUKA BARBER — Appointment Rescheduled [${ref}]`,
        content:
          `Dear ${name},\n\n` +
          `Your appointment (Ref: ${ref}) has been rescheduled.\n` +
          `• Master Barber: ${barber}\n` +
          `• New Scheduled Time: ${time} (Asia/Colombo)\n\n` +
          `Warm regards,\nRUKA BARBER Colombo`,
      };

    case "booking_cancelled":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — වෙන්කිරීම අවලංගු කෙරිණි [${ref}]`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `ඔබගේ හමුවීම (අංකය: ${ref}) අවලංගු කර ඇත.\n` +
            (data.reason ? `• හේතුව: ${data.reason}\n\n` : `\n`) +
            `නැවත වේලාවක් වෙන්කරවා ගැනීමට අපගේ වෙබ් අඩවියට පිවිසෙන්න හෝ සැලෝන් පිළිගැනීමේ කවුන්ටරය අමතන්න (+94 77 123 4567).\n\n` +
            `ස්තූතියි,\nරුකා බාබර් කොළඹ`,
        };
      }
      return {
        subject: `RUKA BARBER — Appointment Cancelled [${ref}]`,
        content:
          `Dear ${name},\n\n` +
          `Your appointment (Ref: ${ref}) has been cancelled.\n` +
          (data.reason ? `• Reason: ${data.reason}\n\n` : `\n`) +
          `To reschedule, visit our website or contact our reception hotline (+94 77 123 4567).\n\n` +
          `Warm regards,\nRUKA BARBER Colombo`,
      };

    case "booking_reminder":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — අද දින හමුවීම පිළිබඳ මතක් කිරීම [${ref}]`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `ඔබගේ කොණ්ඩ මෝස්තර හමුවීම නියමිත වේලාවට පැවැත්වෙන බව මතක් කරමු.\n` +
            `• වේලාව: ${time}\n` +
            `• බාබර් ශිල්පී: ${barber}\n` +
            `• අංකය: ${ref}\n\n` +
            `ඔබව සාදරයෙන් පිළිගැනීමට බලාපොරොත්තු වෙමු.\nරුකා බාබර් කොළඹ`,
        };
      }
      return {
        subject: `RUKA BARBER — Upcoming Appointment Reminder [${ref}]`,
        content:
          `Dear ${name},\n\n` +
          `Friendly reminder of your grooming appointment today at RUKA BARBER.\n` +
          `• Scheduled Time: ${time}\n` +
          `• Master Barber: ${barber}\n` +
          `• Reference: ${ref}\n\n` +
          `We look forward to welcoming you.\nRUKA BARBER Colombo`,
      };

    case "membership_activated":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — සාමාජිකත්වය සක්‍රියයි [${data.planName || "Member"}]`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `රුකා ක්ලබ් සාමාජිකත්වයට සාදරයෙන් පිළිගනිමු!\n` +
            `• සාමාජික පැකේජය: ${data.planName || "RUKA Signature"}\n` +
            `• වලංගු කාලය: ${data.validUntil || "දින 30"}\n` +
            `ඔබගේ ඩිජිටල් සාමාජික කාඩ්පත අපගේ වෙබ් අඩවියෙන් දැන් ලබාගත හැක.\n\n` +
            `ස්තූතියි,\nරුකා බාබර් කොළඹ`,
        };
      }
      return {
        subject: `RUKA BARBER — Membership Activated [${data.planName || "Member"}]`,
        content:
          `Dear ${name},\n\n` +
          `Welcome to the RUKA Gentlemen's Club!\n` +
          `• Membership Plan: ${data.planName || "RUKA Signature"}\n` +
          `• Valid Until: ${data.validUntil || "30 days"}\n` +
          `Your digital membership card is now accessible via your member dashboard.\n\n` +
          `Warm regards,\nRUKA BARBER Colombo`,
      };

    case "payment_received":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — ගෙවීම් රිසිට්පත [${ref}]`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `ඔබගේ ගෙවීම සාර්ථකව ලැබුණු බව තහවුරු කරමු.\n` +
            `• මුදල: LKR ${data.totalPriceLkr || 0}\n` +
            `• ගෙවීම් ක්‍රමය: ${data.paymentMethod || "Verified"}\n` +
            `• අංකය: ${ref}\n\n` +
            `ස්තූතියි,\nරුකා බාබර් කොළඹ`,
        };
      }
      return {
        subject: `RUKA BARBER — Payment Receipt [${ref}]`,
        content:
          `Dear ${name},\n\n` +
          `We have received your payment.\n` +
          `• Total Amount: LKR ${data.totalPriceLkr || 0}\n` +
          `• Payment Method: ${data.paymentMethod || "Verified"}\n` +
          `• Reference: ${ref}\n\n` +
          `Warm regards,\nRUKA BARBER Colombo`,
      };

    case "marketing_promo":
      if (isSi) {
        return {
          subject: `රුකා බාබර් — ${data.promoTitle || "විශේෂ දීමනාව"}`,
          content:
            `ආයුබෝවන් ${name},\n\n` +
            `${data.promoBody || "අපගේ නවතම සත්කාර සහ වට්ටම් දැන් ක්‍රියාත්මකයි."}\n\n` +
            `---\n` +
            `ඔබ රුකා ප්‍රවර්ධන නිවේදන සඳහා කැමැත්ත (Opt-In) ලබාදී ඇති බැවින් මෙම පණිවිඩය ලැබුණි. අක්‍රිය කිරීමට පිළිගැනීමේ කවුන්ටරය අමතන්න.`,
        };
      }
      return {
        subject: `RUKA BARBER — ${data.promoTitle || "Special Grooming Announcement"}`,
        content:
          `Dear ${name},\n\n` +
          `${data.promoBody || "Exclusive grooming privileges are now available at RUKA BARBER."}\n\n` +
          `---\n` +
          `You received this update because you opted into RUKA promotions. To unsubscribe, notify our salon reception.`,
      };

    default:
      return {
        subject: `RUKA BARBER Notification`,
        content: `Dear ${name},\n\nYou have an operational update regarding reference ${ref}.\n\nRUKA BARBER Colombo`,
      };
  }
}
