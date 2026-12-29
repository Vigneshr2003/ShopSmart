import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Copy,
  ImageOff,
  Package,
  RotateCcw,
  Ruler,
  Send,
  Shirt,
  Sparkles,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MOTION_EASE } from "../../config/motion";
import { api, extractApiError, resolveImageUrl } from "../../lib/api";
import { formatINR } from "../../lib/productsApi";
import type { Product } from "../../types/product.types";

interface ChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly products?: readonly Product[];
  readonly quickReplies?: readonly string[];
  readonly requiresLogin?: boolean;
  readonly mode?: "gemini" | "fallback";
}

interface AiApiResponse {
  readonly reply: string;
  readonly products: Product[];
  readonly quickReplies: string[];
  readonly mode: "gemini" | "fallback";
  readonly requiresLogin?: boolean;
}

interface StarterCard {
  readonly label: string;
  readonly prompt: string;
  readonly icon: typeof Shirt;
}

const DEFAULT_STARTERS: readonly StarterCard[] = [
  { label: "Budget Picks", prompt: "Men's shirts under ₹1,500", icon: Shirt },
  { label: "On Sale", prompt: "Women's dresses on sale", icon: Tag },
  { label: "Track Order", prompt: "Where is my order?", icon: Package },
  { label: "Delivery Info", prompt: "Delivery charges?", icon: Truck },
];

const PRODUCT_STARTERS: readonly StarterCard[] = [
  { label: "Stock & Sizes", prompt: "What sizes are in stock?", icon: Ruler },
  { label: "Free Delivery?", prompt: "Does this qualify for free delivery?", icon: Truck },
  { label: "Style Details", prompt: "Tell me about this item", icon: Sparkles },
  { label: "Similar Picks", prompt: "Suggest similar items", icon: Shirt },
];

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Safely renders simple **bold** inline segments and bullet lines as React nodes. */
function renderFormattedReply(text: string): ReactNode {
  const lines = text.split("\n");

  const renderInline = (line: string, keyPrefix: string) => {
    const segments = line.split(/(\*\*[^*]+\*\*)/g);
    return segments.map((seg, idx) => {
      if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
        return (
          <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-charcoal">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <span key={`${keyPrefix}-${idx}`}>{seg}</span>;
    });
  };

  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, lineIdx) => {
        const line = rawLine.trim();
        if (!line) return null;

        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-0.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-olive"
              />
              <span>{renderInline(line.replace(/^[-*•]\s+/, ""), `b-${lineIdx}`)}</span>
            </div>
          );
        }

        return <p key={lineIdx}>{renderInline(line, `p-${lineIdx}`)}</p>;
      })}
    </div>
  );
}

