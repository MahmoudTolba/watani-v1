<template>
  <div class="min-h-screen bg-white flex items-stretch justify-center overflow-hidden font-ge text-2xl text-dark">
    <div class="flex flex-col lg:flex-row w-full min-h-screen overflow-hidden">
      <!-- Image column -->
      <div class="w-full lg:w-1/2 hidden md:hidden lg:block xl:block 2xl:block">
        <img
          src="/images/login-img.webp"
          alt="fishing"
          loading="lazy"
          class="w-full h-screen object-cover"
        />
      </div>
      <!-- Form column -->
      <div class="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-10">
        <div class="w-full max-w-2xl mx-auto space-y-10">
          <!-- Language switcher -->
          <div class="flex justify-end">
            <langSwitch />
          </div>

          <!-- Title -->
          <div class="text-center space-y-3">
            <div class="inline-flex items-center justify-center gap-2"></div>
            <h1 class="text-[40px] sm:text-[40px] font-semibold text-[#0b9a78]">
              {{ t("login.title") }}
            </h1>
          </div>

          <!-- Form -->
          <form class="space-y-6" @submit.prevent="handleSubmit" novalidate>
            <!-- Phone number -->
            <div class="space-y-3">
              <PhoneNumberInput ref="phoneInputRef" v-model="form.phone" v-model:countryCode="form.countryCode"
                v-model:iso="form.iso" appearance="auth" :label="t('login.phone_label')"
                :placeholder="t('login.phone_placeholder')" :required="false" :is-rtl="isRTL"
                :wrapper-class="phoneWrapperClass" :button-class="isRTL
                    ? 'flex items-center gap-2 px-3 py-3 bg-transparent transition-colors focus:outline-none border-l border-gray-200'
                    : 'flex items-center gap-2 px-3 py-3 bg-transparent transition-colors focus:outline-none border-r border-gray-200'
                  " :input-class="isRTL
                    ? 'flex-1 w-full bg-transparent pr-4 py-3 focus:outline-none text-dark placeholder:text-gray-400 text-right'
                    : 'flex-1 w-full bg-transparent pl-4 py-3 focus:outline-none text-dark placeholder:text-gray-400 text-left'
                  " @valid="(valid) => { isPhoneValid = valid; validatePhoneField(); }"
                @update:modelValue="handlePhoneInput" />
              <p v-if="fieldErrors.phone" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.phone }}
              </p>
            </div>

            <!-- Password -->
            <div class="space-y-3">
              <div class="flex items-center justify-start">
                <label class="text-[20px] font-semibold text-[#161616]" for="password">
                  {{ t("login.password_label") }}
                  <span class="text-red-500">*</span>
                </label>
              </div>

              <div :class="[
                'flex flex-col sm:flex-row items-stretch sm:items-center rounded-2xl border bg-transparent overflow-hidden',
                fieldErrors.password
                  ? 'border-red-500 focus-within:border-red-500'
                  : 'border-gray-200 focus-within:border-[#0ab07d]',
                isRTL ? 'sm:flex-row-reverse' : ''
              ]">

                <input id="password" v-model="form.password" :type="showPassword ? 'text' : 'password'"
                  :placeholder="t('login.password_placeholder')" @blur="validatePassword" @input="handlePasswordInput"
                  :class="[
                    'flex-1 w-full bg-transparent px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                    isRTL ? 'text-right pr-4 ' : 'text-left pl-4'
                  ]" />
                <button type="button" :class="[
                  'px-4 py-3 text-gray-400 cursor-pointer',
                  isRTL
                    ? 'order-first sm:order-first text-right sm:text-right'
                    : 'order-last sm:order-last text-right sm:text-left'
                ]" @click="togglePasswordVisibility" :aria-pressed="showPassword" :aria-label="showPassword ? t('login.hide_password') : t('login.show_password')
                    ">
                  <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none"
                    viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m0 0a10.05 10.05 0 013.755 3.755M3 3l18 18" />
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
              <p v-if="fieldErrors.password" class="text-red-500 text-sm mt-1"
                :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.password }}
              </p>
            </div>
            <div class="flex justify-end">
              <button type="button" class="text-sm text-red-500 cursor-pointer" @click="navigateTo('/forgot-password')">
                {{ t("login.forgot_password") }}
              </button>
            </div>

            <!-- CTA -->
            <button type="submit" :disabled="isLoading"
              class="w-full rounded-xl bg-linear-to-l from-[#15C472] from-[0.05%] to-[#0A717E] to-[99.95%] py-4 text-white text-lg font-semibold  transition-all duration-300 hover:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              <span v-if="isLoading" class="animate-spin">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </span>
              <span class="text-[20px] font-semibold">{{ isLoading ? t("login.loading") : t("login.submit") }}</span>
            </button>
          </form>

          <!-- Secondary actions -->
          <div class="text-center space-y-4">
            <button type="button" @click="handleContinueAsVisitor"
              class="text-md text-[#00000] cursor-pointer font-light">
              {{ t("login.continue_as_visitor") }}
            </button>
            <p class="text-md text-[#00000]">
              {{ t("login.no_account") }}
              <NuxtLink to="/register" class="text-[#0a9687]">
                {{ t("login.create_account") }}
              </NuxtLink>
            </p>
          </div>
        </div>
      </div>


    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "auth-clean",
});
import { computed, ref, watch } from "vue";
import PhoneNumberInput from "~/components/shared/PhoneNumberInput.vue";
import langSwitch from "~/components/langSwitch.vue";
import { phoneDigitsWithoutCountry, validatePhone } from "~/utils/phone";

