<template>
  <div
    class="min-h-screen bg-white flex items-stretch justify-center overflow-hidden font-ge text-2xl text-dark"
  >
    <div
      class="flex flex-col lg:flex-row w-full h-screen overflow-hidden"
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
        class="w-full lg:w-1/2 flex flex-col px-6 sm:px-12 lg:px-16 py-10 overflow-y-auto"
        style="position: relative; z-index: 1;"
      >
        <div class="w-full max-w-2xl mx-auto space-y-8 my-auto">
          <!-- Language switcher -->
          <div class="flex justify-end">
            <langSwitch />
          </div>

          <!-- Title -->
          <div class="text-center">
            <h1 class="text-3xl sm:text-4xl font-semibold text-[#0b9a78]">
              {{ $t('register.title') }}
            </h1>
          </div>

          <!-- Form -->
          <form class="space-y-6" @submit.prevent="handleSubmit" novalidate>
            <!-- Avatar Upload -->
            <div class="flex justify-center mb-6">
              <div class="relative">
                <div
                  class="relative w-32 h-32 rounded-lg overflow-hidden cursor-pointer group"
                  @click="triggerFileInput"
                >
                  <img
                    :src="avatarPreview || '/images/profile-avatar.png'"
                    alt="Profile Avatar"
                    class="w-full h-full object-cover"
                  />
                  <!-- Camera Icon Overlay -->
                  <div
                    class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  >
                    <div
                      class="w-10 h-10 rounded-full bg-[#15c472] flex items-center justify-center"
                    >
                     <img src="/icons/Camera.svg" alt="camera" class="w-6 h-6 text-white">
                    </div>
                  </div>
                </div>
                <!-- Camera Icon Badge -->
                <div
                  :class="[
                    'absolute bottom-0 w-10 h-10 rounded-full bg-[#15c472] flex items-center justify-center cursor-pointer shadow-lg hover:bg-[#12a866] transition-colors',
                    isRTL ? 'right-0' : 'left-0'
                  ]"
                  @click.stop="triggerFileInput"
                >
                  <img src="/icons/Camera.svg" alt="camera" class="w-6 h-6 text-white">
                </div>
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handleAvatarChange"
                />
              </div>
            </div>

            <!-- Client Name -->
            <div class="space-y-3">
              <label
                :class="[
                  'text-base font-medium text-dark flex items-center gap-1',
                  isRTL ? 'justify-start' : 'justify-start'
                ]"
                for="clientName"
              >
              {{ $t('register.client_name') }}
              <span class="text-red-500">*</span>
              </label>
              <input
                id="clientName"
                v-model="form.clientName"
                type="text"
                :placeholder="$t('register.client_name_placeholder')"
                @blur="validateClientName"
                @input="handleClientNameInput"
                :class="[
                  'w-full rounded-2xl bg-transparent border px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                  fieldErrors.clientName 
                    ? 'border-red-500 focus-within:border-red-500' 
                    : 'border-gray-200 focus-within:border-[#0ab07d]',
                  isRTL ? 'text-right' : 'text-left'
                ]"
              />
              <p v-if="fieldErrors.clientName" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.clientName }}
              </p>
            </div>

            <!-- Phone number -->
            <div class="space-y-3">
              <PhoneNumberInput
                ref="phoneInputRef"
                v-model="form.phone"
                v-model:countryCode="form.countryCode"
                v-model:iso="form.iso"
                appearance="auth"
                :label="$t('register.phone_number')"
                :placeholder="$t('register.phone_number_placeholder')"
                :required="true"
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

            <!-- Email -->
            <div class="space-y-3">
              <label
                :class="[
                  'text-base font-medium text-dark flex items-center gap-1',
                  isRTL ? 'justify-start' : 'justify-start'
                ]"
                for="email"
              >
                {{ $t('register.email') }}
              </label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                :placeholder="$t('register.email_placeholder')"
                @blur="validateEmail"
                @input="handleEmailInput"
                :class="[
                  'w-full rounded-2xl bg-transparent border px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                  fieldErrors.email 
                    ? 'border-red-500 focus-within:border-red-500' 
                    : 'border-gray-200 focus-within:border-[#0ab07d]',
                  isRTL ? 'text-right' : 'text-left'
                ]"
              />
              <p v-if="fieldErrors.email" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.email }}
              </p>
            </div>

            <!-- City -->
            <div class="space-y-3">
              <label
                :class="[
                  'text-base font-medium text-dark flex items-center gap-1',
                  isRTL ? 'justify-start' : 'justify-start'
                ]"
                for="city"
              >
                {{ $t('register.city') }}
                <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <select
                  id="city"
                  v-model="form.city"
                  :disabled="isLoadingCities"
                  @change="validateCity"
                  @blur="validateCity"
                  :class="[
                    'w-full rounded-2xl bg-transparent border px-4 py-3 focus:outline-none text-dark appearance-none disabled:opacity-50 disabled:cursor-not-allowed',
                    fieldErrors.city 
                      ? 'border-red-500 focus-within:border-red-500' 
                      : 'border-gray-200 focus-within:border-[#0ab07d]',
                    isRTL ? 'text-right pr-10' : 'text-left pl-10'
                  ]"
                >
                  <option value="" :disabled="isLoadingCities">{{ isLoadingCities ? $t('register.city_loading') : $t('register.city_placeholder') }}</option>
                  <option
                    v-for="city in cities"
                    :key="city.id"
                    :value="city.id.toString()"
                  >
                    {{ city.name }}
                  </option>
                </select>
                <div
                  :class="[
                    'absolute top-1/2 transform -translate-y-1/2 pointer-events-none',
                    isRTL ? 'left-3' : 'right-3'
                  ]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Location -->
            <div class="space-y-3">
              <label
                :class="[
                  'text-base font-medium text-dark flex items-center gap-1 cursor-pointer',
                  isRTL ? 'justify-start' : 'justify-start'
                ]"
                for="location"
                @click="openLocationModal"
              >
                {{ $t('register.location') }}
                <span class="text-red-500">*</span>
              </label>
              <div class="relative" @click="openLocationModal">
                <input
                  id="location"
                  v-model="form.location"
                  type="text"
                  :placeholder="$t('register.location_placeholder')"
                  readonly
                  @focus="validateLocation"
                  :class="[
                    'w-full cursor-pointer rounded-2xl bg-transparent border px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                    fieldErrors.location 
                      ? 'border-red-500 focus-within:border-red-500' 
                      : 'border-gray-200 focus-within:border-[#0ab07d]',
                    isRTL ? 'text-right pl-10' : 'text-left pr-10'
                  ]"
                />
                <div
                  :class="[
                    'absolute top-1/2 transform -translate-y-1/2 pointer-events-none',
                    isRTL ? 'left-3' : 'right-3'
                  ]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
              </div>
              <p v-if="fieldErrors.location" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.location }}
              </p>
            </div>

            <!-- Password -->
            <div class="space-y-3">
              <label
                :class="[
                  'text-base font-medium text-dark flex items-center gap-1',
                  isRTL ? 'justify-start' : 'justify-start'
                ]"
                for="password"
              >
                {{ $t('register.password') }}
                <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  :placeholder="$t('register.password_placeholder')"
                  @blur="validatePassword"
                  @input="handlePasswordInput"
                  :class="[
                    'w-full rounded-2xl bg-transparent border px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                    fieldErrors.password 
                      ? 'border-red-500 focus-within:border-red-500' 
                      : 'border-gray-200 focus-within:border-[#0ab07d]',
                    isRTL ? 'text-right pl-10' : 'text-left pr-10'
                  ]"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  :class="[
                    'absolute top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer',
                    isRTL ? 'left-3' : 'right-3'
                  ]"
                >
                  <svg
                    v-if="!showPassword"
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
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0L12 12m-5.71-5.71L3 3m9 9l3.29 3.29M12 12l5.71 5.71M12 12l-5.71-5.71m11.42 0L21 21"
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
              <label
                :class="[
                  'text-base font-medium text-dark flex items-center gap-1',
                  isRTL ? 'justify-start' : 'justify-start'
                ]"
                for="confirmPassword"
              >
                {{ $t('register.confirm_password') }}
                <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  id="confirmPassword"
                  v-model="form.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  :placeholder="$t('register.confirm_password_placeholder')"
                  @blur="validateConfirmPassword"
                  @input="handleConfirmPasswordInput"
                  :class="[
                    'w-full rounded-2xl bg-transparent border px-4 py-3 focus:outline-none text-dark placeholder:text-gray-400',
                    fieldErrors.confirmPassword 
                      ? 'border-red-500 focus-within:border-red-500' 
                      : 'border-gray-200 focus-within:border-[#0ab07d]',
                    isRTL ? 'text-right pl-10' : 'text-left pr-10'
                  ]"
                />
                <button
                  type="button"
                  @click="showConfirmPassword = !showConfirmPassword"
                  :class="[
                    'absolute top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer',
                    isRTL ? 'left-3' : 'right-3'
                  ]"
                >
                  <svg
                    v-if="!showConfirmPassword"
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
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0L12 12m-5.71-5.71L3 3m9 9l3.29 3.29M12 12l5.71 5.71M12 12l-5.71-5.71m11.42 0L21 21"
                    />
                  </svg>
                </button>
              </div>
              <p v-if="fieldErrors.confirmPassword" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.confirmPassword }}
              </p>
            </div>

            <!-- Terms and Conditions -->
            <div :class="['flex items-start gap-2', isRTL ? 'flex-row' : 'flex-row']">
              <input
                id="terms"
                v-model="form.acceptTerms"
                type="checkbox"
                @change="validateTerms"
                class="mt-1 w-4 h-4 text-[#15c472] border-gray-300 rounded focus:ring-[#15c472] focus:ring-2"
              />
              <label 
                for="terms" 
                :class="[
                  'text-lg cursor-pointer',
                  isRTL ? 'text-right' : 'text-left'
                ]"
              >
                <span class="text-dark">{{ $t('register.accept_terms_prefix') }}</span>
                <NuxtLink 
                  to="/terms" 
                  :class="['text-[#0a9687] hover:underline', isRTL ? 'mr-2' : 'ml-2']"
                  @click.stop
                >
                  {{ $t('register.accept_terms_link') }}
                </NuxtLink>
              </label>
              <p v-if="fieldErrors.acceptTerms" class="text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
                {{ fieldErrors.acceptTerms }}
              </p>
            </div>

            <!-- Error Message -->
            <div
              v-if="errorMessage"
              class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-right"
            >
              {{ errorMessage }}
            </div>

            <!-- Success Message -->
            <div
              v-if="successMessage"
              class="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm text-right"
            >
              {{ successMessage }}
            </div>

            <!-- CTA -->
            <button
              type="submit"
              :disabled="isLoading"
              class="w-full rounded-xl bg-linear-to-l from-[#15C472] from-[0.05%] to-[#0A717E] to-[99.95%] py-4 text-white text-lg font-semibold shadow-[0_15px_30px_rgba(21,196,114,0.3)] transition-all duration-300 hover:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
              <span>{{ isLoading ? $t('register.submitting') : $t('register.submit_button') }}</span>
            </button>
          </form>

          <!-- Secondary actions -->
          <div class="text-center space-y-4">
         
            <p class="text-md text-[#00000]">
              {{ $t('register.already_have_account') }}
              <NuxtLink to="/login" class="text-[#0a9687]">
                {{ $t('register.login_link') }}
              </NuxtLink>
            </p>
          </div>
        </div>
      </div>

   
    </div>

    <LocationModal
      v-model="isLocationModalOpen"
      @confirm="handleLocationConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import PhoneNumberInput from "~/components/shared/PhoneNumberInput.vue";
