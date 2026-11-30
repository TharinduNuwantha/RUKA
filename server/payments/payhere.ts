import crypto from "crypto";

export interface PayHereConfig {
  mode: "sandbox" | "live";
  merchantId: string;
  merchantSecret: string;
  checkoutUrl: string;
  notifyUrl: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface PayHereCustomerInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
}

export interface PayHereCheckoutPayload {
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  currency: "LKR";
  amount: string; // Formatted with 2 decimal places e.g. "1690.00"
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  hash: string;
}

const PAYHERE_SANDBOX_CHECKOUT_URL = "https://sandbox.payhere.lk/pay/checkout";
const PAYHERE_LIVE_CHECKOUT_URL = "https://www.payhere.lk/pay/checkout";

// Default PayHere sandbox testing credentials
const DEFAULT_SANDBOX_MERCHANT_ID = "1211111";
const DEFAULT_SANDBOX_SECRET = "4T0pS3cr3tM3rch4nt";

export function isPayHereLiveMode(): boolean {
  return process.env.PAYHERE_MODE === "live";
}

/**
 * Returns active PayHere configuration.
 * Defaults strictly to sandbox mode in development. Live mode requires explicit
 * configuration (`PAYHERE_MODE=live`) and verified owner approval.
 */
export function getPayHereConfig(): PayHereConfig {
  const isLive = process.env.PAYHERE_MODE === "live";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const merchantId = process.env.PAYHERE_MERCHANT_ID || DEFAULT_SANDBOX_MERCHANT_ID;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET || DEFAULT_SANDBOX_SECRET;

  if (isLive && (!process.env.PAYHERE_MERCHANT_ID || !process.env.PAYHERE_MERCHANT_SECRET)) {
    throw new Error(
      "Live PayHere mode requires explicit PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET environment variables. Live activation requires owner approval."
    );
  }

  return {
    mode: isLive ? "live" : "sandbox",
    merchantId,
    merchantSecret,
    checkoutUrl: isLive ? PAYHERE_LIVE_CHECKOUT_URL : PAYHERE_SANDBOX_CHECKOUT_URL,
    notifyUrl: process.env.PAYHERE_NOTIFY_URL || `${appUrl}/api/payments/payhere/notify`,
    returnUrl: process.env.PAYHERE_RETURN_URL || `${appUrl}/payment/return`,
    cancelUrl: process.env.PAYHERE_CANCEL_URL || `${appUrl}/payment/cancel`,
  };
}

/**
 * Computes PayHere Checkout Request Hash according to official PayHere specification:
 * hash = strtoupper(md5(merchant_id + order_id + number_format(amount, 2, '.', '') + currency + strtoupper(md5(merchant_secret))))
 *
 * Constraints:
 * - Currency must strictly be 'LKR' (RUKA BARBER standard).
 * - Amount must be a positive whole rupee integer.
 * - Merchant secret remains strictly on the server and is never returned or logged.
 */
export function generatePayHereHash(
  merchantId: string,
  orderId: string,
  amountLkr: number,
  currency: string,
  merchantSecret: string
): string {
  if (currency !== "LKR") {
    throw new Error(`Invalid currency '${currency}' for RUKA BARBER: only 'LKR' is permitted.`);
  }

  if (typeof amountLkr !== "number" || amountLkr <= 0 || !Number.isInteger(amountLkr)) {
    throw new Error("Payment amount must be a positive whole rupee integer.");
  }

  if (!merchantId?.trim() || !orderId?.trim() || !merchantSecret?.trim()) {
    throw new Error("Missing required parameters for PayHere hash calculation.");
  }

  const formattedAmount = amountLkr.toFixed(2);
  const secretHash = crypto
    .createHash("md5")
    .update(merchantSecret.trim())
    .digest("hex")
    .toUpperCase();

  const rawHashString = `${merchantId.trim()}${orderId.trim()}${formattedAmount}${currency}${secretHash}`;

  return crypto
    .createHash("md5")
    .update(rawHashString)
    .digest("hex")
    .toUpperCase();
}

/**
 * Builds the complete PayHere one-time checkout payload.
 * Strictly guarantees that the merchant secret is never exposed in the return payload.
 */
export function buildPayHereCheckoutPayload(params: {
  orderId: string;
  items: string;
  amountLkr: number;
  customer: PayHereCustomerInput;
  config?: PayHereConfig;
}): {
  payload: PayHereCheckoutPayload;
  checkoutUrl: string;
  mode: "sandbox" | "live";
} {
  const config = params.config || getPayHereConfig();

  const hash = generatePayHereHash(
    config.merchantId,
    params.orderId,
    params.amountLkr,
    "LKR",
    config.merchantSecret
  );

  const payload: PayHereCheckoutPayload = {
    merchant_id: config.merchantId,
    return_url: `${config.returnUrl}?order_id=${encodeURIComponent(params.orderId)}`,
    cancel_url: `${config.cancelUrl}?order_id=${encodeURIComponent(params.orderId)}`,
    notify_url: config.notifyUrl,
    order_id: params.orderId,
    items: params.items.trim(),
    currency: "LKR",
    amount: params.amountLkr.toFixed(2),
    first_name: params.customer.firstName.trim() || "Customer",
    last_name: params.customer.lastName.trim() || "Guest",
    email: params.customer.email.trim() || "guest@rukabarber.lk",
    phone: params.customer.phone.trim(),
    address: params.customer.address?.trim() || "Colombo, Sri Lanka",
    city: params.customer.city?.trim() || "Colombo",
    country: "Sri Lanka",
    hash,
  };

  return {
    payload,
    checkoutUrl: config.checkoutUrl,
    mode: config.mode,
  };
}

/**
 * Verifies PayHere Server Notification Webhook MD5 signature according to official specification:
 * md5sig = strtoupper(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + strtoupper(md5(merchant_secret))))
 */
export function verifyPayHereCallbackSignature(params: {
  merchantId: string;
  orderId: string;
  payhereAmount: string;
  payhereCurrency: string;
  statusCode: string;
  md5sig: string;
  merchantSecret: string;
}): boolean {
  if (
    !params.merchantId?.trim() ||
    !params.orderId?.trim() ||
    !params.payhereAmount?.trim() ||
    !params.payhereCurrency?.trim() ||
    !params.statusCode?.trim() ||
    !params.md5sig?.trim() ||
    !params.merchantSecret?.trim()
  ) {
    return false;
  }

  const secretHash = crypto
    .createHash("md5")
    .update(params.merchantSecret.trim())
    .digest("hex")
    .toUpperCase();

  const rawHashString = `${params.merchantId.trim()}${params.orderId.trim()}${params.payhereAmount.trim()}${params.payhereCurrency.trim()}${params.statusCode.trim()}${secretHash}`;

  const expectedMd5 = crypto
    .createHash("md5")
    .update(rawHashString)
    .digest("hex")
    .toUpperCase();

  return expectedMd5 === params.md5sig.trim().toUpperCase();
}
