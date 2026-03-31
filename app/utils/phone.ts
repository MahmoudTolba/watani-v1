export const DEFAULT_COUNTRY_CODE = "+966";

/**
 * Remove any non-digit characters.
 */
export const cleanPhoneDigits = (value: string): string => value.replace(/\D/g, "");

/**
 * Strip a single leading zero if present.
 */
export const stripLeadingZero = (digits: string): string =>
  digits.startsWith("0") ? digits.slice(1) : digits;

/**
 * Format phone input for display. For Saudi (+966) we keep the 5XX XXX XXX mask,
 * otherwise we just return digits limited to 15 chars.
 */
export const formatPhoneInput = (value: string, countryCode: string = DEFAULT_COUNTRY_CODE): string => {
  const digits = cleanPhoneDigits(value);

  if (countryCode === DEFAULT_COUNTRY_CODE) {
    let cleaned = stripLeadingZero(digits);
    cleaned = cleaned.slice(0, 9);

    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }

  return digits.slice(0, 15);
};

/**
 * Basic validation:
 * - For Saudi (+966): allow 9 digits starting with 5 or 1, or 10 digits starting with 05/01
 * - For other countries: require non-empty input
 */
export const validatePhone = (phone: string, countryCode: string = DEFAULT_COUNTRY_CODE): boolean => {
  if (countryCode !== DEFAULT_COUNTRY_CODE) {
    return phone.trim().length > 0;
  }

  const digits = cleanPhoneDigits(phone);
  const cleaned = stripLeadingZero(digits);

  if (cleaned.length === 9) {
    return cleaned.startsWith("5") || cleaned.startsWith("1");
  }

  if (digits.length === 10) {
    return digits.startsWith("05") || digits.startsWith("01");
  }

  return false;
};

type FormatOptions = {
  includePlus?: boolean;
  /**
   * If true, only return the normalized digits (no country code prefix).
   */
  digitsOnly?: boolean;
  /**
   * Keep the leading zero for Saudi numbers (rarely needed).
   */
  keepLeadingZero?: boolean;
};

/**
 * Normalize a phone for API submission.
 */
export const formatPhoneForSubmission = (
  phone: string,
  countryCode: string = DEFAULT_COUNTRY_CODE,
  options: FormatOptions = {}
): string => {
  const digits = cleanPhoneDigits(phone);
  const normalized =
    countryCode === DEFAULT_COUNTRY_CODE && !options.keepLeadingZero
      ? stripLeadingZero(digits)
      : digits;

  if (options.digitsOnly) {
    return normalized;
  }

  const code = countryCode.replace("+", "");
  const plus = options.includePlus === false ? "" : "+";
  return `${plus}${code}${normalized}`;
};

/**
 * Convenience helper that returns the normalized digits (no country code).
 */
export const phoneDigitsWithoutCountry = (
  phone: string,
  countryCode: string = DEFAULT_COUNTRY_CODE
): string => formatPhoneForSubmission(phone, countryCode, { digitsOnly: true });