import langSwitch from "~/components/langSwitch.vue";
import LocationModal from "~/components/modals/LocationModal.vue";
import { fetchApiData } from "~/composables/useApiFetch";
import { phoneDigitsWithoutCountry, validatePhone } from "~/utils/phone";
definePageMeta({
  layout: 'auth-clean'
});
const { showToast} = useCustomToast();
const authStore = useAuthStore();
const { locale, t: $t } = useI18n();
const isRTL = computed(() => locale.value === "ar");

// Computed class for phone input wrapper (matching login page style)
const phoneWrapperClass = computed(() => {
  const baseClass = isRTL.value
    ? "relative flex flex-row-reverse rounded-2xl bg-transparent border overflow-hidden"
    : "relative flex flex-row rounded-2xl bg-transparent border overflow-hidden";
  const errorClass = fieldErrors.value.phone
    ? "border-red-500 focus-within:border-red-500"
    : "border-gray-200 focus-within:border-[#0ab07d]";
  return `${baseClass} ${errorClass}`;
});

// Helper function to translate API error messages
const translateApiMessage = (message: string): string => {
  if (!message) return $t('register.errors.general');
  
  // Map common Arabic API error messages to translation keys
  const errorMap: Record<string, string> = {
    'البريد الالكتروني مستخدم من قبل': $t('register.errors.email_used'),
    'البريد الإلكتروني مستخدم من قبل': $t('register.errors.email_used'),
    'رقم الجوال مستخدم من قبل': $t('register.errors.phone_used'),
    'رقم الهاتف مستخدم من قبل': $t('register.errors.phone_used'),
    'بيانات الدخول غير صحيحة': $t('register.errors.invalid_credentials'),
    'الحساب موجود بالفعل': $t('register.errors.account_exists'),
  };
  
  // Check if message matches any known error
  const translated = errorMap[message.trim()];
  if (translated) return translated;
  
  // If message is already in English or doesn't match, return as is
  // But if locale is English and message is in Arabic, return general error
  if (locale.value === 'en' && /[\u0600-\u06FF]/.test(message)) {
    // Message contains Arabic characters but we're in English mode
    // Try to match common patterns
    if (message.includes('البريد') || message.includes('الالكتروني') || message.includes('مستخدم')) {
      return $t('register.errors.email_used');
    }
    if (message.includes('الجوال') || message.includes('الهاتف') || message.includes('مستخدم')) {
      return $t('register.errors.phone_used');
    }
    return $t('register.errors.general');
  }
  
  return message;
};

