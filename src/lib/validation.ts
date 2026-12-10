/** Shared (client + server) validation rules so both sides agree on what's valid. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[0-9]{6,15}$/;

/** An Indian mobile number without +91, 0, spaces or dashes. */
export const mobileOf = (typed: string) => typed.replace(/\D/g, "").replace(/^(?:0+|91(?=\d{10}$))/, "");

export type DeliveryDetails = { fullName: string; email: string; phone: string; address: string; city: string; state: string; pinCode: string };

export function deliveryErrors(d: DeliveryDetails, terms: boolean) {
  const e: Record<string, string> = {};
  if (d.fullName.trim().length < 2) e.fullName = "Enter your full name.";
  if (!EMAIL_RE.test(d.email.trim())) e.email = "Enter a valid email.";
  if (!/^[6-9]\d{9}$/.test(mobileOf(d.phone))) e.phone = "Enter a 10-digit Indian mobile number.";
  if (d.address.trim().length < 5) e.address = "Enter your house number, street and area.";
  if (d.city.trim().length < 2) e.city = "Enter your city.";
  if (!indianStates.includes(d.state)) e.state = "Choose your state.";
  if (!/^[1-9]\d{5}$/.test(d.pinCode.trim())) e.pinCode = "Enter a 6-digit PIN code.";
  if (!terms) e.acceptTerms = "Please accept the terms.";
  return e;
}

export const PASSWORD_MIN = 8;

/** At least 8 chars with upper, lower, digit and symbol. */
export function passwordIssues(pw: string) {
  const issues: string[] = [];
  if (pw.length < PASSWORD_MIN) issues.push(`at least ${PASSWORD_MIN} characters`);
  if (!/[a-z]/.test(pw)) issues.push("a lowercase letter");
  if (!/[A-Z]/.test(pw)) issues.push("an uppercase letter");
  if (!/[0-9]/.test(pw)) issues.push("a number");
  if (!/[^A-Za-z0-9]/.test(pw)) issues.push("a symbol");
  return issues;
}

export const countries = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Australia",
  "Canada",
  "Singapore",
  "Germany",
  "Saudi Arabia",
  "South Africa",
  "Other",
];

export const countryCodes = [
  { code: "+91", label: "+91 (India)" },
  { code: "+1", label: "+1 (USA/Canada)" },
  { code: "+44", label: "+44 (UK)" },
  { code: "+971", label: "+971 (UAE)" },
  { code: "+61", label: "+61 (Australia)" },
  { code: "+65", label: "+65 (Singapore)" },
  { code: "+49", label: "+49 (Germany)" },
  { code: "+966", label: "+966 (Saudi Arabia)" },
  { code: "+27", label: "+27 (South Africa)" },
];

export const indianStates = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
];