const { showToast } = useCustomToast();
const authStore = useAuthStore();
const { login, logout } = useAuth();
const { locale, t } = useI18n();

const showPassword = ref(false);
const isLoading = ref(false);
const isPhoneValid = ref(false);
const phoneInputRef = ref<InstanceType<typeof PhoneNumberInput> | null>(null);

// Validation errors for each field
const fieldErrors = ref({
  phone: "",
  password: "",
});

const form = ref({
  countryCode: "+966",
  phone: "",
  password: "",
  iso: "SA",
});

const isRTL = computed(() => locale.value === "ar");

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

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};

// Handle phone input to limit to 9 digits
const handlePhoneInput = () => {
  // Ensure country code is Saudi Arabia
  if (form.value.countryCode !== "+966") {
    form.value.countryCode = "+966";
    form.value.iso = "SA";
  }

  // Get digits only and remove leading zero if present
  const digits = form.value.phone.replace(/\D/g, "");
  const cleaned = digits.startsWith("0") ? digits.slice(1) : digits;

  // Limit to exactly 9 digits
  if (cleaned.length > 9) {
    const limited = cleaned.slice(0, 9);
    // Format the phone number
    if (limited.length <= 3) {
      form.value.phone = limited;
    } else if (limited.length <= 6) {
      form.value.phone = `${limited.slice(0, 3)} ${limited.slice(3)}`;
    } else {
      form.value.phone = `${limited.slice(0, 3)} ${limited.slice(3, 6)} ${limited.slice(6)}`;
    }
  }

  // Validate after limiting
  validatePhoneField();
};

const validatePhoneField = () => {
  // Ensure country code is Saudi Arabia
  if (form.value.countryCode !== "+966") {
    form.value.countryCode = "+966";
    form.value.iso = "SA";
  }

  if (!form.value.phone.trim()) {
    fieldErrors.value.phone = t('register.validation.phone_required');
    return false;
  }

  // Get digits only and remove leading zero if present
  const digits = form.value.phone.replace(/\D/g, "");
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

const validatePassword = () => {
  if (!form.value.password || form.value.password.length < 8) {
    fieldErrors.value.password = t('register.validation.password_min');
    return false;
  }
  fieldErrors.value.password = "";
  return true;
};

const handlePasswordInput = () => {
  if (fieldErrors.value.password) {
    validatePassword();
  }
};

// Watch for language changes and re-translate error messages
watch(
  () => locale.value,
  () => {
    // Re-validate all fields with errors to update messages in new language
    if (fieldErrors.value.phone) validatePhoneField();
    if (fieldErrors.value.password) validatePassword();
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
  const isPasswordValid = validatePassword();

  if (!isPhoneValidField || !isPasswordValid) {
    // Scroll to first error
    const firstErrorField = Object.keys(fieldErrors.value).find(key => fieldErrors.value[key as keyof typeof fieldErrors.value]);
    if (firstErrorField) {
      const element = document.getElementById(firstErrorField === 'phone' ? 'phone-input-+966' : firstErrorField);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
    }
    return;
  }

  const fd = new FormData();
  const cleanPhone = phoneDigitsWithoutCountry(form.value.phone, form.value.countryCode);
  const countryCode = form.value.countryCode.replace("+", "");

  fd.append("phone", cleanPhone);
  fd.append("password", form.value.password);
  fd.append("country_code", countryCode);
  fd.append("device_type", "web");
  fd.append("device_id", authStore.deviceId || "11111111111");
  fd.append("lang", locale.value || "ar");
  fd.append("iso", form.value.iso);

  isLoading.value = true;
  const { data, error } = await submitApiForm("sign-in", fd);
  isLoading.value = false;

  if (error) {
    // Fallback if error.msg is missing or error is not an object
    const errorMsg = typeof error === "object" && error && "msg" in error ? error.msg : t("login.generic_error");
    showToast("error", errorMsg);
    return;
  }
  if (data && data.key === "success") {
    showToast("success", data.msg);
    authStore.updateUserData(data.data);
    login(data.data);
    navigateTo("/");
  } else {
    showToast("error", data.msg);
  }
};

const handleContinueAsVisitor = () => {
  const userStore = useUserStore();
  
  // Mark user as visitor in both stores
  authStore.updateUserData(null);
  userStore.loginAsVisitor();
  
  navigateTo("/");
};
</script>

<style scoped>
/* Custom scrollbar for country dropdown */
.country-dropdown {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;
}

.country-dropdown::-webkit-scrollbar {
  width: 8px;
}

.country-dropdown::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.country-dropdown::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.country-dropdown::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Smooth scrolling */
.country-dropdown {
  scroll-behavior: smooth;
}
</style>