const fileInputRef = ref<HTMLInputElement | null>(null);
const avatarPreview = ref<string | undefined>(undefined);
const avatarFile = ref<File | null>(null);
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");
const isLocationModalOpen = ref(false);
const isPhoneValid = ref(false);
const phoneInputRef = ref<InstanceType<typeof PhoneNumberInput> | null>(null);

// Validation errors for each field
const fieldErrors = ref({
  clientName: "",
  phone: "",
  email: "",
  city: "",
  location: "",
  password: "",
  confirmPassword: "",
  acceptTerms: "",
});

// Fetch cities from API
const cities = ref<any[]>([]);
const isLoadingCities = ref(false);

const fetchCities = async () => {
  isLoadingCities.value = true;
  try {
    const { data, error } = await fetchApiData("cities");
    if (error) {
      console.error("Error fetching cities:", error);
      return;
    }
    if (data?.key === "success" && data?.data) {
      // Handle different response structures
      let citiesList = [];
      if (Array.isArray(data.data)) {
        citiesList = data.data;
      } else if (data.data.cities && Array.isArray(data.data.cities)) {
        citiesList = data.data.cities;
      } else if (data.data.city) {
        // If single city object, wrap in array
        citiesList = [data.data.city];
      }
      
      cities.value = citiesList;
      // Don't set default city - let user select manually
    }
  } catch (error) {
    console.error("Error fetching cities:", error);
  } finally {
    isLoadingCities.value = false;
  }
};

