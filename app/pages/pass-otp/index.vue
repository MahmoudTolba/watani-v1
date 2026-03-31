<template>
  <div
    class="relative min-h-screen bg-[#f3f7fb] flex items-stretch justify-center overflow-hidden font-ge text-2xl text-dark">
    <div
      class="relative z-10 flex flex-col lg:flex-row w-full min-h-screen rounded-4xl border border-white/70 bg-white/90 backdrop-blur-xl shadow-[0_35px_120px_rgba(10,113,126,0.15)] overflow-hidden">
      <!-- Image column -->
      <div class="w-full lg:w-1/2 relative bg-linear-to-br from-[#0b9a78]/5 via-transparent to-[#0ab07d]/5">
        <div class="absolute inset-6 rounded-[28px] border border-white/30" />
        <img
          src="/images/pass-otpimage.webp"
          alt="pass-otpimage"
          loading="lazy"
          class="relative z-1 w-full h-screen object-cover"
        />
      </div>
      <!-- Form column -->
      <div class="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-10">
        <div class="w-full max-w-lg mx-auto space-y-10">
          <!-- Language switcher -->
          <div class="flex justify-end">
            <langSwitch />
          </div>

          <!-- Title -->
          <div class="text-center space-y-3">
            <div class="inline-flex items-center justify-center gap-2"></div>
            <h1 class="text-3xl sm:text-4xl font-semibold text-[#0b9a78]">
              {{ $t('pass-otp.title') }}
            </h1>
            <p class="text-lg leading-relaxed text-[#6b7280]">
              {{ $t('pass-otp.description') }}
            </p>
            <div class="flex items-center justify-center gap-2 text-lg text-[#6b7280]" dir="rtl">
              <span>{{ $t('pass-otp.phone_sent_to') }}</span>
              <span class="font-semibold">{{ fullPhoneNumber }}</span>
            </div>
          </div>

          <!-- Form -->
          <form class="space-y-8" @submit.prevent="handleSubmit">
            <div class="flex justify-center gap-4" dir="ltr">
              <input v-for="(digit, index) in otpDigits" :key="index" :id="`otp-digit-${index}`" type="text"
                inputmode="numeric" maxlength="1" autocomplete="one-time-code" pattern="[0-9]*" :value="digit"
                class="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-2 border-gray-200 bg-transparent text-center text-2xl font-semibold text-[#0a717e] transition-all duration-200 focus:border-[#0a717e] focus:ring-4 focus:ring-[#0a717e]/20"
                @input="handleOtpInput(index, $event)" @keydown="handleOtpKeydown(index, $event)"
                @paste="handleOtpPaste(index, $event)" :ref="(el) => setOtpInputRef(el, index)" />
            </div>

            <!-- Error Message -->
            <div v-if="errorMessage"
              class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-right">
              {{ errorMessage }}
            </div>

            <button type="submit" :disabled="!isOtpComplete || isLoading"
              class="w-full max-w-full sm:w-[520px] mx-auto rounded-2xl bg-linear-to-l from-[#15C472] to-[#0A717E] py-4 text-white text-xl font-semibold shadow-[0_15px_40px_rgba(21,196,114,0.28)] transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed">
              {{ isLoading ? $t('pass-otp.verifying') : $t('pass-otp.verify') }}
            </button>
          </form>

          <div class="space-y-2 text-base text-center">
            <p class="text-[#6b7280]">
              {{ $t('pass-otp.time_remaining', { seconds: remainingSeconds }) }}
            </p>
            <button type="button"
              class="text-[#0a717e] font-semibold underline underline-offset-4 disabled:text-gray-400"
              :disabled="remainingSeconds > 0" @click="handleResend">
              {{ $t('pass-otp.resend_code') }}
            </button>
          </div>
        </div>
      </div>


    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type ComponentPublicInstance } from "vue";
import langSwitch from "~/components/langSwitch.vue";
import { submitApiForm } from "~/composables/useApiFetch";

// Use clean auth layout (no nav/footer, just page content)
definePageMeta({
  layout: 'auth-clean'
});

const { showToast } = useCustomToast();
const route = useRoute();
const { locale, t } = useI18n();
const isRTL = computed(() => locale.value === "ar");

// Get phone, country_code, and iso from query parameters
const phone = ref<string>(route.query.phone as string || "");
const countryCode = ref<string>(route.query.country_code as string || "");
const iso = ref<string>(route.query.iso as string || "");

const OTP_LENGTH = 4;
const COUNTDOWN_START = 40;
const otpDigits = ref<string[]>(Array(OTP_LENGTH).fill(""));
const otpInputRefs = ref<(HTMLInputElement | null)[]>(
  Array(OTP_LENGTH).fill(null)
);
const isLoading = ref(false);
const errorMessage = ref("");
const remainingSeconds = ref(COUNTDOWN_START);
let timer: ReturnType<typeof setInterval> | null = null;

