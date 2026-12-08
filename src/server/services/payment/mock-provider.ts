import type { PaymentProvider, ChargeResult } from "./payment-provider";

/**
 * Development-only stand-in — clearly not a real gateway. Simulates
 * gateway latency and declines card numbers ending in "0000" so the
 * failed-payment UI/state path is exercisable without a real processor.
 * Never used unless PAYMENT_PROVIDER=mock (the local/dev default).
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock";

  async charge(input: { amount: number; currency: string; method: string; idempotencyKey: string }): Promise<ChargeResult> {
    await new Promise((r) => setTimeout(r, 300));

    if (input.method.endsWith("0000")) {
      return {
        success: false,
        providerRef: `mock_fail_${input.idempotencyKey}`,
        rawPayload: { simulated: true, reason: "card_declined" },
        failureReason: "تم رفض البطاقة. يرجى المحاولة ببطاقة أخرى.",
      };
    }

    return {
      success: true,
      providerRef: `mock_${input.idempotencyKey}`,
      rawPayload: { simulated: true, amount: input.amount, currency: input.currency },
    };
  }
}
