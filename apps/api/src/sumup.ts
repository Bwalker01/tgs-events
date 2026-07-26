// SumUp Hosted Checkout integration point.
//
// Real integration (when SUMUP_API_KEY / SUMUP_MERCHANT_CODE are configured):
//   1. POST https://api.sumup.com/v0.1/checkouts with { checkout_reference, amount,
//      currency, merchant_code, return_url } and the API key as a Bearer token.
//   2. Redirect the customer to the returned hosted checkout page.
//   3. SumUp calls the webhook (see /api/webhooks/sumup) on completion; verify the
//      event there and mark the signup PAID_ONLINE — never trust the browser redirect
//      alone, since it can be skipped or replayed.
//
// No SumUp credentials are available in this environment, so createCheckout falls
// back to a same-origin mock checkout page (/pay/[manageToken]) that simulates the
// redirect + webhook round trip without touching real card data.

const SUMUP_API_KEY = process.env.SUMUP_API_KEY;
const SUMUP_MERCHANT_CODE = process.env.SUMUP_MERCHANT_CODE;

export function sumupConfigured() {
  return Boolean(SUMUP_API_KEY && SUMUP_MERCHANT_CODE);
}

export async function createCheckout({
  manageToken,
  amountGbp,
  description,
  baseUrl,
}: {
  manageToken: string;
  amountGbp: number;
  description: string;
  baseUrl: string;
}): Promise<{ redirectUrl: string }> {
  if (!sumupConfigured()) {
    return { redirectUrl: `${baseUrl}/pay/${manageToken}` };
  }

  // Real SumUp Hosted Checkout call — wire up once credentials exist.
  const res = await fetch("https://api.sumup.com/v0.1/checkouts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUMUP_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      checkout_reference: manageToken,
      amount: amountGbp,
      currency: "GBP",
      merchant_code: SUMUP_MERCHANT_CODE,
      description,
      return_url: `${baseUrl}/api/webhooks/sumup/return?token=${manageToken}`,
    }),
  });
  if (!res.ok) throw new Error(`SumUp checkout creation failed: ${res.status}`);
  const data = (await res.json()) as { hosted_checkout_url?: string; id: string };
  return { redirectUrl: data.hosted_checkout_url ?? `https://pay.sumup.com/checkout/${data.id}` };
}
