
import Link from "next/link";
import { redirect } from "next/navigation";

import BusinessProfileForm from "@/components/vendor/BusinessProfileForm";
import { getCurrentUser } from "@/app/lib/session";

export default async function VendorBusinessOnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "VENDOR") {
    redirect("/customer/account");
  }

  if (!user.vendorProfile) {
    redirect("/vendor/dashboard");
  }

  return (
    <main className="min-h-[calc(100vh-72px)] bg-[#FFF9FB] px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/vendor/onboarding"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#B60152] transition hover:text-[#C40032] sm:min-h-0"
        >
          ← Back to setup
        </Link>

        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-[#B60152] sm:mt-8">
          Step 1 of 3
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#29232A] sm:text-4xl">
          Business Profile
        </h1>

        <p className="mt-3 max-w-xl leading-7 text-[#737373]">
          Tell us how your business should appear to customers on Flamingo.
        </p>

        <div className="mt-8 rounded-3xl border border-[#F0E3E9] bg-white p-5 shadow-sm sm:mt-10 sm:p-8">
          <BusinessProfileForm
            initialBusinessName={
              user.vendorProfile.businessName ?? ""
            }
            initialSegments={
              user.vendorProfile.segments
            }
          />
        </div>
      </div>
    </main>
  );
}
