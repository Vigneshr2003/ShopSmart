import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  LogOut,
  Package,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api, extractApiError } from "../lib/api";
import type { Address } from "../types/address.types";
import { AddressManager } from "../components/checkout/AddressManager";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { SkeletonBlock } from "../components/common/Skeleton";

export function Account() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);

  // Edit profile form
  const [profileName, setProfileName] = useState(user?.name ?? "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    readonly type: "success" | "error";
    readonly text: string;
  } | null>(null);

  // Change password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    readonly type: "success" | "error";
    readonly text: string;
  } | null>(null);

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

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileMsg(null);
    const trimmed = profileName.trim();
    if (trimmed.length < 2) {
      setProfileMsg({
        type: "error",
        text: "Full name must be at least 2 characters.",
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateProfile(trimmed);
      setProfileMsg({ type: "success", text: "Profile name updated." });
    } catch (err) {
      setProfileMsg({ type: "error", text: extractApiError(err) });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMsg(null);
    if (!currentPassword) {
      setPasswordMsg({
        type: "error",
        text: "Please enter your current password.",
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      const msg = await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMsg({ type: "success", text: msg });
    } catch (err) {
      setPasswordMsg({ type: "error", text: extractApiError(err) });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="My Account"
        title={user ? `Hello, ${user.name}.` : "My Account"}
        description="Manage your profile, password, saved delivery addresses, orders, and wishlist items."
        meta={user?.email}
      />

      <section className="bg-ivory py-8 sm:py-12 lg:rounded-b-[32px]">
        <Container>
          {/* Quick Shortcuts */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border border-border bg-surface p-6">
              <User size={20} strokeWidth={1.5} className="text-olive" />
              <h2 className="mt-4 font-display text-[1.3rem] font-semibold text-charcoal">
                Account Overview
              </h2>
              <dl className="mt-4 space-y-2 text-[0.86rem]">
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

            <Link
              to="/orders"
              className="group flex flex-col justify-between border border-border bg-surface p-6 transition-colors hover:border-olive"
            >
              <div>
                <Package size={20} strokeWidth={1.5} className="text-olive" />
                <h2 className="mt-4 font-display text-[1.3rem] font-semibold text-charcoal group-hover:text-olive">
                  Orders
                </h2>
                <p className="mt-1.5 text-[0.86rem] leading-[1.6] text-muted">
                  View your order history, dispatch updates, and returns.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-charcoal group-hover:text-olive">
                View Orders
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>

            <Link
              to="/wishlist"
              className="group flex flex-col justify-between border border-border bg-surface p-6 transition-colors hover:border-olive"
            >
              <div>
                <Heart size={20} strokeWidth={1.5} className="text-olive" />
                <h2 className="mt-4 font-display text-[1.3rem] font-semibold text-charcoal group-hover:text-olive">
                  Wishlist
                </h2>
                <p className="mt-1.5 text-[0.86rem] leading-[1.6] text-muted">
                  Revisit styles you saved across menswear and womenswear.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-charcoal group-hover:text-olive">
                View Wishlist
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          </div>

          {/* Edit Profile & Change Password */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={(e) => void handleProfileSubmit(e)}
              className="space-y-4 border border-border bg-surface p-5 sm:p-6"
              noValidate
            >
              <div className="flex items-center gap-2">
                <User size={17} strokeWidth={1.6} className="text-olive" />
                <h2 className="font-display text-[1.15rem] font-semibold text-charcoal">
                  Edit Profile
                </h2>
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="editorial-label mb-1 block text-[0.6rem] text-muted"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full border border-border bg-ivory/40 px-3 py-2 text-[0.9rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="editorial-label mb-1 block text-[0.6rem] text-muted"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email ?? ""}
                  disabled
                  className="w-full cursor-not-allowed border border-border bg-ivory-soft px-3 py-2 text-[0.9rem] text-muted"
                />
              </div>

              {profileMsg && (
                <p
                  role={profileMsg.type === "error" ? "alert" : "status"}
                  className={`border-l-2 px-3 py-2 text-[0.8rem] ${
                    profileMsg.type === "error"
                      ? "border-error bg-error/8 text-error"
                      : "border-olive bg-ivory/70 text-charcoal"
                  }`}
                >
                  {profileMsg.text}
                </p>
              )}

              <Button type="submit" variant="primary" loading={isSavingProfile}>
                {isSavingProfile ? "Saving..." : "Save Profile"}
              </Button>
            </form>

            <form
              onSubmit={(e) => void handlePasswordSubmit(e)}
              className="space-y-4 border border-border bg-surface p-5 sm:p-6"
              noValidate
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound size={17} strokeWidth={1.6} className="text-olive" />
                  <h2 className="font-display text-[1.15rem] font-semibold text-charcoal">
                    Change Password
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[0.72rem] text-muted hover:text-charcoal"
                >
                  {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showPasswords ? "Hide" : "Show"}
                </button>
              </div>

              <div>
                <label
                  htmlFor="current-password"
                  className="editorial-label mb-1 block text-[0.6rem] text-muted"
                >
                  Current Password
                </label>
                <input
                  id="current-password"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full border border-border bg-ivory/40 px-3 py-2 text-[0.9rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="editorial-label mb-1 block text-[0.6rem] text-muted"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-border bg-ivory/40 px-3 py-2 text-[0.9rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              {passwordMsg && (
                <p
                  role={passwordMsg.type === "error" ? "alert" : "status"}
                  className={`border-l-2 px-3 py-2 text-[0.8rem] ${
                    passwordMsg.type === "error"
                      ? "border-error bg-error/8 text-error"
                      : "border-olive bg-ivory/70 text-charcoal"
                  }`}
                >
                  {passwordMsg.text}
                </p>
              )}

              <Button type="submit" variant="primary" loading={isSavingPassword}>
                {isSavingPassword ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </div>

          {/* Saved Delivery Addresses */}
          <div className="mt-6 border border-border bg-surface p-5 sm:p-6">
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
