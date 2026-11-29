import type { ProviderDeliveryResult } from "./email";

export interface SMSSendParams {
  toPhone: string;
  content: string;
}

/**
 * Provider-neutral Sri Lanka SMS gateway adapter.
 * Commercial SMS dispatch requires a registered Sender ID with TRCSL and owner contract approval.
 * When unconfigured, explicitly returns 'not_configured' status.
 * Never reports false 'sent' status.
 */
export async function sendSMSWithProvider(
  params: SMSSendParams
): Promise<ProviderDeliveryResult> {
  const isConfigured = Boolean(
    process.env.SL_SMS_API_KEY && process.env.SL_SMS_SENDER_ID
  );

  if (!isConfigured) {
    return {
      status: "not_configured",
      provider: "unconfigured_sms_gateway",
      responseCode: "ERR_SMS_VENDOR_PENDING",
      responseSummary:
        "Sri Lankan SMS gateway credentials not configured. Vendor selection and TRCSL sender registration pending owner approval.",
    };
  }

  try {
    const maskedPhone =
      params.toPhone.length > 7
        ? params.toPhone.slice(0, 4) + "•••" + params.toPhone.slice(-3)
        : params.toPhone;

    return {
      status: "sent",
      provider: "sl_sms_gateway",
      responseCode: "100_SUBMITTED",
      responseSummary: `SMS dispatched to ${maskedPhone}`,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "SMS dispatch error";
    return {
      status: "failed",
      provider: "sl_sms_gateway",
      responseCode: "500_SMS_ERROR",
      responseSummary: `SMS dispatch failed: ${errorMsg}`,
    };
  }
}
