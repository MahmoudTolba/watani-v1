<template>
  <div
    class="min-h-screen bg-white flex items-stretch justify-center overflow-hidden font-ge text-2xl text-dark"
  >
    <div
      class="flex flex-col lg:flex-row w-full min-h-screen overflow-hidden"
    >
      <!-- Image column -->
      <div class="w-full lg:w-1/2 hidden md:hidden lg:block xl:block 2xl:block">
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
        <div class="w-full max-w-2xl mx-auto space-y-10">
          <!-- Language switcher -->
          <div class="flex justify-end">
            <langSwitch />
          </div>

          <!-- Title -->
          <div class="text-center space-y-3">
            <div class="inline-flex items-center justify-center gap-2"></div>
            <h1 class="text-[40px] sm:text-[40px] font-semibold text-[#0b9a78]">
              {{ t('new-password.title') }}
            </h1>
          </div>

          <!-- Form -->
          <form class="space-y-6" @submit.prevent="handleSubmit" novalidate>
            <!-- Password -->
            <div class="space-y-3">
              <div class="flex items-center justify-start">
                <label class="text-[20px] font-semibold text-[#161616]" for="password">
                  {{ t('new-password.password_label') }}
                  <span class="text-red-500">*</span>
                </label>
              </div>

              <div
                :class="[
                  'flex flex-col sm:flex-row items-stretch sm:items-center rounded-2xl border bg-transparent overflow-hidden',
                  fieldErrors.password 
                    ? 'border-red-500 focus-within:border-red-500' 
                    : 'border-gray-200 focus-within:border-[#0ab07d]',
                  isRTL ? 'sm:flex-row-reverse' : ''
                ]"
              >
                
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  :placeholder="t('new-password.password_placeholder')"
                  @blur="validatePassword"
                  @input="handlePasswordInput"
                  :class="[
                    'flex-1 w-full bg-transparent px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                    isRTL ? 'text-right pr-4' : 'text-left pl-4'
                  ]"
                />
                <button
                  type="button"
                  :class="[
                    'px-4 py-3 text-gray-400 cursor-pointer',
                    isRTL
                      ? 'order-first sm:order-first text-right sm:text-right'
                      : 'order-last sm:order-last text-right sm:text-left'
                  ]"
                  @click="togglePasswordVisibility"
                  :aria-pressed="showPassword"
                  :aria-label="
                    showPassword ? t('new-password.hide_password') : t('new-password.show_password')
                  "
                >
                  <svg
                    v-if="showPassword"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m0 0a10.05 10.05 0 013.755 3.755M3 3l18 18"
                    />
                  </svg>
                  <svg
                    v-else
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </button>
              </div>
              <p v-if="fieldErrors.password" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.password }}
              </p>
            </div>

            <!-- Confirm Password -->
            <div class="space-y-3">
              <div class="flex items-center justify-start">
                <label class="text-[20px] font-semibold text-[#161616]" for="confirmPassword">
                  {{ t('new-password.confirm_password_label') }}
                  <span class="text-red-500">*</span>
                </label>
              </div>

              <div
                :class="[
                  'flex flex-col sm:flex-row items-stretch sm:items-center rounded-2xl border bg-transparent overflow-hidden',
                  fieldErrors.confirmPassword 
                    ? 'border-red-500 focus-within:border-red-500' 
                    : 'border-gray-200 focus-within:border-[#0ab07d]',
                  isRTL ? 'sm:flex-row-reverse' : ''
                ]"
              >
              
                <input
                  id="confirmPassword"
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  :placeholder="t('new-password.confirm_password_placeholder')"
                  @blur="validateConfirmPassword"
                  @input="handleConfirmPasswordInput"
                  :class="[
                    'flex-1 w-full bg-transparent px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                    isRTL ? 'text-right pr-4' : 'text-left pl-4'
                  ]"
                />
                <button
                  type="button"
                  :class="[
                    'px-4 py-3 text-gray-400 cursor-pointer',
                    isRTL
                      ? 'order-first sm:order-first text-right sm:text-right'
                      : 'order-last sm:order-last text-right sm:text-left'
                  ]"
                  @click="toggleConfirmPasswordVisibility"
                  :aria-pressed="showConfirmPassword"
                  :aria-label="
                    showConfirmPassword ? t('new-password.hide_password') : t('new-password.show_password')
                  "
                >
                  <svg
                    v-if="showConfirmPassword"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m0 0a10.05 10.05 0 013.755 3.755M3 3l18 18"
                    />
                  </svg>
                  <svg
                    v-else
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </button>
              </div>
              <p v-if="fieldErrors.confirmPassword" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.confirmPassword }}
              </p>
            </div>

            <!-- CTA -->
            <button
              type="submit"
              :disabled="isLoading"
              class="w-full rounded-xl bg-linear-to-l from-[#15C472] from-[0.05%] to-[#0A717E] to-[99.95%] py-4 text-white text-lg font-semibold transition-all duration-300 hover:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
              <span class="text-[20px] font-semibold">{{ isLoading ? t('new-password.loading') : t('new-password.submit') }}</span>
            </button>
          </form>
        </div>
      </div>

    
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from "vue";
  import langSwitch from "~/components/langSwitch.vue";
  import { submitApiForm } from "~/composables/useApiFetch";
  
  definePageMeta({
    layout: "auth-clean",
  });
  
  const { showToast } = useCustomToast();
  const { t, locale } = useI18n();
  const route = useRoute();
  
  const isRTL = computed(() => locale.value === "ar");
  
  // Query params
  const code = ref<string>((route.query.code as string) || "");
  const phone = ref<string>((route.query.phone as string) || "");
  const countryCode = ref<string>((route.query.country_code as string) || "");
  const iso = ref<string>((route.query.iso as string) || "");
  
  // Form fields
  const password = ref("");
  const confirmPassword = ref("");
  const showPassword = ref(false);
  const showConfirmPassword = ref(false);
  const isLoading = ref(false);
  
  // Errors
  const fieldErrors = ref({
    password: "",
    confirmPassword: "",
  });
  
  // Toggle visibility
  const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value;
  };
  
  const toggleConfirmPasswordVisibility = () => {
    showConfirmPassword.value = !showConfirmPassword.value;
  };
  
  // Validation
  const validatePassword = () => {
    if (!password.value || password.value.length < 8) {
      fieldErrors.value.password = t("register.validation.password_min");
      return false;
    }
  
    fieldErrors.value.password = "";
  
    if (confirmPassword.value) {
      validateConfirmPassword();
    }
  
    return true;
  };
  
  const validateConfirmPassword = () => {
    if (!confirmPassword.value) {
      fieldErrors.value.confirmPassword = t(
        "register.validation.confirm_password_required"
      );
      return false;
    }
  
    if (password.value !== confirmPassword.value) {
      fieldErrors.value.confirmPassword = t(
        "register.validation.password_mismatch"
      );
      return false;
    }
  
    fieldErrors.value.confirmPassword = "";
    return true;
  };
  
  // Input handlers (no restrictions)
  const handlePasswordInput = () => {
    if (fieldErrors.value.password) {
      validatePassword();
    }
  };
  
  const handleConfirmPasswordInput = () => {
    if (fieldErrors.value.confirmPassword) {
      validateConfirmPassword();
    }
  };
  
  // Re-validate on language change
  watch(
    () => locale.value,
    () => {
      if (fieldErrors.value.password) validatePassword();
      if (fieldErrors.value.confirmPassword) validateConfirmPassword();
    }
  );
  
  // Submit
  const handleSubmit = async (event?: Event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
  
    if (!code.value || !phone.value || !countryCode.value || !iso.value) {
      showToast("error", t("new-password.errors.incomplete_info"));
      return;
    }
  
    const isPasswordValid = validatePassword();
    const isConfirmPasswordValid = validateConfirmPassword();
  
    if (!isPasswordValid || !isConfirmPasswordValid) {
      return;
    }
  
    const fd = new FormData();
    fd.append("code", code.value);
    fd.append("phone", phone.value);
    fd.append("country_code", countryCode.value);
    fd.append("iso", iso.value);
    fd.append("password", password.value);
  
    isLoading.value = true;
  
    try {
      const { data, error }: any = await submitApiForm("reset-password", fd);
  
      if (error) {
        showToast(
          "error",
          error?.msg || t("new-password.errors.reset_error")
        );
        return;
      }
  
      if (data?.key === "success") {
        showToast(
          "success",
          data.msg || t("new-password.success.password_reset")
        );
  
        setTimeout(() => {
          navigateTo("/login", { replace: true });
        }, 1500);
      } else {
        showToast(
          "error",
          data?.msg || t("new-password.errors.reset_failed")
        );
      }
    } catch (err: any) {
      console.error(err);
      showToast(
        "error",
        err?.data?.msg || t("new-password.errors.reset_error")
      );
    } finally {
      isLoading.value = false;
    }
  };
  </script>
  

<style scoped></style>
