/**
 * Every payment gateway (a Qatar-available card processor, Stripe, etc.)
 * implements this interface. Swapping providers means writing one new
 * adapter and flipping `PAYMENT_PROVIDER` — no change to booking or
 * checkout code. Card data never touches our database; the provider
 * returns only a reference/token. See docs/ARCHITECTURE.md §7.
 */
export interface ChargeResult {
  success: boolean;
  providerRef: string;
  rawPayload: Record<string, unknown>;
  failureReason?: string;
}

export interface PaymentProvider {
  readonly name: string;
  charge(input: { amount: number; currency: string; method: string; idempotencyKey: string }): Promise<ChargeResult>;
}