function ChatProductCard({
  product,
  compact,
  onNavigate,
}: {
  readonly product: Product;
  readonly compact: boolean;
  readonly onNavigate: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const imgUrl = resolveImageUrl(product.thumbnail || product.images[0] || "");
  const hasDiscount =
    product.discountPercentage > 0 && product.salePrice < product.price;

  if (compact) {
    return (
      <Link
        to={`/products/${product.slug}`}
        onClick={onNavigate}
        className="group flex w-[162px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-charcoal/45"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-soft">
          {imgUrl && !imgFailed ? (
            <img
              src={imgUrl}
              alt={product.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted">
              <ImageOff size={18} />
            </div>
          )}
          {hasDiscount && (
            <span className="absolute top-2 left-2 bg-olive px-1.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.06em] text-ivory">
              -{Math.round(product.discountPercentage)}%
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-2.5">
          <div>
            <p className="truncate text-[0.58rem] font-medium uppercase tracking-[0.12em] text-olive">
              {product.brand}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[0.76rem] font-medium leading-snug text-charcoal group-hover:text-olive">
              {product.title}
            </p>
          </div>
          <div className="mt-2 flex items-end justify-between gap-1">
            <div className="min-w-0">
              <p className="text-[0.8rem] font-semibold text-charcoal tabular-nums">
                {formatINR(product.salePrice)}
              </p>
              {hasDiscount && (
                <p className="text-[0.66rem] text-muted line-through tabular-nums">
                  {formatINR(product.price)}
                </p>
              )}
            </div>
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full mb-1.5 ${
                product.stock > 0 ? "bg-olive" : "bg-error"
              }`}
              title={product.stock > 0 ? "In stock" : "Out of stock"}
            />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/products/${product.slug}`}
      onClick={onNavigate}
      className="group flex w-full items-center gap-3 overflow-hidden rounded-[12px] border border-border bg-surface p-2.5 transition-all duration-200 hover:border-charcoal/45"
    >
      <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-[8px] bg-ivory-soft">
        {imgUrl && !imgFailed ? (
          <img
            src={imgUrl}
            alt={product.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            <ImageOff size={15} />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.58rem] font-medium uppercase tracking-[0.12em] text-olive">
          {product.brand}
        </p>
        <p className="truncate text-[0.84rem] font-medium text-charcoal group-hover:text-olive">
          {product.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="text-[0.84rem] font-semibold text-charcoal tabular-nums">
            {formatINR(product.salePrice)}
          </span>
          {hasDiscount && (
            <span className="text-[0.7rem] text-muted line-through tabular-nums">
              {formatINR(product.price)}
            </span>
          )}
          <span
            className={`text-[0.68rem] font-medium ${
              product.stock > 0 ? "text-olive" : "text-error"
            }`}
          >
            {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
          </span>
        </div>
      </div>
      <ArrowUpRight
        size={15}
        className="mr-1 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-charcoal"
      />
    </Link>
  );
}

/**
 * Elevated Rufus-style ShopSmart AI shopping concierge.
 * Grounds answers strictly in live MongoDB product, variant, order & policy data.
 */
export function ShopSmartAssistant() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const productMatch = pathname.match(/^\/products\/([^/]+)/);
  const currentProductSlug = productMatch?.[1]
    ? decodeURIComponent(productMatch[1])
    : undefined;

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isSending) return;

      const userMsg: ChatMessage = {
        id: makeId(),
        role: "user",
        content: text,
      };

      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsSending(true);

      try {
        const { data } = await api.post<AiApiResponse>("/ai/chat", {
          message: text,
          history: historyPayload,
          currentProductSlug,
        });

        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "assistant",
            content: data.reply,
            products: data.products,
            quickReplies: data.quickReplies,
            requiresLogin: data.requiresLogin,
            mode: data.mode,
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "assistant",
            content: extractApiError(err),
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [currentProductSlug, isSending, messages],
  );

  // Listen for "Ask AI about this item" button events on ProductDetail pages.
  useEffect(() => {
    const onOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<{ prompt?: string }>;
      setIsOpen(true);
      if (custom.detail?.prompt) {
        void sendMessage(custom.detail.prompt);
      }
    };
    window.addEventListener("shopsmart:open-ai", onOpenEvent);
    return () => window.removeEventListener("shopsmart:open-ai", onOpenEvent);
  }, [sendMessage]);

  // Lock background page scroll (desktop + mobile) & support Escape to close.
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const focusId = window.setTimeout(() => inputRef.current?.focus(), 200);
    return () => {
      window.clearTimeout(focusId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  // Scroll smoothly to newest message or typing indicator.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleCopy = (id: string, text: string) => {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1500);
    });
  };

  const handleProductNavigate = () => {
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const starterCards = currentProductSlug ? PRODUCT_STARTERS : DEFAULT_STARTERS;

  return (
    <>
      {/* Floating Editorial AI Launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.24, ease: MOTION_EASE.editorial }}
            onClick={() => setIsOpen(true)}
            aria-label="Open ShopSmart AI shopping assistant"
            className="group fixed right-4 bottom-4 z-40 inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-ivory/15 bg-charcoal px-4 text-[0.76rem] font-medium tracking-[0.06em] text-ivory shadow-[0_14px_34px_-12px_rgba(32,34,31,0.65)] transition-colors duration-250 hover:bg-olive sm:right-6 sm:bottom-6 sm:px-5"
          >
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-olive/90 text-ivory transition-colors group-hover:bg-ivory group-hover:text-olive">
              <Sparkles size={13} strokeWidth={1.9} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#10b981] ring-2 ring-charcoal group-hover:ring-olive"
              />
            </span>
            <span className="hidden sm:inline">ShopSmart AI</span>
            <span className="sm:hidden">Ask AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Slide-Over Drawer (desktop panel / mobile rounded bottom sheet) */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch"
            role="dialog"
            aria-modal="true"
            aria-label="ShopSmart AI shopping assistant"
          >
            <motion.button
              type="button"
              aria-label="Close AI assistant backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 cursor-pointer bg-charcoal/50 backdrop-blur-[2px]"
            />

            <motion.div
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              initial={{ y: "100%", opacity: 0.85 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0.85 }}
              transition={{ duration: 0.32, ease: MOTION_EASE.editorial }}
              className="relative z-10 flex h-[90svh] w-full flex-col overflow-hidden rounded-t-[20px] border-t border-border bg-ivory shadow-[0_-18px_50px_-18px_rgba(0,0,0,0.4)] sm:h-svh sm:w-[420px] sm:rounded-none sm:border-t-0 sm:border-l sm:shadow-2xl"
            >
              {/* Mobile sheet handle */}
              <div className="flex justify-center bg-charcoal pt-2 pb-0 sm:hidden">
                <span className="h-1 w-10 rounded-full bg-ivory/25" aria-hidden="true" />
              </div>

              {/* Refined Charcoal Header */}
              <div className="flex items-center justify-between border-b border-olive/40 bg-charcoal px-4 py-3.5 text-ivory sm:px-5 sm:py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-olive text-ivory ring-1 ring-ivory/15">
                    <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-[#10b981] ring-2 ring-charcoal"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-display text-[1rem] font-semibold leading-tight">
                        ShopSmart AI
                      </p>
                      <span className="rounded-full bg-ivory/12 px-1.5 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.12em] text-ivory/80">
                        Live
                      </span>
                    </div>
                    <p className="truncate text-[0.7rem] text-ivory/65">
                      {currentProductSlug
                        ? "Product guide · live sizes & stock"
                        : "Personal style & order assistant"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMessages([])}
                      title="Start new chat"
                      aria-label="Clear chat"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ivory/70 transition-colors hover:bg-ivory/10 hover:text-ivory"
                    >
                      <RotateCcw size={14} strokeWidth={1.8} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close ShopSmart AI"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ivory/75 transition-colors hover:bg-ivory/10 hover:text-ivory"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Conversation Body — data-lenis-prevent stops Lenis from stealing scroll */}
              <div
                data-lenis-prevent
                data-lenis-prevent-wheel
                data-lenis-prevent-touch
                className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5"
              >
                {messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: MOTION_EASE.editorial }}
                    className="space-y-5"
                  >
                    <div className="rounded-[14px] border border-border bg-surface p-5">
                      <p className="editorial-label text-[0.58rem] text-olive">
                        {currentProductSlug ? "Item Concierge" : "Your Style Guide"}
                      </p>
                      <h2 className="mt-1.5 font-display text-[1.28rem] font-semibold leading-tight text-charcoal">
                        {currentProductSlug
                          ? "Questions about this piece?"
                          : "What are you looking for today?"}
                      </h2>
                      <p className="mt-1.5 text-[0.82rem] leading-[1.6] text-muted">
                        Find outfits by budget, colour, or size — or check live
                        stock, delivery charges, and recent orders.
                      </p>
                    </div>

                    <div>
                      <p className="editorial-label mb-2.5 text-[0.58rem] text-muted">
                        Quick Actions
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {starterCards.map(({ label, prompt, icon: Icon }) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendMessage(prompt)}
                            className="group flex cursor-pointer flex-col items-start rounded-[12px] border border-border bg-surface p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-charcoal/45"
                          >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ivory text-olive transition-colors group-hover:bg-olive group-hover:text-ivory">
                              <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
                            </span>
                            <span className="mt-2.5 text-[0.78rem] font-semibold text-charcoal">
                              {label}
                            </span>
                            <span className="mt-0.5 line-clamp-2 text-[0.7rem] leading-snug text-muted">
                              {prompt}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const hasCarousel = Boolean(msg.products && msg.products.length > 1);

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, ease: MOTION_EASE.editorial }}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`flex max-w-[94%] items-start gap-2.5 ${
                          isUser ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        {!isUser && (
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-olive text-ivory"
                          >
                            <Sparkles size={12} strokeWidth={1.8} />
                          </span>
                        )}

                        <div
                          className={`rounded-[14px] px-3.5 py-2.5 text-[0.84rem] leading-[1.6] ${
                            isUser
                              ? "rounded-tr-[4px] bg-charcoal text-ivory"
                              : "rounded-tl-[4px] border border-border bg-surface text-charcoal"
                          }`}
                        >
                          {isUser
                            ? msg.content
                            : renderFormattedReply(msg.content)}

                          {!isUser && (
                            <div className="mt-2 flex items-center justify-between gap-3 border-t border-border/60 pt-1.5 text-[0.62rem] text-muted">
                              <span className="uppercase tracking-[0.1em]">
                                {msg.mode === "gemini"
                                  ? "ShopSmart AI · Live DB"
                                  : msg.mode === "fallback"
                                    ? "Quick DB Match"
                                    : "Notice"}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.content)}
                                aria-label="Copy reply"
                                className="inline-flex cursor-pointer items-center gap-1 hover:text-charcoal"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check size={11} className="text-olive" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy size={11} />
                                    Copy
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {msg.requiresLogin && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            navigate("/login", { state: { from: pathname } });
                          }}
                          className="mt-2 ml-8.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-charcoal px-4 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.08em] text-ivory transition-colors hover:bg-olive"
                        >
                          Sign In to View Orders
                          <ArrowUpRight size={12} />
                        </button>
                      )}

                      {/* Real Clickable Product Cards (horizontal snap carousel for 2+, full card for 1) */}
                      {msg.products && msg.products.length > 0 && (
                        <div className="mt-2.5 w-full pl-8.5">
                          {hasCarousel ? (
                            <div
                              data-lenis-prevent
                              data-lenis-prevent-wheel
                              data-lenis-prevent-touch
                              className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1"
                            >
                              {msg.products.map((product) => (
                                <ChatProductCard
                                  key={product.id}
                                  product={product}
                                  compact
                                  onNavigate={handleProductNavigate}
                                />
                              ))}
                            </div>
                          ) : (
                            <ChatProductCard
                              product={msg.products[0]!}
                              compact={false}
                              onNavigate={handleProductNavigate}
                            />
                          )}
                        </div>
                      )}

                      {/* Follow-up Suggestion Chips */}
                      {msg.quickReplies && msg.quickReplies.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 pl-8.5">
                          {msg.quickReplies.map((reply) => (
                            <button
                              key={reply}
                              type="button"
                              disabled={isSending}
                              onClick={() => void sendMessage(reply)}
                              className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1 text-[0.72rem] text-charcoal transition-colors hover:border-olive hover:bg-olive hover:text-ivory disabled:opacity-50"
                            >
                              {reply}
                            </button>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {isSending && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-olive text-ivory"
                    >
                      <Sparkles size={12} strokeWidth={1.8} />
                    </span>
                    <div className="flex items-center gap-2 rounded-[14px] rounded-tl-[4px] border border-border bg-surface px-3.5 py-3">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-olive [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-olive [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-olive" />
                      <span className="ml-1 text-[0.74rem] text-muted">
                        Checking live catalog...
                      </span>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Sticky Composer */}
              <div className="border-t border-border bg-surface px-3.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 rounded-full border border-border bg-ivory/65 py-1.5 pr-1.5 pl-4 transition-colors focus-within:border-olive focus-within:bg-surface"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    maxLength={500}
                    disabled={isSending}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask for outfits, sizes, price or orders..."
                    aria-label="Ask ShopSmart AI"
                    className="min-w-0 flex-1 bg-transparent text-[0.86rem] text-charcoal placeholder:text-muted/70 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-charcoal text-ivory transition-colors hover:bg-olive disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send size={15} strokeWidth={1.75} />
                  </button>
                </form>
                <p className="mt-1.5 text-center text-[0.64rem] text-muted/85">
                  Answers use live ShopSmart prices, stock &amp; order status.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
