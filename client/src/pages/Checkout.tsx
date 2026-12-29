import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CreditCard,
  ImageOff,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { api, extractApiError, resolveImageUrl } from "../lib/api";
import { formatINR } from "../lib/productsApi";
import { loadRazorpayScript } from "../lib/razorpay";
import type { Address } from "../types/address.types";
import type { CartItem } from "../types/cart.types";
import type { CheckoutQuote, Order, PaymentMethod } from "../types/order.types";
import { AddressManager } from "../components/checkout/AddressManager";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { CheckoutSkeleton } from "../components/common/Skeleton";

function makeRequestKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ss-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function Checkout() {
  const { user } = useAuth();
  const { refetch: refetchCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Stable idempotency key per checkout attempt prevents duplicate orders on double-clicks.
  const requestKeyRef = useRef<string>(makeRequestKey());

  const loadCheckout = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<{ addresses: Address[] }>("/addresses"),
      api.get<{ quote: CheckoutQuote; items: CartItem[] }>(
        "/orders/checkout-quote",
      ),
    ])
      .then(([addrRes, quoteRes]) => {
        if (cancelled) return;
        setAddresses(addrRes.data.addresses);
        const defaultAddr =
          addrRes.data.addresses.find((a) => a.isDefault) ??
          addrRes.data.addresses[0] ??
          null;
        setSelectedAddressId((current) =>
          current && addrRes.data.addresses.some((a) => a.id === current)
            ? current
            : defaultAddr?.id ?? null,
        );

        setQuote(quoteRes.data.quote);
        setItems(quoteRes.data.items);
        if (quoteRes.data.quote.razorpayEnabled) {
          setPaymentMethod("RAZORPAY");
        } else {
          setPaymentMethod("COD");
        }
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(extractApiError(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handlePlaceCodOrder = async () => {
    if (!selectedAddressId) {
      setSubmitError("Please select or add a delivery address.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitStatus("Placing your Cash on Delivery order...");

    try {
      const { data } = await api.post<{ order: Order }>("/orders/cod", {
        addressId: selectedAddressId,
        clientRequestId: requestKeyRef.current,
      });
      await refetchCart();
      navigate(`/orders/${data.order.id}`, {
        replace: true,
        state: { justPlaced: true },
      });
    } catch (err) {
      setSubmitError(extractApiError(err));
      setSubmitStatus(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePlaceRazorpayOrder = async () => {
    if (!selectedAddressId) {
      setSubmitError("Please select or add a delivery address.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitStatus("Loading Razorpay Test Mode checkout...");

    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      setIsSubmitting(false);
      setSubmitStatus(null);
      setSubmitError(
        "Unable to load Razorpay Checkout script. Check your internet connection or use Cash on Delivery.",
      );
      return;
    }

    let createdOrder: Order;
    let rzpPayload: {
      keyId: string;
      orderId: string;
      amountPaise: number;
      currency: "INR";
    };

    try {
      setSubmitStatus("Reserving stock & creating payment order...");
      const { data } = await api.post<{
        order: Order;
        razorpay: {
          keyId: string;
          orderId: string;
          amountPaise: number;
          currency: "INR";
        };
      }>("/orders/razorpay/create", {
        addressId: selectedAddressId,
        clientRequestId: requestKeyRef.current,
      });
      createdOrder = data.order;
      rzpPayload = data.razorpay;
    } catch (err) {
      setIsSubmitting(false);
      setSubmitStatus(null);
      setSubmitError(extractApiError(err));
      return;
    }

    const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
    let callbackHandled = false;

    const razorpay = new window.Razorpay({
      key: rzpPayload.keyId,
      amount: rzpPayload.amountPaise,
      currency: "INR",
      name: "ShopSmart (Test Mode)",
      description: `Order ${createdOrder.orderNumber}`,
      order_id: rzpPayload.orderId,
      prefill: {
        name: selectedAddress?.fullName ?? user?.name ?? "",
        email: user?.email ?? "",
        contact: selectedAddress?.mobileNumber ?? "",
      },
      notes: {
        orderNumber: createdOrder.orderNumber,
      },
      theme: {
        color: "#49604A",
      },
      handler: (response) => {
        callbackHandled = true;
        setSubmitStatus("Verifying payment with Razorpay...");
        void api
          .post<{ order: Order; message: string }>("/orders/razorpay/verify", {
            orderId: createdOrder.id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          })
          .then(async ({ data }) => {
            await refetchCart();
            navigate(`/orders/${data.order.id}`, {
              replace: true,
              state: { justPlaced: true },
            });
          })
          .catch((err: unknown) => {
            setSubmitError(extractApiError(err));
            setSubmitStatus(null);
            setIsSubmitting(false);
            // Send user to order details so they can safely reconcile payment status.
            navigate(`/orders/${createdOrder.id}`, { replace: true });
          });
      },
      modal: {
        ondismiss: () => {
          if (callbackHandled) return;
          setSubmitStatus("Payment cancelled — releasing reserved stock...");
          void api
            .post("/orders/razorpay/fail", {
              orderId: createdOrder.id,
              reason: "Checkout window closed before completing payment.",
            })
            .catch(() => undefined)
            .finally(() => {
              // Generate a fresh key so a retry starts cleanly.
              requestKeyRef.current = makeRequestKey();
              setIsSubmitting(false);
              setSubmitStatus(null);
              setSubmitError(
                "Payment was cancelled before completion. Your reserved stock has been released.",
              );
              void loadCheckout();
            });
        },
      },
    });

    razorpay.on("payment.failed", (failure) => {
      callbackHandled = true;
      const reason =
        failure.error?.description ?? "Razorpay payment failed. Please try again.";
      void api
        .post("/orders/razorpay/fail", {
          orderId: createdOrder.id,
          razorpay_payment_id: failure.error?.metadata?.payment_id,
          reason,
        })
        .catch(() => undefined)
        .finally(() => {
          requestKeyRef.current = makeRequestKey();
          setIsSubmitting(false);
          setSubmitStatus(null);
          setSubmitError(reason);
          void loadCheckout();
        });
    });

    setSubmitStatus("Waiting for payment completion...");
    razorpay.open();
  };

  const handleCheckoutSubmit = () => {
    if (isSubmitting) return;
    if (paymentMethod === "COD") {
      void handlePlaceCodOrder();
    } else {
      void handlePlaceRazorpayOrder();
    }
  };

  const freeDeliveryRemaining = quote
    ? Math.max(0, quote.freeDeliveryThreshold - quote.subtotal)
    : 0;

  return (
    <>
      <PageHero
        backButton={<BackButton fallbackTo="/cart" label="Back to Bag" />}
        eyebrow="Checkout"
        title="Secure Checkout"
        description="Choose a delivery address and payment method. Prices, discounts, and delivery fees are verified live."
      />

      <section className="py-8 sm:py-10 lg:rounded-b-[32px]">
        <Container>
          {isLoading ? (
            <CheckoutSkeleton />
          ) : loadError ? (
            <div className="border border-error/30 bg-surface px-6 py-12 text-center">
              <p className="font-display text-[1.35rem] font-semibold text-charcoal">
                Unable to load checkout
              </p>
              <p className="mt-1.5 text-[0.9rem] text-muted">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadCheckout()}
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-charcoal px-5 text-[0.75rem] font-medium uppercase tracking-[0.1em] text-ivory hover:bg-olive"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          ) : !quote || items.length === 0 ? (
            <div className="border border-border bg-surface px-6 py-16 text-center">
              <h2 className="font-display text-[1.5rem] font-semibold text-charcoal">
                Your shopping bag is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[0.9rem] text-muted">
                Add products to your bag before proceeding to checkout.
              </p>
              <div className="mt-6">
                <Button to="/search" variant="primary" showArrow>
                  Browse Products
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left: Address + Payment Selection */}
              <div className="space-y-6 lg:col-span-7">
                {quote.hasStockIssues && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border border-error/40 bg-error/8 px-4 py-3 text-[0.84rem] text-error"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <p>
                      One or more items in your bag are out of stock or exceed
                      available quantity. Please update your bag before placing
                      an order.
                    </p>
                  </div>
                )}

                <div className="border border-border bg-surface p-5 sm:p-6">
                  <AddressManager
                    addresses={addresses}
                    selectedAddressId={selectedAddressId}
                    onSelectAddress={setSelectedAddressId}
                    onAddressesChange={setAddresses}
                    selectable
                  />
                </div>

                {/* Payment Method */}
                <div className="border border-border bg-surface p-5 sm:p-6">
                  <h2 className="mb-4 font-display text-[1.2rem] font-semibold text-charcoal">
                    Payment Method
                  </h2>

                  <div className="space-y-3">
                    {/* Razorpay Test Mode */}
                    <button
                      type="button"
                      disabled={!quote.razorpayEnabled || isSubmitting}
                      onClick={() => setPaymentMethod("RAZORPAY")}
                      className={`flex w-full cursor-pointer items-start justify-between gap-4 border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        paymentMethod === "RAZORPAY" && quote.razorpayEnabled
                          ? "border-charcoal bg-ivory/40 ring-1 ring-charcoal"
                          : "border-border bg-surface hover:border-charcoal/40"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <CreditCard
                          size={19}
                          strokeWidth={1.6}
                          className="mt-0.5 shrink-0 text-olive"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-charcoal">
                              Razorpay Online Payment
                            </span>
                            <span className="bg-olive/15 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] text-olive">
                              Test Mode
                            </span>
                          </div>
                          <p className="mt-0.5 text-[0.8rem] text-muted">
                            {quote.razorpayEnabled
                              ? "UPI, Cards, Netbanking & Wallets — verified server-side. No real money is charged."
                              : quote.razorpayReason ??
                                "Online payment is currently unavailable."}
                          </p>
                        </div>
                      </div>
                    </button>

                    {/* Cash on Delivery */}
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setPaymentMethod("COD")}
                      className={`flex w-full cursor-pointer items-start justify-between gap-4 border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        paymentMethod === "COD"
                          ? "border-charcoal bg-ivory/40 ring-1 ring-charcoal"
                          : "border-border bg-surface hover:border-charcoal/40"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Banknote
                          size={19}
                          strokeWidth={1.6}
                          className="mt-0.5 shrink-0 text-olive"
                        />
                        <div>
                          <span className="font-medium text-charcoal">
                            Cash on Delivery (COD)
                          </span>
                          <p className="mt-0.5 text-[0.8rem] text-muted">
                            Pay in cash or UPI when your order arrives at your
                            doorstep.
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Order Summary */}
              <aside className="border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
                <h2 className="font-display text-[1.2rem] font-semibold text-charcoal">
                  Order Summary ({quote.itemCount})
                </h2>

                <ul className="mt-4 max-h-80 divide-y divide-border overflow-y-auto pr-1">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}:${item.variantId}`}
                      className="flex gap-3 py-3"
                    >
                      <div className="aspect-[4/5] w-14 shrink-0 overflow-hidden bg-ivory-soft">
                        {item.image ? (
                          <img
                            src={resolveImageUrl(item.image)}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted">
                            <ImageOff size={14} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.84rem] font-medium text-charcoal">
                          {item.title}
                        </p>
                        <p className="text-[0.74rem] text-muted">
                          {[item.color, item.size].filter(Boolean).join(" · ")}
                          {item.color || item.size ? " · " : ""}Qty{" "}
                          {item.quantity}
                        </p>
                      </div>
                      <p className="shrink-0 text-[0.86rem] font-medium text-charcoal tabular-nums">
                        {formatINR(item.lineTotal)}
                      </p>
                    </li>
                  ))}
                </ul>

                {freeDeliveryRemaining > 0 && (
                  <p className="mt-3 border-l-2 border-olive bg-ivory/70 px-3 py-2 text-[0.76rem] text-charcoal">
                    Add <strong>{formatINR(freeDeliveryRemaining)}</strong> more
                    for free delivery.
                  </p>
                )}

                <dl className="mt-4 space-y-2 border-y border-border py-4 text-[0.86rem]">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Items subtotal</dt>
                    <dd className="text-charcoal tabular-nums">
                      {formatINR(quote.listSubtotal)}
                    </dd>
                  </div>
                  {quote.totalDiscount > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Product discounts</dt>
                      <dd className="text-olive tabular-nums">
                        −{formatINR(quote.totalDiscount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Delivery charge</dt>
                    <dd className="font-medium text-olive tabular-nums">
                      {quote.deliveryFee === 0
                        ? "FREE"
                        : formatINR(quote.deliveryFee)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="font-display text-[1rem] font-semibold text-charcoal">
                    Total Payable
                  </span>
                  <span className="font-display text-[1.45rem] font-semibold text-charcoal tabular-nums">
                    {formatINR(quote.totalAmount)}
                  </span>
                </div>

                {submitStatus && (
                  <p
                    role="status"
                    className="mt-3 border-l-2 border-olive bg-ivory/70 px-3 py-2 text-[0.8rem] text-charcoal"
                  >
                    {submitStatus}
                  </p>
                )}

                {submitError && (
                  <p
                    role="alert"
                    className="mt-3 border-l-2 border-error bg-error/8 px-3 py-2 text-[0.8rem] text-error"
                  >
                    {submitError}
                  </p>
                )}

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  loading={isSubmitting}
                  disabled={
                    quote.hasStockIssues || !selectedAddressId || isSubmitting
                  }
                  onClick={handleCheckoutSubmit}
                  className="mt-5 w-full"
                >
                  {isSubmitting
                    ? "Processing..."
                    : paymentMethod === "COD"
                      ? `Place COD Order · ${formatINR(quote.totalAmount)}`
                      : `Pay ${formatINR(quote.totalAmount)} (Test Mode)`}
                </Button>

                <div className="mt-4 flex items-center justify-center gap-4 text-[0.72rem] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Lock size={12} /> Server-verified prices
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={12} /> Atomic stock lock
                  </span>
                </div>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
