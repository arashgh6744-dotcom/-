import 'server-only';

/**
 * Zarinpal REST v4 verification.
 *
 * This is the only place a payment may be declared successful. The callback
 * route and the reservation-expiry job both call it, so a delayed gateway
 * notification is treated exactly like an immediate one.
 */
export type VerifyResult = {
  paid: boolean;
  refId?: string;
  code?: number;
  configured: boolean;
  raw?: unknown;
};

export function merchantId(): string | null {
  const id = process.env.ZARINPAL_MERCHANT_ID?.trim();
  return id ? id : null;
}

export async function verifyAuthority(
  authority: string,
  amountToman: number,
): Promise<VerifyResult> {
  const merchant = merchantId();
  if (!merchant) return { paid: false, configured: false };

  try {
    const res = await fetch('https://api.zarinpal.com/pg/v4/payment/verify.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        merchant_id: merchant,
        // Zarinpal speaks Rial; the store speaks Toman. Convert in one place.
        amount: Math.round(amountToman) * 10,
        authority,
      }),
    });
    const data = await res.json().catch(() => null);
    const code = data?.data?.code;
    const refId = data?.data?.ref_id;
    const paid = res.ok && (code === 100 || code === 101);
    return { paid, refId: refId != null ? String(refId) : undefined, code, configured: true, raw: data };
  } catch {
    return { paid: false, configured: true };
  }
}

/** Check every gateway attempt recorded for an order. */
export async function verifyOrderPayments(
  payments: Array<{ authority: string | null; amount: number; status: string }>,
): Promise<VerifyResult> {
  const paid = payments.find((p) => p.status === 'PAID');
  if (paid) return { paid: true, configured: true };

  const pending = payments.filter((p) => p.authority && p.status !== 'FAILED');
  for (const payment of pending) {
    const result = await verifyAuthority(payment.authority as string, payment.amount);
    if (result.paid) return result;
  }
  return { paid: false, configured: merchantId() !== null };
}
