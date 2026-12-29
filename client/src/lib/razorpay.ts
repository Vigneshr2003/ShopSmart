export interface RazorpaySuccessResponse {
  readonly razorpay_payment_id: string;
  readonly razorpay_order_id: string;
  readonly razorpay_signature: string;
}

export interface RazorpayFailureResponse {
  readonly error?: {
    readonly code?: string;
    readonly description?: string;
    readonly metadata?: {
      readonly order_id?: string;
      readonly payment_id?: string;
    };
  };
}

export interface RazorpayCheckoutOptions {
  readonly key: string;
  readonly amount: number; // paise
  readonly currency: "INR";
  readonly name: string;
  readonly description: string;
  readonly order_id: string;
  readonly prefill?: {
    readonly name?: string;
    readonly email?: string;
    readonly contact?: string;
  };
  readonly notes?: Record<string, string>;
  readonly theme?: {
    readonly color?: string;
  };
  readonly handler: (response: RazorpaySuccessResponse) => void;
  readonly modal?: {
    readonly ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: RazorpayFailureResponse) => void,
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

let scriptPromise: Promise<boolean> | null = null;

/**
 * Dynamically loads Razorpay Standard Checkout SDK only when online payment is selected.
 */
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}
