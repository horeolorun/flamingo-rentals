
"use client";

import {
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import {
  useRouter,
} from "next/navigation";

import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
} from "lucide-react";

import {
  vendorSegments,
} from "@/app/data/vendorSegments";

const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

type AccountType =
  | "CUSTOMER"
  | "VENDOR";

export default function SignupPage() {
  const router = useRouter();

  const [
    accountType,
    setAccountType,
  ] = useState<AccountType>("CUSTOMER");

  const [
    fullName,
    setFullName,
  ] = useState("");

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    phone,
    setPhone,
  ] = useState("");

  const [
    state,
    setState,
  ] = useState("");

  const [
    city,
    setCity,
  ] = useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [
    selectedSegments,
    setSelectedSegments,
  ] = useState<string[]>([]);

  const [
    termsAccepted,
    setTermsAccepted,
  ] = useState(false);

  const [
    isTermsExpanded,
    setIsTermsExpanded,
  ] = useState(false);

  const [
    hasScrolledTermsToBottom,
    setHasScrolledTermsToBottom,
  ] = useState(false);

  const termsScrollRef = useRef<HTMLDivElement | null>(null);

  const [
    marketingEmailsOptIn,
    setMarketingEmailsOptIn,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  useEffect(() => {
    if (!isTermsExpanded) {
      return;
    }

    const container = termsScrollRef.current;

    if (!container) {
      return;
    }

    container.scrollTop = 0;

    const frameId = window.requestAnimationFrame(() => {
      if (container.scrollHeight <= container.clientHeight + 8) {
        setHasScrolledTermsToBottom(true);
      }
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [isTermsExpanded]);

  function openTermsView() {
    setHasScrolledTermsToBottom(termsAccepted);
    setIsTermsExpanded(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleTermsScroll() {
    const container = termsScrollRef.current;

    if (!container || hasScrolledTermsToBottom) {
      return;
    }

    const reachedBottom =
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - 8;

    if (reachedBottom) {
      setHasScrolledTermsToBottom(true);
    }
  }

  function handleConfirmTerms() {
    if (!hasScrolledTermsToBottom) {
      return;
    }

    setTermsAccepted(true);
    setIsTermsExpanded(false);
    setError("");
  }

  function toggleSegment(segment: string) {
    setSelectedSegments((current) =>
      current.includes(segment)
        ? current.filter((item) => item !== segment)
        : [...current, segment]
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const cleanName = fullName.trim();

    const cleanEmail = email.trim().toLowerCase();

    const cleanPhone = phone.trim();

    const cleanCity = city.trim();

    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (
      accountType === "VENDOR" &&
      !cleanPhone
    ) {
      setError("Please enter your phone number.");
      return;
    }

    if (
      accountType === "CUSTOMER" &&
      !state
    ) {
      setError("Please select your state.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (
      accountType === "VENDOR" &&
      selectedSegments.length === 0
    ) {
      setError("Please select at least one business segment.");
      return;
    }

    if (!termsAccepted) {
      setError("Please read and accept the Terms & Conditions to create your account.");
      return;
    }

    setIsSubmitting(true);

    try {
      const registerResponse = await fetch(
        "/api/auth/register",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            fullName: cleanName,

            email: cleanEmail,

            phone:
              accountType === "VENDOR"
                ? cleanPhone
                : null,

            state:
              accountType === "CUSTOMER"
                ? state
                : null,

            city:
              accountType === "CUSTOMER"
                ? cleanCity || null
                : null,

            password,

            role: accountType,

            segments:
              accountType === "VENDOR"
                ? selectedSegments
                : [],

            marketingEmailsOptIn,
          }),
        }
      );

      const registerData = await registerResponse.json();

      if (!registerResponse.ok) {
        setError(
          registerData.message ||
            "Could not create account."
        );
        return;
      }

      const otpResponse = await fetch(
        "/api/auth/send-otp",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: cleanEmail,
          }),
        }
      );

      const otpData = await otpResponse.json();

      if (!otpResponse.ok) {
        setError(
          otpData.message ||
            "Account created, but the verification code could not be sent."
        );
        return;
      }

 const testOtp =
  otpData.testOtp;

if (testOtp) {
  sessionStorage.setItem(
    "flamingoTestOtp",
    testOtp
  );
}

      router.push(
        `/auth/verify?email=${encodeURIComponent(cleanEmail)}`
      );
    } catch (error) {
      console.error("Signup error:", error);

      setError(
        "Something went wrong while creating your account."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100dvh-76px)] bg-[#FFF9FB] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl">

        <div className={isTermsExpanded ? "hidden" : "text-center"}>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
            Join Flamingo
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#29232A] sm:text-4xl">
            Create your account
          </h1>

          <p className="mt-3 text-[#737373]">
            Plan your event or grow your event business.
          </p>
        </div>

        {isTermsExpanded && (
          <section
            aria-label="Terms and Conditions"
            className="flex max-h-[calc(100dvh-112px)] flex-col overflow-hidden rounded-3xl border border-[#F0E3E9] bg-white p-4 shadow-sm sm:block sm:max-h-none sm:overflow-visible sm:p-8"
          >
            <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[#F0E3E9] pb-4 sm:gap-4 sm:pb-5">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FCEBF2] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#B60152]">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Draft Placeholder
                </div>

                <h2 className="mt-2.5 text-2xl font-bold text-[#29232A] sm:mt-3 sm:text-3xl">
                  Terms &amp; Conditions
                </h2>

                <p className="mt-1 text-sm text-[#737373]">
                  Please read through the full terms and scroll to the bottom to agree.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsTermsExpanded(false)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F0E3E9] bg-[#FFF9FB] px-4 py-2.5 text-sm font-semibold text-[#29232A] transition hover:border-[#B60152]/40 hover:text-[#B60152]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Sign Up
              </button>
            </div>

            <div
              ref={termsScrollRef}
              onScroll={handleTermsScroll}
              tabIndex={0}
              className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto rounded-2xl border border-[#F0E3E9] bg-[#FFF9FB] p-4 text-sm leading-7 text-[#4A434A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B60152]/30 sm:mt-6 sm:max-h-[min(55vh,420px)] sm:flex-none sm:p-6"
            >
              <div className="rounded-xl border border-[#F0E3E9] bg-white px-4 py-3 text-xs leading-6 text-[#737373]">
                <span className="font-semibold text-[#29232A]">
                  Draft Notice:
                </span>{" "}
                These Terms &amp; Conditions are a generic draft placeholder provided for platform preview and account onboarding. Final legal terms may be updated prior to commercial launch.
              </div>

              <div>
                <h3 className="text-base font-bold text-[#29232A]">
                  1. Account Use &amp; Eligibility
                </h3>
                <p className="mt-1.5">
                  By creating a Flamingo account as a Customer or Vendor, you confirm that all registration details provided are accurate, complete, and kept up to date. You are solely responsible for maintaining the confidentiality of your password and for all activities occurring under your account. Accounts must not be shared, transferred, or used for unlawful, fraudulent, or unauthorized commercial solicitations. Flamingo reserves the right to suspend or terminate accounts that violate platform standards or compromise community trust.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#29232A]">
                  2. Equipment Rental Responsibilities
                </h3>
                <p className="mt-1.5">
                  Customers agree to inspect rented equipment, decor, sound systems, lighting, canopies, seating, and event accessories upon delivery or collection, and to report any pre-existing defects immediately. Rented items must be used strictly for their intended event purpose, protected from weather exposure or misuse, and returned on schedule in the same working condition, allowing for ordinary wear and tear. Vendors agree to supply safe, clean, well-maintained inventory that matches listing descriptions, quantities, and agreed delivery timelines.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#29232A]">
                  3. Payments, Deposits &amp; Cancellations
                </h3>
                <p className="mt-1.5">
                  All rental bookings, package purchases, applicable delivery fees, and refundable security deposits are displayed clearly prior to checkout. Confirmed bookings remain subject to the cancellation window and refund schedule shown at the time of reservation. Late cancellations, no-shows, or unreturned equipment may result in partial or full forfeiture of booking fees or security deposits to cover vendor preparation and lost availability. Where a vendor cancels a confirmed booking, eligible customer payments will be refunded in accordance with Flamingo payout and dispute procedures.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#29232A]">
                  4. Liability, Indemnity &amp; Platform Role
                </h3>
                <p className="mt-1.5">
                  Flamingo operates as an online event marketplace connecting independent event vendors with customers and does not directly own, operate, or inspect third-party rental inventory. To the fullest extent permitted by applicable law, Flamingo is not liable for indirect, incidental, or consequential damages arising from event delays, third-party equipment failure, or venue restrictions. Customers accept financial responsibility for damage, loss, or theft of equipment while in their custody, and each party agrees to indemnify Flamingo against claims arising from their own negligence or breach of these terms.
                </p>
              </div>

              <div className="border-t border-[#F0E3E9] pt-4 text-xs font-medium text-[#737373]">
                End of Draft Placeholder Terms &amp; Conditions.
              </div>
            </div>

            <div className="mt-4 flex shrink-0 flex-col gap-3 border-t border-[#F0E3E9] pt-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
              <div className="flex items-center gap-2 text-xs text-[#737373] sm:text-sm">
                {hasScrolledTermsToBottom ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#B60152]"
                      aria-hidden="true"
                    />
                    <span className="font-medium text-[#29232A]">
                      You have reached the end of the Terms &amp; Conditions.
                    </span>
                  </>
                ) : (
                  <span>
                    Scroll down to the bottom of these terms to confirm agreement.
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!hasScrolledTermsToBottom}
                onClick={handleConfirmTerms}
                className="min-h-[44px] w-full shrink-0 rounded-xl bg-[#B60152] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#970143] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
              >
                I Agree &amp; Accept Terms
              </button>
            </div>
          </section>
        )}

        <form
          onSubmit={handleSubmit}
          className={
            isTermsExpanded
              ? "hidden"
              : "mt-8 rounded-3xl border border-[#F0E3E9] bg-white p-5 shadow-sm sm:mt-10 sm:p-8"
          }
        >

          {/* ACCOUNT TYPE */}
          <div>
            <p className="text-sm font-semibold text-[#29232A]">
              I want to use Flamingo as
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setAccountType("CUSTOMER")}
                className={`min-h-[44px] rounded-xl border px-4 py-3.5 text-sm font-semibold transition sm:py-4 ${
                  accountType === "CUSTOMER"
                    ? "border-[#B60152] bg-[#FCEBF2] text-[#B60152]"
                    : "border-[#F0E3E9] text-[#737373] hover:border-[#B60152]/40"
                }`}
              >
                Customer
              </button>

              <button
                type="button"
                onClick={() => setAccountType("VENDOR")}
                className={`min-h-[44px] rounded-xl border px-4 py-3.5 text-sm font-semibold transition sm:py-4 ${
                  accountType === "VENDOR"
                    ? "border-[#B60152] bg-[#FCEBF2] text-[#B60152]"
                    : "border-[#F0E3E9] text-[#737373] hover:border-[#B60152]/40"
                }`}
              >
                Vendor
              </button>

            </div>
          </div>

          {/* FULL NAME */}
          <div className="mt-6">
            <label
              htmlFor="fullName"
              className="block text-sm font-semibold text-[#29232A]"
            >
              Full name
            </label>

            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] px-4 py-3 text-base outline-none transition focus:border-[#B60152] focus:ring-2 focus:ring-[#B60152]/10"
            />
          </div>

          {/* EMAIL */}
          <div className="mt-6">
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-[#29232A]"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] px-4 py-3 text-base outline-none transition focus:border-[#B60152] focus:ring-2 focus:ring-[#B60152]/10"
            />
          </div>

          {/* CUSTOMER LOCATION */}
          {accountType === "CUSTOMER" && (
            <div className="mt-6 rounded-2xl border border-[#F0E3E9] bg-[#FFF9FB] p-4 sm:p-5">

              <h2 className="text-base font-bold text-[#29232A]">
                Where are you based?
              </h2>

              <p className="mt-1 text-sm text-[#737373]">
                We'll use this location to help you find vendors
                offering services in your area.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="state"
                    className="block text-sm font-semibold text-[#29232A]"
                  >
                    State
                  </label>

                  <select
                    id="state"
                    value={state}
                    onChange={(event) => setState(event.target.value)}
                    required
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-4 py-3 text-base outline-none transition focus:border-[#B60152] focus:ring-2 focus:ring-[#B60152]/10"
                  >
                    <option value="">
                      Select your state
                    </option>

                    {nigerianStates.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-semibold text-[#29232A]"
                  >
                    City / Town
                    <span className="ml-1 font-normal text-[#737373]">
                      (Optional)
                    </span>
                  </label>

                  <input
                    id="city"
                    type="text"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="e.g. Ikeja"
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-4 py-3 text-base outline-none transition focus:border-[#B60152] focus:ring-2 focus:ring-[#B60152]/10"
                  />
                </div>

              </div>
            </div>
          )}

          {/* VENDOR PHONE */}
          {accountType === "VENDOR" && (
            <div className="mt-6">
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-[#29232A]"
              >
                Phone number
              </label>

              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+234..."
                className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] px-4 py-3 text-base outline-none transition focus:border-[#B60152]"
              />

              <p className="mt-2 text-xs text-[#737373]">
                Required for vendor accounts.
              </p>
            </div>
          )}

          {/* PASSWORD */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-[#29232A]"
              >
                Password
              </label>

              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="min-h-[44px] w-full rounded-xl border border-[#F0E3E9] px-4 py-3 pr-12 text-base outline-none transition focus:border-[#B60152]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex min-w-[44px] items-center justify-center px-3.5 text-[#737373] transition hover:text-[#B60152] focus:outline-none focus-visible:text-[#B60152]"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-[#29232A]"
              >
                Confirm password
              </label>

              <div className="relative mt-2">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat password"
                  className="min-h-[44px] w-full rounded-xl border border-[#F0E3E9] px-4 py-3 pr-12 text-base outline-none transition focus:border-[#B60152]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  className="absolute inset-y-0 right-0 flex min-w-[44px] items-center justify-center px-3.5 text-[#737373] transition hover:text-[#B60152] focus:outline-none focus-visible:text-[#B60152]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

          </div>

          {/* VENDOR SEGMENTS */}
          {accountType === "VENDOR" && (
            <div className="mt-8 border-t border-[#F0E3E9] pt-7">

              <h2 className="text-lg font-bold text-[#29232A]">
                What does your business provide?
              </h2>

              <p className="mt-1 text-sm text-[#737373]">
                Select all that apply.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">

                {vendorSegments.map((segment) => {
                  const selected = selectedSegments.includes(segment);

                  return (
                    <button
                      key={segment}
                      type="button"
                      onClick={() => toggleSegment(segment)}
                      className={`min-h-[44px] rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                        selected
                          ? "border-[#B60152] bg-[#B60152] text-white"
                          : "border-[#F0E3E9] bg-white text-[#737373] hover:border-[#B60152]/40"
                      }`}
                    >
                      {selected && "✓ "}
                      {segment}
                    </button>
                  );
                })}

              </div>
            </div>
          )}

          {/* TERMS AND CONDITIONS */}
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#F0E3E9] bg-[#FFF9FB] p-4">
            <input
              id="termsAccepted"
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => {
                if (event.target.checked && !termsAccepted) {
                  openTermsView();
                  return;
                }

                setTermsAccepted(event.target.checked);
              }}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#B60152] sm:mt-1 sm:h-4 sm:w-4"
            />

            <div className="text-sm leading-6 text-[#737373]">
              <label htmlFor="termsAccepted" className="cursor-pointer">
                I agree to the{" "}
              </label>
              <button
                type="button"
                onClick={openTermsView}
                className="font-semibold text-[#B60152] underline underline-offset-2 transition hover:text-[#970143]"
              >
                Terms &amp; Conditions
              </button>
              <span className="ml-1 text-xs text-[#737373]">
                {termsAccepted
                  ? "(Accepted)"
                  : "(Required — click to read & scroll to accept)"}
              </span>
            </div>
          </div>

          {/* MARKETING EMAIL */}
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-[#FFF9FB] p-4">

            <input
              type="checkbox"
              checked={marketingEmailsOptIn}
              onChange={(event) =>
                setMarketingEmailsOptIn(event.target.checked)
              }
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#B60152] sm:mt-1 sm:h-4 sm:w-4"
            />

            <span className="text-sm leading-6 text-[#737373]">
              I'd like to receive Flamingo updates,
              offers and event inspiration by email.
            </span>

          </label>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 min-h-[44px] w-full rounded-xl bg-[#B60152] px-6 py-3.5 font-semibold text-white transition hover:bg-[#C40032] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Creating account..."
              : "Create account"}
          </button>

          <p className="mt-6 text-center text-sm text-[#737373]">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[#B60152] hover:text-[#C40032]"
            >
              Sign in
            </Link>
          </p>

        </form>
      </div>
    </main>
  );
}