const form = ref({
  clientName: "",
  phone: "",
  email: "",
  city: "",
  location: "",
  lat: "31.22200000",
  lng: "34.55550000",
  map_desc: "",
  countryCode: "+966",
  iso: "SA",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
});


// Lock country code to Saudi Arabia
watch(
  () => form.value.countryCode,
  (newCode) => {
    if (newCode !== "+966") {
      form.value.countryCode = "+966";
      form.value.iso = "SA";
    }
  },
  { immediate: true }
);

// Input handlers
const handleClientNameInput = () => {
  if (fieldErrors.value.clientName) {
    validateClientName();
  }
};

const handleEmailInput = () => {
  if (fieldErrors.value.email) {
    validateEmail();
  }
};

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

// Validation functions
const validateClientName = () => {
  if (!form.value.clientName.trim()) {
    fieldErrors.value.clientName = $t('register.validation.name_required');
    return false;
  }
  fieldErrors.value.clientName = "";
  return true;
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
    fieldErrors.value.phone = $t('register.validation.phone_required');
    return false;
  }
  
  // Get digits only and remove leading zero if present
  const digits = form.value.phone.replace(/\D/g, "");
  const cleaned = digits.startsWith("0") ? digits.slice(1) : digits;
  
  // Check for exactly 9 digits - this is the main validation
  if (cleaned.length !== 9) {
    fieldErrors.value.phone = $t('register.validation.phone_exactly_nine');
    return false;
  }
  
  // Must start with 5 or 1
  if (!cleaned.startsWith("5") && !cleaned.startsWith("1")) {
    fieldErrors.value.phone = $t('register.validation.phone_saudi_format');
    return false;
  }
  
  if (!isPhoneValid.value) {
    fieldErrors.value.phone = $t('register.validation.phone_saudi_format');
    return false;
  }
  
  fieldErrors.value.phone = "";
  return true;
};

