import type { PaymentProvider } from "./payment-provider";
import { MockPaymentProvider } from "./mock-provider";

/**
 * Resolves the active provider from env (`PAYMENT_PROVIDER`). Adding a
 * real gateway later is: implement PaymentProvider, add one case here.
 */
export function getPaymentProvider(): PaymentProvider {
  const name = process.env.PAYMENT_PROVIDER ?? "mock";
  switch (name) {
    case "mock":
    default:
      return new MockPaymentProvider();
  }
}

export type { PaymentProvider, ChargeResult } from "./payment-provider";