// Full phone number with country code for display
const fullPhoneNumber = computed(() => {
  if (!phone.value) return "+9665••••••";
  const countryCodeDisplay = countryCode.value ? `+${countryCode.value}` : "+966";
  return `${countryCodeDisplay}${phone.value}`;
});

const setOtpInputRef = (
  el: Element | ComponentPublicInstance | null,
  index: number
) => {
  otpInputRefs.value[index] = el instanceof HTMLInputElement ? el : null;
};

const focusInput = (index: number) => {
  const boundedIndex = Math.min(Math.max(index, 0), OTP_LENGTH - 1);
  const target = otpInputRefs.value[boundedIndex];
  if (target) {
    target.focus();
    target.select();
  }
};

const startTimer = () => {
  if (timer) clearInterval(timer);
  remainingSeconds.value = COUNTDOWN_START;
  timer = setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value -= 1;
    } else if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }, 1000);
};

const handleOtpInput = (index: number, event: Event) => {
  const input = event.target as HTMLInputElement;
  const sanitized = input.value.replace(/\D/g, "").slice(-1);
  otpDigits.value[index] = sanitized;
  input.value = sanitized;

  if (sanitized && index < OTP_LENGTH - 1) {
    focusInput(index + 1);
  }
};

const handleOtpKeydown = (index: number, event: KeyboardEvent) => {
  if (event.key === "Backspace" && !otpDigits.value[index] && index > 0) {
    focusInput(index - 1);
  }
  // Keep arrow navigation intuitive in LTR input: left moves left, right moves right
  if (event.key === "ArrowLeft" && index > 0) {
    event.preventDefault();
    focusInput(index - 1);
  }
  if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
    event.preventDefault();
    focusInput(index + 1);
  }
};

const handleOtpPaste = (index: number, event: ClipboardEvent) => {
  event.preventDefault();
  const pasted = event.clipboardData?.getData("text") ?? "";
  const digits = pasted.replace(/\D/g, "").slice(0, OTP_LENGTH);

  digits.split("").forEach((digit, offset) => {
    const targetIndex = index + offset;
    if (targetIndex < OTP_LENGTH) {
      otpDigits.value[targetIndex] = digit;
      const targetInput = otpInputRefs.value[targetIndex];
      if (targetInput) {
        targetInput.value = digit;
      }
    }
  });

  const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
  focusInput(nextIndex);
};

const isOtpComplete = computed(() =>
  otpDigits.value.every((digit) => digit !== "")
);

const handleResend = async () => {
  const fd = new FormData();
  fd.append("phone", phone.value);
  fd.append("country_code", countryCode.value);
  fd.append("iso", iso.value);

  const { data, error }: any = await submitApiForm("forget-password-send-code", fd);
  if (error) {
    showToast("error", error.msg || t('pass-otp.errors.resend_failed'));
    return;
  }
  if (data && data.key === "success") {
    showToast("success", data.msg || t('pass-otp.success.code_resent'));
    otpDigits.value = Array(OTP_LENGTH).fill("");
    focusInput(0);
    startTimer();
  } else {
    showToast("error", data?.msg || t('pass-otp.errors.resend_failed'));
  }
};

onMounted(() => {
  startTimer();
  focusInput(0);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const handleSubmit = async (event: Event) => {
  event.preventDefault();

  if (!isOtpComplete.value) return;

  // Validate required parameters
  if (!phone.value || !countryCode.value || !iso.value) {
    errorMessage.value = t('pass-otp.errors.incomplete_info');
    showToast("error", t('pass-otp.errors.incomplete_info'));
    return;
  }

  // Reset error message
  errorMessage.value = "";

  const otpValue = otpDigits.value.join("");

  // Create FormData with all required parameters
  const fd = new FormData();
  fd.append("code", otpValue);
  fd.append("phone", phone.value);
  fd.append("country_code", countryCode.value);
  fd.append("iso", iso.value);

  isLoading.value = true;

  try {
    const { data, error }: any = await submitApiForm("forget-password-check-code", fd);

    if (error) {
      const errorMsg = (error as any)?.msg || t('pass-otp.errors.verification_failed');
      errorMessage.value = errorMsg;
      showToast("error", errorMsg);
      return;
    }

    if (data && data.key === "success") {
      showToast("success", data.msg || t('pass-otp.success.code_verified'));
      // Navigate to new password page with required parameters
      navigateTo({
        path: "/new-password",
        query: {
          code: otpValue,
          phone: phone.value,
          country_code: countryCode.value,
          iso: iso.value,
        },
      });
    } else {
      const errorMsg = data?.msg || t('pass-otp.errors.invalid_code');
      errorMessage.value = errorMsg;
      showToast("error", errorMsg);
    }
  } catch (err: any) {
    console.error("Error verifying OTP code:", err);
    const errorMsg = err?.data?.msg || t('pass-otp.errors.verification_failed');
    errorMessage.value = errorMsg;
    showToast("error", errorMsg);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped></style>