const validateEmail = () => {
  if (form.value.email && form.value.email.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.value.email)) {
      fieldErrors.value.email = $t('register.validation.email_invalid');
      return false;
    }
  }
  fieldErrors.value.email = "";
  return true;
};

const validateCity = () => {
  if (!form.value.city || !form.value.city.trim()) {
    fieldErrors.value.city = $t('register.validation.city_required');
    return false;
  }
  fieldErrors.value.city = "";
  return true;
};

const validateLocation = () => {
  if (!form.value.location || !form.value.location.trim()) {
    fieldErrors.value.location = $t('register.validation.location_required');
    return false;
  }
  fieldErrors.value.location = "";
  return true;
};

const validatePassword = () => {
  if (!form.value.password || form.value.password.length < 8) {
    fieldErrors.value.password = $t('register.validation.password_min');
    return false;
  }
  fieldErrors.value.password = "";
  // Re-validate confirm password if it has been touched
  if (form.value.confirmPassword) {
    validateConfirmPassword();
  }
  return true;
};

const validateConfirmPassword = () => {
  if (!form.value.confirmPassword) {
    fieldErrors.value.confirmPassword = $t('register.validation.confirm_password_required');
    return false;
  }
  if (form.value.password !== form.value.confirmPassword) {
    fieldErrors.value.confirmPassword = $t('register.validation.password_mismatch');
    return false;
  }
  fieldErrors.value.confirmPassword = "";
  return true;
};

const validateTerms = () => {
  if (!form.value.acceptTerms) {
    fieldErrors.value.acceptTerms = $t('register.validation.terms_required');
    return false;
  }
  fieldErrors.value.acceptTerms = "";
  return true;
};

