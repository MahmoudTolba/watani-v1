<template>
  <div
    class="relative min-h-screen bg-white flex items-stretch justify-center overflow-hidden font-ge text-2xl text-dark"
  >
    <div
      class="relative z-10 flex flex-col lg:flex-row w-full min-h-screen overflow-hidden"
    >
      <!-- Image column -->
      <div class="w-full lg:w-1/2 relative hidden md:hidden lg:block xl:block 2xl:block">
        <img
          src="/images/login-img.png"
          alt="fishing"
          class="w-full h-screen object-cover"
        />
      </div>
      <!-- Form column -->
      <div
        class="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-10"
      >
        <div class="w-full max-w-xl mx-auto space-y-10">
          <!-- Language switcher -->
          <div class="flex justify-start">
            <langSwitch />
          </div>

          <!-- Title -->
          <div class="text-center space-y-3">
            <div class="inline-flex items-center justify-center gap-2"></div>
            <h1 class="text-[40px] sm:text-[40px] font-semibold text-[#0b9a78]">
              {{ t('forgot-password.title') }}
            </h1>
          </div>

          <!-- Form -->
          <form class="space-y-6" @submit.prevent="handleSubmit" novalidate>
            <!-- Phone number -->
            <div class="space-y-3">
              <PhoneNumberInput
                ref="phoneInputRef"
                v-model="phone"
                v-model:countryCode="countryCode"
                v-model:iso="iso"
                appearance="auth"
                :label="t('forgot-password.phone_label')"
                :placeholder="t('forgot-password.phone_placeholder')"
                :required="false"
                :is-rtl="isRTL"
                :wrapper-class="phoneWrapperClass"
                :button-class="
                  isRTL
                    ? 'flex items-center gap-2 px-3 py-3 bg-transparent transition-colors focus:outline-none border-l border-gray-200'
                    : 'flex items-center gap-2 px-3 py-3 bg-transparent transition-colors focus:outline-none border-r border-gray-200'
                "
                :input-class="
                  isRTL
                    ? 'flex-1 w-full bg-transparent pr-4 py-3 focus:outline-none text-dark placeholder:text-gray-400 text-right'
                    : 'flex-1 w-full bg-transparent pl-4 py-3 focus:outline-none text-dark placeholder:text-gray-400 text-left'
                "
                @valid="(valid) => { isPhoneValid = valid; validatePhoneField(); }"
                @update:modelValue="handlePhoneInput"
              />
              <p v-if="fieldErrors.phone" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.phone }}
              </p>
            </div>

            <!-- CTA -->
            <button
              type="submit"
              :disabled="isLoading"
              class="w-full rounded-2xl bg-linear-to-l from-[#15C472] from-[0.05%] to-[#0A717E] to-[99.95%] py-4 text-white text-lg font-semibold shadow-[0_15px_30px_rgba(21,196,114,0.3)] transition-all duration-300 hover:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <span v-if="isLoading" class="animate-spin">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </span>
              <span>{{ isLoading ? t('forgot-password.sending') : t('forgot-password.submit') }}</span>
            </button>
          </form>
        </div>
      </div>

    
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import PhoneNumberInput from "~/components/shared/PhoneNumberInput.vue";
import langSwitch from "~/components/langSwitch.vue";
import { submitApiForm } from "~/composables/useApiFetch";
import { phoneDigitsWithoutCountry, validatePhone } from "~/utils/phone";

// Use clean auth layout (no nav/footer, just page content)
definePageMeta({
  layout: 'auth-clean'
});

const { showToast } = useCustomToast();
const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");

const countryCode = ref("+966");
const iso = ref("SA");
const phone = ref("");
const isPhoneValid = ref(false);
const phoneInputRef = ref<InstanceType<typeof PhoneNumberInput> | null>(null);
const isLoading = ref(false);

// Validation errors for each field
const fieldErrors = ref({
  phone: "",
});

// Computed class for phone input wrapper (matching register page style)
const phoneWrapperClass = computed(() => {
  const baseClass = isRTL.value
    ? "relative flex flex-row-reverse rounded-2xl bg-transparent border overflow-hidden"
    : "relative flex flex-row rounded-2xl bg-transparent border overflow-hidden";
  const errorClass = fieldErrors.value.phone
    ? "border-red-500 focus-within:border-red-500"
    : "border-gray-200 focus-within:border-[#0ab07d]";
  return `${baseClass} ${errorClass}`;
});

