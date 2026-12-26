import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CheckCircle2, ClipboardList, Clock3, MessageCircle, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/currency";
import { whatsappNumber } from "@/data/contact";
import ProductImage from "@/components/ProductImage";
import { getProductWithVariant, getVariantOptionsLabel } from "@/data/productVariants";
import { getCartItemKey } from "@/data/cartItems";

const steps = [
  { id: 1, label: "Delivery", icon: Truck },
  { id: 2, label: "Review", icon: ClipboardList },
];

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [orderMethod, setOrderMethod] = useState<"checkout" | "whatsapp">("checkout");
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [processingPaystack, setProcessingPaystack] = useState(false);
  const [orderReference, setOrderReference] = useState("");
  const [paymentResult, setPaymentResult] = useState<"verifying" | "paid" | "failed" | null>(null);
  const [paymentError, setPaymentError] = useState("");
  const verifiedReferences = useRef(new Set<string>());
  const paymentReference = searchParams.get("reference") || searchParams.get("trxref");
  const [shipping, setShipping] = useState({ firstName: "", lastName: "", email: "", phone: "", address: "", city: "", state: "", zip: "", country: "US" });

  const inputClass = "w-full rounded-lg border border-border bg-brand-white px-3 py-2.5 text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue";
  const hasShippingInfo = ["firstName", "lastName", "email", "phone", "address", "city", "state", "zip"].every((field) =>
    shipping[field as keyof typeof shipping].trim().length > 0
  );
  const customerName = `${shipping.firstName} ${shipping.lastName}`.trim();
  const shippingAddress = `${shipping.address}, ${shipping.city}, ${shipping.state} ${shipping.zip}`;
  const whatsappMessage = [
    "Hello Johnson Gadgets! I'd like to place an order:",
    "",
    `Customer: ${customerName}`,
    `Phone: ${shipping.phone}`,
    `Email: ${shipping.email}`,
    `Delivery address: ${shippingAddress}`,
    "",
    "Items:",
    ...items.map(({ product, variant, quantity }) => {
      const variantLabel = variant ? ` (${getVariantOptionsLabel(variant)})` : "";
      return `• ${product.name}${variantLabel} × ${quantity} — ${formatCurrency((variant?.price ?? product.price) * quantity)}`;
    }),
    "",
    `Items subtotal: ${formatCurrency(totalPrice)}`,
    "Delivery fee: To be confirmed with you on WhatsApp",
    "Final total: To be confirmed after the delivery fee is agreed",
    "",
    "Please confirm availability, delivery timing, and payment options. Thank you!",
  ].join("\n");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const whatsappHelpMessage = [
    "Hello Johnson Gadgets, I need help with a product question or my order.",
    "",
    "I would like assistance with:",
    "- product availability",
    "- delivery details",
    "- payment options",
    "- my order status or next step",
    "",
    "Thank you!",
  ].join("\n");
  const whatsappHelpUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappHelpMessage)}`;

  const openWhatsAppHelp = () => {
    setOrderMethod("whatsapp");
    setWhatsappOpened(true);
    window.open(whatsappHelpUrl, "_blank", "noopener,noreferrer");
  };

  const submitOrderRequest = async () => {
    setSubmittingOrder(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: customerName, email: shipping.email, phone: shipping.phone },
          shippingAddress,
          items: items.map(({ product, variant, quantity }) => ({ id: product.id, variantId: variant?.id, quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save your order request");
      setOrderReference(result.order.txRef);
      setAwaitingConfirmation(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your order request");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handlePaystackPayment = async () => {
    setProcessingPaystack(true);
    try {
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: customerName, email: shipping.email, phone: shipping.phone },
          shippingAddress,
          items: items.map(({ product, variant, quantity }) => ({ id: product.id, variantId: variant?.id, quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not initialize Paystack checkout");
      if (!result.authorizationUrl || !result.txRef) throw new Error("Paystack did not return a checkout link");

      setOrderReference(result.txRef);
      window.location.assign(result.authorizationUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not begin Paystack checkout");
    } finally {
      setProcessingPaystack(false);
    }
  };

  useEffect(() => {
    if (!paymentReference || verifiedReferences.current.has(paymentReference)) return;
    verifiedReferences.current.add(paymentReference);
    setOrderReference(paymentReference);
    setPaymentResult("verifying");

    const verifyPayment = async () => {
      try {
        const response = await fetch("/api/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: paymentReference }),
        });
        const result = await response.json();
        if (!response.ok || result.status !== "paid") {
          throw new Error(result.error || "Paystack could not confirm this payment");
        }
        setPaymentResult("paid");
        clearCart();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Payment could not be verified";
        setPaymentError(message);
        setPaymentResult("failed");
      }
    };

    void verifyPayment();
  }, [paymentReference, clearCart]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const goToReview = () => {
    if (!hasShippingInfo) {
      toast.error("Please complete your shipping information");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    setShipping((current) => ({
      ...current,
      firstName: current.firstName.trim(),
      lastName: current.lastName.trim(),
      email: current.email.trim(),
      phone: current.phone.trim(),
      address: current.address.trim(),
      city: current.city.trim(),
      state: current.state.trim(),
      zip: current.zip.trim(),
    }));
    setStep(2);
  };

  if (paymentResult) {
    const paid = paymentResult === "paid";
    const verifying = paymentResult === "verifying";
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="w-full max-w-lg space-y-5 rounded-2xl border border-border bg-brand-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
            {paid ? <CheckCircle2 className="h-8 w-8" /> : <Clock3 className="h-8 w-8" />}
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-brand-navy">
              {verifying ? "Verifying your payment" : paid ? "Payment successful" : "Payment not confirmed"}
            </h1>
            <p className="mt-3 text-text-muted">
              {verifying
                ? "Please wait while we confirm your transaction with Paystack."
                : paid
                  ? "Your product subtotal has been paid. We’ll contact you to confirm the delivery fee and arrangements."
                  : paymentError}
            </p>
            <p className="text-sm text-text-muted">Order reference: <span className="font-medium text-brand-navy">{orderReference}</span></p>
          </div>
          {!verifying && (
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              {paid ? (
                <Button asChild className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
                  <Link to="/shop">Continue Shopping</Link>
                </Button>
              ) : (
                <Button
                  className="bg-brand-red text-brand-white hover:bg-brand-red-dark"
                  onClick={() => {
                    setPaymentResult(null);
                    setPaymentError("");
                    setStep(1);
                    setOrderMethod("checkout");
                  }}
                >
                  Return to Checkout
                </Button>
              )}
              <Button asChild variant="outline" className="border-brand-blue text-brand-blue">
                <Link to="/contact">Contact us</Link>
              </Button>
            </div>
          )}
        </div>
      </main>
    );
  }

  if (awaitingConfirmation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="w-full max-w-lg space-y-5 rounded-2xl border border-border bg-brand-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
            <Clock3 className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-brand-navy">Request awaiting confirmation</h1>
            <p className="mt-3 text-text-muted">
              Your request is saved as pending. Johnson Gadgets still needs to confirm availability, delivery fee, final total, and payment. This request is not counted as revenue until payment is confirmed.
            </p>
            <p className="text-sm text-text-muted">Order reference: <span className="font-medium text-brand-navy">{orderReference}</span></p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
              <Link to="/shop">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline" className="border-brand-blue text-brand-blue">
              <Link to="/cart">Return to Cart</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-brand-navy">Cart is empty</h1>
          <Button asChild className="bg-brand-red text-brand-white"><Link to="/shop">Shop Now</Link></Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-24">
      <div className="container mx-auto px-4 py-8">
        <Link to="/cart" className="mb-6 inline-flex items-center text-sm text-text-muted hover:text-brand-blue">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Cart
        </Link>
        <h1 className="mb-8 font-display text-3xl font-bold text-brand-navy">Checkout</h1>

        <div className="flex items-center justify-center gap-2 sm:gap-4 mb-10">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div aria-hidden="true" className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${step >= s.id ? "border-brand-red bg-brand-red text-brand-white" : "border-border text-text-muted"}`}>
                {step > s.id ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              </div>
              <span aria-current={step === s.id ? "step" : undefined} className={`text-xs font-semibold sm:text-sm ${step >= s.id ? "text-brand-navy" : "text-text-muted"}`}>{s.label}</span>
              {i < steps.length - 1 && <div className={`h-0.5 w-8 sm:w-12 ${step > s.id ? "bg-brand-red" : "bg-border"}`} />}
            </div>
          ))}
        </div>

        <div className="mb-8 rounded-2xl border border-brand-blue/20 bg-brand-blue/5 p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <div>
              <p className="font-accent text-xs font-semibold text-brand-blue">Order options</p>
              <h2 className="mt-1 font-display text-xl text-brand-navy">Choose how you'd like to order</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setOrderMethod("checkout")}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  orderMethod === "checkout"
                    ? "border-brand-red bg-brand-red text-brand-white shadow-sm"
                    : "border-border bg-brand-white text-brand-navy hover:border-brand-blue hover:text-brand-blue"
                }`}
              >
                <p className="font-display text-lg font-semibold">Continue to checkout</p>
                <p className={`mt-1 text-sm ${orderMethod === "checkout" ? "text-brand-white/90" : "text-text-muted"}`}>
                  Complete your order with a direct checkout and delivery details.
                </p>
              </button>

              <button
                type="button"
                onClick={openWhatsAppHelp}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  orderMethod === "whatsapp"
                    ? "border-brand-blue bg-brand-blue text-brand-white shadow-sm"
                    : "border-border bg-brand-white text-brand-navy hover:border-brand-blue hover:text-brand-blue"
                }`}
              >
                <p className="font-display text-lg font-semibold">Chat on WhatsApp for help</p>
                <p className={`mt-1 text-sm ${orderMethod === "whatsapp" ? "text-brand-white/90" : "text-text-muted"}`}>
                  Best for product questions, availability, and order assistance.
                </p>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {orderMethod === "whatsapp" ? (
              <div className="space-y-4 rounded-2xl border border-border bg-brand-white p-6 shadow-sm animate-fade-in">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Need help with a product or order?</h2>
                <p className="text-sm text-text-muted">
                  WhatsApp is best for product questions, availability, delivery support, and helping customers who need a faster personal touch with their order.
                </p>
                <div className="rounded-xl border border-brand-blue/20 bg-brand-blue/5 p-4 text-sm text-brand-navy">
                  This option is mainly for clarity on products and for customers who want a quick personal assistant while placing an order.
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <Button type="button" variant="outline" className="border-brand-blue text-brand-blue" onClick={() => setOrderMethod("checkout")}>
                    Switch to checkout
                  </Button>
                  <Button type="button" onClick={openWhatsAppHelp} className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
                    <MessageCircle className="mr-2 h-4 w-4" /> Chat on WhatsApp
                  </Button>
                </div>
                {whatsappOpened && (
                  <div className="space-y-3 rounded-lg border border-border p-4 text-center">
                    <p className="text-sm text-muted-foreground">After you send the message in WhatsApp, return here and mark it sent to see your request status.</p>
                    <Button onClick={submitOrderRequest} disabled={submittingOrder} className="bg-brand-blue text-brand-white hover:bg-brand-navy">
                      <CheckCircle2 className="mr-2 h-4 w-4" /> {submittingOrder ? "Saving request..." : "I sent the WhatsApp message"}
                    </Button>
                  </div>
                )}
              </div>
            ) : step === 1 && (
              <div className="space-y-4 rounded-2xl border border-border bg-brand-white p-6 shadow-sm animate-fade-in">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Shipping Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">First name
                    <input autoComplete="given-name" required placeholder="e.g. Ada" value={shipping.firstName} onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })} className={inputClass} />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">Last name
                    <input autoComplete="family-name" required placeholder="e.g. Okafor" value={shipping.lastName} onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })} className={inputClass} />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">Email
                    <input autoComplete="email" inputMode="email" type="email" required placeholder="you@example.com" value={shipping.email} onChange={(e) => setShipping({ ...shipping, email: e.target.value })} className={inputClass} />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">Phone
                    <input autoComplete="tel" inputMode="tel" required placeholder="0800 000 0000" value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} className={inputClass} />
                  </label>
                </div>
                <label className="space-y-1.5 text-sm font-medium text-brand-navy">Street address
                  <input autoComplete="street-address" required placeholder="House number and street" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} className={inputClass} />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">City
                    <input autoComplete="address-level2" required placeholder="Lagos" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} className={inputClass} />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">State
                    <input autoComplete="address-level1" required placeholder="Lagos" value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} className={inputClass} />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-brand-navy">ZIP / postal code
                    <input autoComplete="postal-code" inputMode="numeric" placeholder="100001" value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} className={inputClass} />
                  </label>
                </div>
                <div className="flex justify-end pt-2">
                  <Button onClick={goToReview} className="bg-brand-red text-brand-white hover:bg-brand-red-dark">Review Order</Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 rounded-2xl border border-border bg-brand-white p-6 shadow-sm animate-fade-in">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Review Your Order</h2>
                <div className="space-y-3">
                  <div className="rounded-xl bg-surface-light p-4">
                    <p className="mb-1 text-xs text-text-muted">Shipping to</p>
                    <p className="text-sm text-brand-navy">{shipping.firstName} {shipping.lastName}</p>
                    <p className="text-xs text-text-muted">{shipping.address}, {shipping.city}, {shipping.state} {shipping.zip}</p>
                  </div>
                  <div className="rounded-xl bg-surface-light p-4">
                    <p className="mb-1 text-xs text-text-muted">Payment</p>
                    <p className="text-sm text-brand-navy">Pay the product subtotal securely with Paystack. Delivery is confirmed separately.</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {items.map(({ product, variant, quantity }) => {
                    const displayProduct = variant ? getProductWithVariant(product, variant) : product;
                    return (
                    <div key={getCartItemKey(product.id, variant?.id)} className="flex items-center gap-3 border-b border-border py-2 last:border-0">
                      <ProductImage product={displayProduct} className="aspect-square h-12 w-12 rounded-lg bg-surface-light object-contain" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm text-brand-navy">{product.name}</p>
                        {variant && <p className="text-xs text-text-muted">{getVariantOptionsLabel(variant)}</p>}
                        <p className="text-xs text-text-muted">Qty: {quantity}</p>
                      </div>
                      <p className="text-sm font-semibold text-brand-red">{formatCurrency(displayProduct.price * quantity)}</p>
                    </div>
                  );})}
                </div>
                <p className="rounded-lg border border-brand-blue/20 bg-brand-blue/5 p-3 text-xs text-text-muted">
                  Paystack will charge the product subtotal shown here. We’ll confirm your delivery fee separately.
                </p>
                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
                  <Button variant="outline" className="border-brand-blue text-brand-blue" onClick={() => setStep(1)}>Back</Button>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button onClick={handlePaystackPayment} disabled={processingPaystack} className="bg-brand-blue font-semibold text-brand-white hover:bg-brand-navy">
                      {processingPaystack ? "Preparing Paystack..." : `Pay ${formatCurrency(totalPrice)} with Paystack`}
                    </Button>
                    <Button asChild className="bg-brand-red font-semibold text-brand-white hover:bg-brand-red-dark">
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => setWhatsappOpened(true)}>
                        <MessageCircle className="mr-2 h-4 w-4" /> Send Order on WhatsApp
                      </a>
                    </Button>
                  </div>
                </div>
                {whatsappOpened && (
                  <div className="space-y-3 rounded-lg border border-border p-4 text-center">
                    <p className="text-sm text-muted-foreground">After you send the message in WhatsApp, return here and mark it sent to see your request status.</p>
                    <Button onClick={submitOrderRequest} disabled={submittingOrder} className="bg-brand-blue text-brand-white hover:bg-brand-navy">
                      <CheckCircle2 className="mr-2 h-4 w-4" /> {submittingOrder ? "Saving request..." : "I sent the WhatsApp message"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="h-fit space-y-4 rounded-2xl border border-border bg-surface-light p-6">
            <h3 className="font-display text-lg font-semibold text-brand-navy">Order Summary</h3>
            <div className="space-y-2 text-sm">
              {items.map(({ product, variant, quantity }) => (
                <div key={getCartItemKey(product.id, variant?.id)} className="flex justify-between text-text-muted">
                  <span className="truncate mr-2">{product.name}{variant ? ` (${Object.values(variant.options).join(" / ")})` : ""} x{quantity}</span>
                  <span>{formatCurrency((variant?.price ?? product.price) * quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border pt-2 text-text-muted">
                <span>Delivery fee</span><span className="text-right">Confirmed separately</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-display text-lg font-bold text-brand-red">
                <span>Items subtotal</span><span>{formatCurrency(totalPrice)}</span>
              </div>
              <p className="text-xs text-text-muted">Paystack charges the product subtotal. Delivery is arranged separately.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
