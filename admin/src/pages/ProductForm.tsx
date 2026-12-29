import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, extractApiError, resolveImageUrl } from "../lib/api";
import { CATEGORY_SUBCATEGORIES } from "../types/admin.types";
import type {
  Product,
  ProductCategory,
  ProductGender,
  ProductSubcategory,
  ProductVariant,
} from "../types/admin.types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [sku, setSku] = useState("");
  const [slug, setSlug] = useState("");
  const [brand, setBrand] = useState("ShopSmart Studio");
  const [description, setDescription] = useState("");
  const [gender, setGender] = useState<ProductGender>("men");
  const [category, setCategory] = useState<ProductCategory>("clothing");
  const [subcategory, setSubcategory] = useState<ProductSubcategory>("shirts");
  const [price, setPrice] = useState("1499");
  const [discountPercentage, setDiscountPercentage] = useState("0");
  const [thumbnail, setThumbnail] = useState("");
  const [extraImages, setExtraImages] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [variants, setVariants] = useState<ProductVariant[]>([
    { sku: "", color: "Black", size: "M", stock: 5 },
  ]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api
      .get<{ product: Product }>(`/admin/products/${id}`)
      .then(({ data }) => {
        if (!active) return;
        const p = data.product;
        setTitle(p.title);
        setSku(p.sku);
        setSlug(p.slug);
        setBrand(p.brand);
        setDescription(p.description);
        setGender(p.gender);
        setCategory(p.category);
        setSubcategory(p.subcategory);
        setPrice(String(p.price));
        setDiscountPercentage(String(p.discountPercentage));
        setThumbnail(p.thumbnail);
        setExtraImages(p.images.filter((url) => url !== p.thumbnail).join("\n"));
        setIsFeatured(p.isFeatured);
        setIsTrending(p.isTrending);
        setIsNewArrival(p.isNewArrival);
        setIsActive(p.isActive);
        setVariants(
          p.variants.length > 0
            ? p.variants
            : [{ sku: `${p.sku}-DEF`, color: null, size: null, stock: p.stock }],
        );
      })
      .catch((err: unknown) => {
        if (active) setError(extractApiError(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    const allowed = CATEGORY_SUBCATEGORIES[nextCategory];
    if (!allowed.includes(subcategory)) {
      setSubcategory(allowed[0]!);
    }
  };

  const addVariantRow = () => {
    const idx = variants.length + 1;
    setVariants((prev) => [
      ...prev,
      {
        sku: sku ? `${sku}-V${idx}` : "",
        color: "",
        size: "",
        stock: 0,
      },
    ]);
  };

  const updateVariantRow = (index: number, patch: Partial<ProductVariant>) => {
    setVariants((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const removeVariantRow = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const parsedImages = [
      thumbnail.trim(),
      ...extraImages
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    ].filter(Boolean);

    const payload = {
      title: title.trim(),
      sku: sku.trim(),
      slug: (slug.trim() || slugify(title)).toLowerCase(),
      brand: brand.trim(),
      description: description.trim(),
      gender,
      category,
      subcategory,
      price: Number.parseInt(price, 10) || 0,
      discountPercentage: Number(discountPercentage) || 0,
      thumbnail: thumbnail.trim(),
      images: Array.from(new Set(parsedImages)),
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku.trim(),
        color: v.color?.trim() ? v.color.trim() : null,
        size: v.size?.trim() ? v.size.trim() : null,
        stock: Number.parseInt(String(v.stock), 10) || 0,
      })),
      isFeatured,
      isTrending,
      isNewArrival,
      isActive,
    };

    setIsSaving(true);
    try {
      if (isEdit && id) {
        await api.patch(`/admin/products/${id}`, payload);
      } else {
        await api.post("/admin/products", payload);
      }
      navigate("/products");
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSaving(false);
    }
  };

  const totalVariantStock = variants.reduce(
    (sum, v) => sum + (Number.parseInt(String(v.stock), 10) || 0),
    0,
  );

  if (isLoading) {
    return <div className="skeleton-shimmer h-96 border border-border" />;
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            to="/products"
            className="mb-2 inline-flex items-center gap-1.5 text-[0.76rem] text-muted hover:text-charcoal"
          >
            <ArrowLeft size={14} /> Back to Products
          </Link>
          <h1 className="text-[1.65rem] font-semibold text-charcoal">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 bg-charcoal px-5 text-[0.76rem] font-medium uppercase tracking-[0.1em] text-ivory hover:bg-olive disabled:opacity-60 sm:w-auto"
        >
          {isSaving && <Loader2 size={14} className="animate-spin" />}
          {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
        </button>
      </div>

      {error && (
        <p role="alert" className="border-l-2 border-error bg-error/8 px-4 py-3 text-[0.84rem] text-error">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Main Product Info */}
        <div className="space-y-4 border border-border bg-surface p-5 xl:col-span-8">
          <h2 className="text-[1.05rem] font-semibold text-charcoal">
            Product Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-caps mb-1 block text-muted">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!isEdit && !slug) {
                    setSlug(slugify(e.target.value));
                  }
                }}
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">Base SKU</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SS-MSH-101"
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">Slug</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="relaxed-linen-shirt"
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">Brand</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">Department</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as ProductGender)}
                className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">Category</label>
              <select
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as ProductCategory)
                }
                className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              >
                <option value="clothing">Clothing</option>
                <option value="footwear">Footwear</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">Subcategory</label>
              <select
                value={subcategory}
                onChange={(e) =>
                  setSubcategory(e.target.value as ProductSubcategory)
                }
                className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              >
                {CATEGORY_SUBCATEGORIES[category].map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">
                List Price (INR)
              </label>
              <input
                type="number"
                required
                min={0}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="label-caps mb-1 block text-muted">
                Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label-caps mb-1 block text-muted">
                Description
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-border px-3 py-2 text-[0.88rem] focus:border-olive focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Media & Flags */}
        <div className="space-y-4 border border-border bg-surface p-5 xl:col-span-4">
          <h2 className="text-[1.05rem] font-semibold text-charcoal">
            Images &amp; Visibility
          </h2>

          <div>
            <label className="label-caps mb-1 block text-muted">
              Primary Thumbnail URL
            </label>
            <input
              type="text"
              required
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://... or /uploads/shopsmart-seed/..."
              className="w-full border border-border px-3 py-2 text-[0.82rem] focus:border-olive focus:outline-none"
            />
          </div>

          {thumbnail && (
            <div className="aspect-[4/5] w-28 overflow-hidden border border-border bg-ivory-soft">
              <img
                src={resolveImageUrl(thumbnail)}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div>
            <label className="label-caps mb-1 block text-muted">
              Additional Image URLs (one per line)
            </label>
            <textarea
              rows={3}
              value={extraImages}
              onChange={(e) => setExtraImages(e.target.value)}
              placeholder="https://..."
              className="w-full border border-border px-3 py-2 text-[0.82rem] focus:border-olive focus:outline-none"
            />
          </div>

          <div className="space-y-2 border-t border-border pt-4 text-[0.84rem]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-olive"
              />
              Active (visible on storefront)
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="accent-olive"
              />
              New Arrival
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-olive"
              />
              Featured (Best Sellers)
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isTrending}
                onChange={(e) => setIsTrending(e.target.checked)}
                className="accent-olive"
              />
              Trending
            </label>
          </div>
        </div>
      </div>

      {/* Variant Inventory Matrix Editor */}
      <div className="border border-border bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[1.05rem] font-semibold text-charcoal">
              Variant Inventory ({variants.length} variants · Total Stock:{" "}
              {totalVariantStock})
            </h2>
            <p className="text-[0.76rem] text-muted">
              Leave colour or size blank for single-variant or sizeless accessories.
            </p>
          </div>
          <button
            type="button"
            onClick={addVariantRow}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal px-3 py-1.5 text-[0.72rem] font-medium uppercase tracking-[0.1em] hover:bg-charcoal hover:text-ivory"
          >
            <Plus size={13} /> Add Variant
          </button>
        </div>

        {/* Mobile Variant Cards */}
        <div className="space-y-3 md:hidden">
          {variants.map((variant, index) => (
            <div
              key={variant.id ?? `new-m-${index}`}
              className="space-y-2.5 border border-border bg-ivory/35 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="label-caps text-muted">Variant #{index + 1}</span>
                <button
                  type="button"
                  disabled={variants.length <= 1}
                  onClick={() => removeVariantRow(index)}
                  aria-label="Remove variant"
                  className="inline-flex cursor-pointer items-center gap-1 text-[0.72rem] text-error disabled:opacity-35"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
              <div>
                <label className="label-caps mb-1 block text-muted">Variant SKU</label>
                <input
                  type="text"
                  required
                  value={variant.sku}
                  onChange={(e) =>
                    updateVariantRow(index, { sku: e.target.value })
                  }
                  placeholder="SS-MSH-101-BLK-M"
                  className="w-full border border-border bg-surface px-2.5 py-2 text-[0.82rem] focus:border-olive focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="label-caps mb-1 block text-muted">Colour</label>
                  <input
                    type="text"
                    value={variant.color ?? ""}
                    onChange={(e) =>
                      updateVariantRow(index, { color: e.target.value || null })
                    }
                    placeholder="Black"
                    className="w-full border border-border bg-surface px-2 py-2 text-[0.8rem] focus:border-olive focus:outline-none"
                  />
                </div>
                <div>
                  <label className="label-caps mb-1 block text-muted">Size</label>
                  <input
                    type="text"
                    value={variant.size ?? ""}
                    onChange={(e) =>
                      updateVariantRow(index, { size: e.target.value || null })
                    }
                    placeholder="M"
                    className="w-full border border-border bg-surface px-2 py-2 text-[0.8rem] focus:border-olive focus:outline-none"
                  />
                </div>
                <div>
                  <label className="label-caps mb-1 block text-muted">Stock</label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={variant.stock}
                    onChange={(e) =>
                      updateVariantRow(index, {
                        stock: Math.max(0, Number.parseInt(e.target.value, 10) || 0),
                      })
                    }
                    className="w-full border border-border bg-surface px-2 py-2 text-[0.8rem] tabular-nums focus:border-olive focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Variant Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-left text-[0.82rem]">
            <thead className="border-b border-border text-[0.62rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="py-2 pr-3 font-semibold">Variant SKU</th>
                <th className="py-2 pr-3 font-semibold">Colour</th>
                <th className="py-2 pr-3 font-semibold">Size</th>
                <th className="py-2 pr-3 font-semibold">Stock</th>
                <th className="py-2 text-right font-semibold">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {variants.map((variant, index) => (
                <tr key={variant.id ?? `new-${index}`}>
                  <td className="py-2.5 pr-3">
                    <input
                      type="text"
                      required
                      value={variant.sku}
                      onChange={(e) =>
                        updateVariantRow(index, { sku: e.target.value })
                      }
                      placeholder="SS-MSH-101-BLK-M"
                      className="w-full border border-border px-2.5 py-1.5 text-[0.82rem] focus:border-olive focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <input
                      type="text"
                      value={variant.color ?? ""}
                      onChange={(e) =>
                        updateVariantRow(index, { color: e.target.value || null })
                      }
                      placeholder="Black"
                      className="w-full border border-border px-2.5 py-1.5 text-[0.82rem] focus:border-olive focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <input
                      type="text"
                      value={variant.size ?? ""}
                      onChange={(e) =>
                        updateVariantRow(index, { size: e.target.value || null })
                      }
                      placeholder="M / One Size"
                      className="w-full border border-border px-2.5 py-1.5 text-[0.82rem] focus:border-olive focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={variant.stock}
                      onChange={(e) =>
                        updateVariantRow(index, {
                          stock: Math.max(0, Number.parseInt(e.target.value, 10) || 0),
                        })
                      }
                      className="w-24 border border-border px-2.5 py-1.5 text-[0.82rem] tabular-nums focus:border-olive focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      disabled={variants.length <= 1}
                      onClick={() => removeVariantRow(index)}
                      aria-label="Remove variant"
                      className="cursor-pointer p-1.5 text-muted hover:text-error disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}
