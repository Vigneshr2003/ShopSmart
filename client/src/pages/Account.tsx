import { useEffect, useState } from "react";
import { ArrowRight, Heart, LogOut, Package, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import type { Address } from "../types/address.types";
import { AddressManager } from "../components/checkout/AddressManager";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { SkeletonBlock } from "../components/common/Skeleton";

export function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get<{ addresses: Address[] }>("/addresses")
      .then(({ data }) => {
        if (active) setAddresses(data.addresses);
      })
      .catch(() => {
        if (active) setAddresses([]);
      })
      .finally(() => {
        if (active) setIsLoadingAddresses(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    void logout().then(() => navigate("/"));
  };

  return (
    <>
      <PageHero
        eyebrow="My Account"
        title={user ? `Hello, ${user.name}.` : "My Account"}
        description="Manage your profile, saved delivery addresses, orders, and wishlist items."
        meta={user?.email}
      />

      <section className="bg-ivory py-8 sm:py-12 lg:rounded-b-[32px]">
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Profile Summary */}
            <div className="border border-border bg-surface p-6">
              <User size={20} strokeWidth={1.5} className="text-olive" />
              <h2 className="mt-4 font-display text-[1.35rem] font-semibold text-charcoal">
                Profile Details
              </h2>
              <dl className="mt-4 space-y-2.5 text-[0.88rem]">
                <div>
                  <dt className="editorial-label text-[0.6rem] text-muted">
                    Name
                  </dt>
                  <dd className="mt-0.5 font-medium text-charcoal">
                    {user?.name ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="editorial-label text-[0.6rem] text-muted">
                    Email
                  </dt>
                  <dd className="mt-0.5 font-medium text-charcoal">
                    {user?.email ?? "—"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Orders Shortcut */}
            <Link
              to="/orders"
              className="group flex flex-col justify-between border border-border bg-surface p-6 transition-colors hover:border-olive"
            >
              <div>
                <Package size={20} strokeWidth={1.5} className="text-olive" />
                <h2 className="mt-4 font-display text-[1.35rem] font-semibold text-charcoal group-hover:text-olive">
                  Orders
                </h2>
                <p className="mt-1.5 text-[0.88rem] leading-[1.6] text-muted">
                  View your order history, dispatch updates, and returns.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[0.8rem] font-medium uppercase tracking-[0.08em] text-charcoal group-hover:text-olive">
                View Orders
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>

            {/* Wishlist Shortcut */}
            <Link
              to="/wishlist"
              className="group flex flex-col justify-between border border-border bg-surface p-6 transition-colors hover:border-olive"
            >
              <div>
                <Heart size={20} strokeWidth={1.5} className="text-olive" />
                <h2 className="mt-4 font-display text-[1.35rem] font-semibold text-charcoal group-hover:text-olive">
                  Wishlist
                </h2>
                <p className="mt-1.5 text-[0.88rem] leading-[1.6] text-muted">
                  Revisit styles you saved across menswear and womenswear.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[0.8rem] font-medium uppercase tracking-[0.08em] text-charcoal group-hover:text-olive">
                View Wishlist
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          </div>

          {/* Saved Delivery Addresses */}
          <div className="mt-8 border border-border bg-surface p-5 sm:p-6">
            {isLoadingAddresses ? (
              <div className="space-y-3">
                <SkeletonBlock className="h-6 w-40" />
                <SkeletonBlock className="h-24 w-full" />
              </div>
            ) : (
              <AddressManager
                addresses={addresses}
                onAddressesChange={setAddresses}
              />
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <Button to="/search" variant="outline" showArrow>
              Continue Shopping
            </Button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-border bg-surface px-5 text-[0.78rem] font-medium uppercase tracking-[0.09em] text-charcoal transition-colors hover:border-error hover:text-error"
            >
              <LogOut size={15} strokeWidth={1.6} aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </Container>
      </section>
    </>
  );
}
