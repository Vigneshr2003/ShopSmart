/**
 * Editorial ivory-toned skeleton loaders matched to the exact dimensions
 * of real ShopSmart cards, galleries, directories, and cart rows to prevent CLS.
 */

export function SkeletonBlock({ className = "" }: { readonly className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col">
      <SkeletonBlock className="aspect-[4/5] w-full" />
      <div className="mt-2.5 flex flex-1 flex-col gap-1.5">
        <SkeletonBlock className="h-2.5 w-16" />
        <SkeletonBlock className="h-3.5 w-4/5" />
        <div className="mt-0.5 flex items-center gap-2">
          <SkeletonBlock className="h-3.5 w-14" />
          <SkeletonBlock className="h-3 w-10" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 8,
  className = "grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5",
}: {
  readonly count?: number;
  readonly className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className={className}
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function CategoryDirectorySkeleton({
  count = 6,
}: {
  readonly count?: number;
}) {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="space-y-8"
    >
      <div>
        <div className="mb-4 flex items-end justify-between border-b border-border pb-3">
          <div className="space-y-1.5">
            <SkeletonBlock className="h-2.5 w-24" />
            <SkeletonBlock className="h-6 w-40" />
          </div>
          <div className="hidden gap-2 sm:flex">
            <SkeletonBlock className="h-7 w-24" />
            <SkeletonBlock className="h-7 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="border border-border bg-surface">
              <SkeletonBlock className="aspect-[4/5] w-full" />
              <div className="space-y-1.5 px-3 py-2.5">
                <SkeletonBlock className="h-2.5 w-14" />
                <SkeletonBlock className="h-3.5 w-20" />
                <SkeletonBlock className="h-2.5 w-12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
    >
      <div className="flex flex-col-reverse gap-3 sm:flex-row lg:col-span-6">
        <div className="flex shrink-0 gap-2.5 sm:w-20 sm:flex-col">
          {Array.from({ length: 3 }).map((_, idx) => (
            <SkeletonBlock
              key={idx}
              className="aspect-[4/5] w-16 shrink-0 sm:w-full"
            />
          ))}
        </div>
        <SkeletonBlock className="aspect-[4/5] max-h-[560px] flex-1" />
      </div>

      <div className="max-w-lg space-y-4 lg:col-span-6 lg:pl-4">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-3.5 w-10" />
        </div>
        <SkeletonBlock className="h-8 w-4/5" />
        <div className="flex items-baseline gap-2.5">
          <SkeletonBlock className="h-7 w-24" />
          <SkeletonBlock className="h-4 w-16" />
        </div>
        <div className="space-y-2 pt-2">
          <SkeletonBlock className="h-3.5 w-full" />
          <SkeletonBlock className="h-3.5 w-11/12" />
          <SkeletonBlock className="h-3.5 w-2/3" />
        </div>
        <SkeletonBlock className="h-4 w-36" />
        <div className="space-y-2 pt-2">
          <SkeletonBlock className="h-3 w-14" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <SkeletonBlock key={idx} className="h-9 w-16" />
            ))}
          </div>
        </div>
        <div className="space-y-2 pt-1">
          <SkeletonBlock className="h-3 w-12" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <SkeletonBlock key={idx} className="h-10 w-11" />
            ))}
          </div>
        </div>
        <div className="flex gap-2.5 pt-3">
          <SkeletonBlock className="h-11 flex-1" />
          <SkeletonBlock className="h-11 w-11" />
        </div>
      </div>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading shopping bag"
      className="grid grid-cols-1 gap-8 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-8">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="flex gap-4 border border-border bg-surface p-4"
          >
            <SkeletonBlock className="aspect-[4/5] w-20 shrink-0 sm:w-24" />
            <div className="flex flex-1 flex-col justify-between gap-3">
              <div className="space-y-2">
                <SkeletonBlock className="h-2.5 w-20" />
                <SkeletonBlock className="h-4 w-3/5" />
                <SkeletonBlock className="h-3 w-36" />
              </div>
              <div className="flex items-center justify-between">
                <SkeletonBlock className="h-9 w-28" />
                <SkeletonBlock className="h-5 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="lg:col-span-4">
        <div className="space-y-4 border border-border bg-surface p-6">
          <SkeletonBlock className="h-5 w-32" />
          <div className="space-y-2.5 border-y border-border py-4">
            <div className="flex justify-between">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-3.5 w-16" />
            </div>
            <div className="flex justify-between">
              <SkeletonBlock className="h-3.5 w-20" />
              <SkeletonBlock className="h-3.5 w-14" />
            </div>
          </div>
          <div className="flex justify-between">
            <SkeletonBlock className="h-5 w-20" />
            <SkeletonBlock className="h-5 w-20" />
          </div>
          <SkeletonBlock className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading checkout"
      className="grid grid-cols-1 gap-8 lg:grid-cols-12"
    >
      <div className="space-y-6 lg:col-span-7">
        <div className="space-y-3 border border-border bg-surface p-5">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-24 w-full" />
        </div>
        <div className="space-y-3 border border-border bg-surface p-5">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
        </div>
      </div>
      <div className="lg:col-span-5">
        <div className="space-y-4 border border-border bg-surface p-6">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
          <div className="space-y-2 border-y border-border py-4">
            <SkeletonBlock className="h-3.5 w-full" />
            <SkeletonBlock className="h-3.5 w-full" />
            <SkeletonBlock className="h-3.5 w-2/3" />
          </div>
          <SkeletonBlock className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div role="status" aria-label="Loading orders" className="space-y-4">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <SkeletonBlock className="h-4 w-44" />
            <SkeletonBlock className="h-6 w-24" />
          </div>
          <div className="mt-4 flex gap-3">
            <SkeletonBlock className="aspect-[4/5] w-16" />
            <SkeletonBlock className="aspect-[4/5] w-16" />
            <div className="flex-1 space-y-2 py-1">
              <SkeletonBlock className="h-3.5 w-48" />
              <SkeletonBlock className="h-3 w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
