import { createHmac, randomBytes } from "crypto";

const globalForOtp = globalThis as typeof globalThis & {
  __flamingoOtpSecret?: string;
};

export function getOtpSecret(): string {
  const configured = process.env.OTP_SECRET?.trim();
  if (configured) {
    return configured;
  }

  if (!globalForOtp.__flamingoOtpSecret) {
    globalForOtp.__flamingoOtpSecret = randomBytes(32).toString("hex");
  }

  return globalForOtp.__flamingoOtpSecret;
}

export function hashOtp(code: string): string {
  return createHmac("sha256", getOtpSecret()).update(code).digest("hex");
}