// Watch for language changes and re-translate error messages
watch(
  () => locale.value,
  () => {
    // Re-validate all fields with errors to update messages in new language
    if (fieldErrors.value.clientName) validateClientName();
    if (fieldErrors.value.phone) validatePhoneField();
    if (fieldErrors.value.email) validateEmail();
    if (fieldErrors.value.city) validateCity();
    if (fieldErrors.value.location) validateLocation();
    if (fieldErrors.value.password) validatePassword();
    if (fieldErrors.value.confirmPassword) validateConfirmPassword();
    if (fieldErrors.value.acceptTerms) validateTerms();
  }
);

// Fetch cities on mount
onMounted(() => {
  fetchCities();
  // Ensure country code is locked to Saudi Arabia
  form.value.countryCode = "+966";
  form.value.iso = "SA";
});

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (file) {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert($t('register.validation.image_invalid'));
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert($t('register.validation.image_size'));
      return;
    }
    
    avatarFile.value = file;
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      avatarPreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }
};

const { register, login } = useAuth();

// Clear messages after a delay
const clearMessages = () => {
  setTimeout(() => {
    errorMessage.value = "";
    successMessage.value = "";
  }, 5000);
};

const openLocationModal = () => {
  isLocationModalOpen.value = true;
};

const handleLocationConfirm = (locationData: any) => {
  if (locationData) {
    const address =
      locationData.address ||
      `${locationData.lat?.toFixed?.(5) || ""}, ${locationData.lng?.toFixed?.(5) || ""}`;
    form.value.location = address.trim();
    
    // Store lat and lng with 8 decimal places format
    if (locationData.lat) {
      form.value.lat = parseFloat(locationData.lat).toFixed(8);
    }
    if (locationData.lng) {
      form.value.lng = parseFloat(locationData.lng).toFixed(8);
    }
    
    // Store map description (address or location description)
    form.value.map_desc = locationData.address || address || "";
    
    // Clear location error when location is selected
    fieldErrors.value.location = "";
  }
  isLocationModalOpen.value = false;
};

// const handleSubmit = async (event: Event) => {

//   event.preventDefault();
  
//   // Reset messages
//   errorMessage.value = "";
//   successMessage.value = "";
//   isLoading.value = true;
  
//   try {
//     // Validate required fields
//     if (!form.value.clientName.trim()) {
//       errorMessage.value = "الرجاء إدخال اسم العميل";
//       isLoading.value = false;
//       clearMessages();
//       return;
//     }
    
//     if (!form.value.phone.trim()) {
//       errorMessage.value = "الرجاء إدخال رقم الجوال";
//       isLoading.value = false;
//       clearMessages();
//       return;
//     }
    
//     // Validate password length
//     if (form.value.password.length < 6) {
//       errorMessage.value = "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
//       isLoading.value = false;
//       clearMessages();
//       return;
//     }
    
//     // Validate passwords match
//     if (form.value.password !== form.value.confirmPassword) {
//       errorMessage.value = "كلمات المرور غير متطابقة";
//       isLoading.value = false;
//       clearMessages();
//       return;
//     }
    
//     // Validate terms acceptance
//     if (!form.value.acceptTerms) {
//       errorMessage.value = "يجب الموافقة على الشروط والأحكام";
//       isLoading.value = false;
//       clearMessages();
//       return;
//     }
    
//     // Simulate API call delay
//     await new Promise(resolve => setTimeout(resolve, 1000));
    
//     // Store complete registration data including password for login verification
//     const registrationData = {
//       id: Date.now().toString(),
//       name: form.value.clientName,
//       phone: form.value.phone,
//       countryCode: "+966", // Default country code
//       email: form.value.email,
//       city: form.value.city,
//       location: form.value.location,
//       password: form.value.password, // Store password for login verification
//       avatar: avatarPreview.value || "/images/profile-avatar.png",
//       isVerified: false, // Will be set to true after OTP verification
//     };
    
//     // Store registration data in localStorage (temporary until OTP verification)
//     if (process.client) {
//       localStorage.setItem('pendingRegistration', JSON.stringify(registrationData));
//     }
    