// Map country codes to ISO codes
const countryCodeToIso: Record<string, string> = {
  "+966": "SA",
  "+971": "AE",
  "+965": "KW",
  "+974": "QA",
};

// Handle phone input to limit to 9 digits
const handlePhoneInput = () => {
  // Ensure country code is Saudi Arabia
  if (countryCode.value !== "+966") {
    countryCode.value = "+966";
    iso.value = "SA";
  }
  
  // Get digits only and remove leading zero if present
  const digits = phone.value.replace(/\D/g, "");
  const cleaned = digits.startsWith("0") ? digits.slice(1) : digits;
  
  // Limit to exactly 9 digits
  if (cleaned.length > 9) {
    const limited = cleaned.slice(0, 9);
    // Format the phone number
    if (limited.length <= 3) {
      phone.value = limited;
    } else if (limited.length <= 6) {
      phone.value = `${limited.slice(0, 3)} ${limited.slice(3)}`;
    } else {
      phone.value = `${limited.slice(0, 3)} ${limited.slice(3, 6)} ${limited.slice(6)}`;
    }
  }
  
  // Validate after limiting
  validatePhoneField();
};

const validatePhoneField = () => {
  // Ensure country code is Saudi Arabia
  if (countryCode.value !== "+966") {
    countryCode.value = "+966";
    iso.value = "SA";
  }
  
  if (!phone.value.trim()) {
    fieldErrors.value.phone = t('register.validation.phone_required');
    return false;
  }
  
  // Get digits only and remove leading zero if present
  const digits = phone.value.replace(/\D/g, "");
  const cleaned = digits.startsWith("0") ? digits.slice(1) : digits;
  
  // Check for exactly 9 digits - this is the main validation
  if (cleaned.length !== 9) {
    fieldErrors.value.phone = t('register.validation.phone_exactly_nine');
    return false;
  }
  
  // Must start with 5 or 1
  if (!cleaned.startsWith("5") && !cleaned.startsWith("1")) {
    fieldErrors.value.phone = t('register.validation.phone_saudi_format');
    return false;
  }
  
  if (!isPhoneValid.value) {
    fieldErrors.value.phone = t('register.validation.phone_saudi_format');
    return false;
  }
  
  fieldErrors.value.phone = "";
  return true;
};

// Watch for language changes and re-translate error messages
watch(
  () => locale.value,
  () => {
    // Re-validate all fields with errors to update messages in new language
    if (fieldErrors.value.phone) validatePhoneField();
  }
);

const handleSubmit = async (event?: Event) => {
  // Prevent native form validation
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  
  // Validate all fields
  const isPhoneValidField = validatePhoneField();
  
  if (!isPhoneValidField) {
    // Scroll to first error
    const element = document.getElementById('phone-input-+966');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus();
    }
    return;
  }
  
  // Format phone number for API submission
  const cleanPhone = phoneDigitsWithoutCountry(phone.value, countryCode.value);
  const countryCodeValue = countryCode.value.replace('+', '');
  const isoValue = iso.value || countryCodeToIso[countryCode.value] || "SA";
  
  // Create FormData
  const fd = new FormData();
  fd.append("phone", cleanPhone);
  fd.append("country_code", countryCodeValue);
  fd.append("iso", isoValue);
  
  isLoading.value = true;
  
  try {
    const { data, error }: any = await submitApiForm("forget-password-send-code", fd);
    
    if (error) {
      const errorMsg = (error as any)?.msg || t('forgot-password.errors.send_failed');
      showToast("error", errorMsg);
      return;
    }
    
    if (data && data.key === "success") {
      showToast("success", data.msg || t('forgot-password.success.code_sent'));
      // Navigate to OTP page with phone and country info
      navigateTo({
        path: "/pass-otp",
        query: {
          phone: cleanPhone,
          country_code: countryCodeValue,
            iso: isoValue
        }
      });
    } else {
      const errorMsg = data?.msg || t('forgot-password.errors.send_failed');
      showToast("error", errorMsg);
    }
  } catch (err: any) {
    console.error("Error sending verification code:", err);
    const errorMsg = err?.data?.msg || t('forgot-password.errors.send_failed');
    showToast("error", errorMsg);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped></style>