//     successMessage.value = "تم إنشاء الحساب بنجاح! جاري التوجيه...";
//     clearMessages();
    
//     // Navigate to OTP verification page with phone number
//     setTimeout(() => {
//       navigateTo({
//         path: "/register-otp",
//         query: { phone: form.value.phone }
//       });
//     }, 500);
    
//   } catch (error: any) {
//     console.error("Registration error:", error);
//     errorMessage.value = error?.message || "حدث خطأ أثناء إنشاء الحساب. الرجاء المحاولة مرة أخرى.";
//     isLoading.value = false;
//     clearMessages();
//   } finally {
//     isLoading.value = false;
//   }
// };
const handleSubmit = async () => {
  // Validate all fields
  const isClientNameValid = validateClientName();
  const isPhoneValidField = validatePhoneField();
  const isEmailValid = validateEmail();
  const isCityValid = validateCity();
  const isLocationValid = validateLocation();
  const isPasswordValid = validatePassword();
  const isConfirmPasswordValid = validateConfirmPassword();
  const isTermsValid = validateTerms();
  
  if (!isClientNameValid || !isPhoneValidField || !isEmailValid || !isCityValid || 
      !isLocationValid || !isPasswordValid || !isConfirmPasswordValid || !isTermsValid) {
    // Scroll to first error
    const firstErrorField = Object.keys(fieldErrors.value).find(key => fieldErrors.value[key as keyof typeof fieldErrors.value]);
    if (firstErrorField) {
      const element = document.getElementById(firstErrorField === 'clientName' ? 'clientName' : 
        firstErrorField === 'phone' ? 'phone-input-+966' : firstErrorField);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
    }
    return;
  }

  isLoading.value = true;
  
  const fd = new FormData();
  fd.append("name", form.value.clientName.trim());
  const cleanPhone = phoneDigitsWithoutCountry(form.value.phone, form.value.countryCode);
  fd.append("phone", cleanPhone);
  if (form.value.email) {
    fd.append("email", form.value.email);
  }
  fd.append("city", form.value.city.trim());
  fd.append("city_id", form.value.city);
  fd.append("location", form.value.location || "");
  fd.append("lat", form.value.lat || "31.22200000");
  fd.append("lng", form.value.lng || "34.55550000");
  fd.append("map_desc", form.value.map_desc || form.value.location || "");
  fd.append("password", form.value.password);
  fd.append("password_confirmation", form.value.confirmPassword);
  // Remove the + sign from country code for API
  const countryCode = form.value.countryCode.replace('+', '');
  fd.append("country_code", countryCode);
  fd.append("device_id", "514789632");
  fd.append("device_type", "web");
  fd.append("lang", "ar");
  fd.append("iso", form.value.iso); 
  if (avatarFile.value) {
    fd.append("avatar", avatarFile.value);
  }
  
  try {
    const { data, error }: any = await submitApiForm("sign-up", fd);
    if ( error ) {
      console.error("Registration error:", error);
      const errorMessage = error.msg || error.message || $t('register.errors.general');
      showToast("error", translateApiMessage(errorMessage));
      isLoading.value = false;
      return;
    }
    if ( data.key === "needActive" ) {
      showToast("success", data.msg || $t('register.success.account_created'));
      // Updating the user data from store
      authStore.updateUserData(data.data);
      navigateTo({
        name: "register-otp",
        query: { phone: cleanPhone }
      });
    } else {
      const errorMessage = data.msg || $t('register.errors.general');
      showToast("error", translateApiMessage(errorMessage));
      isLoading.value = false;
      return;
    }
  } catch (err) {
    console.error("Registration exception:", err);
    showToast("error", $t('register.errors.general'));
    isLoading.value = false;
    return;
  }
  isLoading.value = false;
}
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

/* Hide scrollbar for form column */
.overflow-y-auto {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.overflow-y-auto::-webkit-scrollbar {
  display: none; /* Chrome, Safari and Opera */
}
</style>
