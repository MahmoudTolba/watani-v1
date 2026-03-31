<script setup lang="ts">
import { useToast } from "primevue/usetoast";
import { computed, ref, watch } from "vue";
import PhoneNumberInput from "~/components/shared/PhoneNumberInput.vue";
import { formatPhoneForSubmission, validatePhone } from "~/utils/phone";

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");

const toast = useToast();

const form = reactive({
  firstName: "",
  countryCode: "+966",
  phone: "",
  message: "",
});

const isLoading = ref(false);
const isPhoneValid = ref(false);
const phoneInputRef = ref<InstanceType<typeof PhoneNumberInput> | null>(null);

// Validation errors
const errors = reactive({
  firstName: "",
  phone: "",
  message: "",
});

// Validation functions
const validateFirstName = () => {
  if (!form.firstName || form.firstName.trim() === "") {
    errors.firstName = t("contact-us.errors.name_required");
    return false;
  }
  errors.firstName = "";
  return true;
};

const validatePhoneField = () => {
  if (!form.phone || form.phone.trim() === "") {
    errors.phone = t("contact-us.errors.phone_required");
    return false;
  }
  if (!validatePhone(form.phone, form.countryCode) || !isPhoneValid.value) {
    errors.phone =
      form.countryCode === "+966"
        ? t("contact-us.errors.phone_saudi")
        : t("contact-us.errors.phone_invalid");
    return false;
  }
  errors.phone = "";
  return true;
};

const validateMessage = () => {
  if (!form.message || form.message.trim() === "") {
    errors.message = t("contact-us.errors.message_required");
    return false;
  }
  errors.message = "";
  return true;
};

const validateForm = () => {
  const isFirstNameValid = validateFirstName();
  const isPhoneValidField = validatePhoneField();
  const isMessageValid = validateMessage();
  
  return isFirstNameValid && isPhoneValidField && isMessageValid;
};

// Re-generate validation messages when locale changes (so errors don't stay in the old language)
watch(
  locale,
  () => {
    if (errors.firstName) validateFirstName();
    if (errors.phone) validatePhoneField();
    if (errors.message) validateMessage();
  },
  { flush: "post" }
);

// Watch phone changes to validate
watch(() => form.phone, () => {
  if (errors.phone) {
    validatePhoneField();
  }
});

// Watch phone validity to clear errors when valid
watch(isPhoneValid, (valid) => {
  if (valid && form.phone) {
    errors.phone = "";
  }
});

interface ApiResponse {
  key: string;
  msg?: string;
  data?: any;
}

const submitForm = async () => {
  // Validate all fields before submission
  if (!validateForm()) {
    return;
  }

  isLoading.value = true;

  try {
    const phoneForApi =
      phoneInputRef.value?.formatForApi({ includePlus: true }) ||
      formatPhoneForSubmission(form.phone, form.countryCode, { includePlus: true });

    const response = await $fetch<ApiResponse>("https://backend.wattani-sa.com/api/v1/contact-us-send-message", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: {
        firstName: form.firstName,
        phone: phoneForApi,
        subject: `${t("contact-us.subject_prefix")} ${form.firstName}`,
        message: form.message,
      },
    });

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t("contact-us.toast.success"),
        detail: response.msg || t("contact-us.success.message_sent"),
        life: 3000,
      });

      form.firstName = "";
      form.countryCode = "+966";
      form.phone = "";
      form.message = "";
      isPhoneValid.value = false;
      // Clear validation errors
      errors.firstName = "";
      errors.phone = "";
      errors.message = "";
    } else {
      throw new Error(response?.msg || t("contact-us.errors.send_failed"));
    }
  } catch (error: any) {
    console.error("Error sending message:", error);
    toast.add({
      severity: "error",
      summary: t("contact-us.toast.error"),
      detail: error?.data?.msg || error?.message || t("contact-us.errors.send_error"),
      life: 3000,
    });
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="contact-us-page w-full flex justify-center p-6 md:p-20">
    <div class="contact-us-container w-[1300px]">
      <!-- Header -->
      <h1 class="contact-us-title text-[32px] md:text-3xl font-bold mb-8" :class="isRTL ? 'text-right' : 'text-left'">
        {{ t('contact-us.title') }}
      </h1>

      <p class="contact-us-description text-[#4E4C4C] text-[20px] font-medium leading-relaxed mb-10" :class="isRTL ? 'text-right' : 'text-left'">
        {{ t('contact-us.description') }}
      </p>

    <form @submit.prevent="submitForm" class="contact-us-form space-y-8">
      <!-- Name & Phone Row -->
      <div class="contact-us-row grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- First Name / Client Name -->
        <div>
          <label
            class="contact-us-label block text-black-600 text-[20px] font-medium mb-2"
            :class="isRTL ? 'text-right' : 'text-left'"
          >
            {{ t("contact-us.name") }} <span class="text-red-600">*</span>
          </label>
          <input
            v-model="form.firstName"
            type="text"
            :placeholder="t('contact-us.name_placeholder')"
            @blur="validateFirstName"
            @input="errors.firstName && validateFirstName()"
            class="contact-us-field w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
            :class="[
              isRTL ? 'text-right' : 'text-left',
              errors.firstName ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300'
            ]"
          />
          <p v-if="errors.firstName" class="contact-us-error text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
            {{ errors.firstName }}
          </p>
        </div>

        <div>
          <PhoneNumberInput
            ref="phoneInputRef"
            v-model="form.phone"
            v-model:countryCode="form.countryCode"
            appearance="auth"
            :label="t('contact-us.phone')"
            :placeholder="t('contact-us.phone_placeholder')"
            :required="false"
            :is-rtl="isRTL"
            :wrapper-class="
              isRTL
                ? `relative flex flex-row-reverse rounded-2xl bg-transparent border overflow-hidden ${
                    errors.phone ? 'border-red-500 focus-within:border-red-500' : 'border-gray-200 focus-within:border-[#0ab07d]'
                  }`
                : `relative flex flex-row rounded-2xl bg-transparent border overflow-hidden ${
                    errors.phone ? 'border-red-500 focus-within:border-red-500' : 'border-gray-200 focus-within:border-[#0ab07d]'
                  }`
            "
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
            @valid="isPhoneValid = $event"
          />
          <p v-if="errors.phone" class="contact-us-error text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
            {{ errors.phone }}
          </p>
        </div>
      </div>

      <!-- Message -->
      <div>
        <label class="contact-us-label block text-black-600 text-[20px] font-medium mb-2" :class="isRTL ? 'text-right' : 'text-left'">
          {{ t("contact-us.message") }} <span class="text-red-600">*</span>
        </label>
        <textarea
          v-model="form.message"
          rows="6"
          :placeholder="t('contact-us.message_placeholder')"
          @blur="validateMessage"
          @input="errors.message && validateMessage()"
          class="contact-us-field contact-us-textarea w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none resize-none transition"
          :class="[
            isRTL ? 'text-right' : 'text-left',
            errors.message ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300'
          ]"
        ></textarea>
        <p v-if="errors.message" class="contact-us-error text-red-500 text-sm mt-1" :class="isRTL ? 'text-right' : 'text-left'">
          {{ errors.message }}
        </p>
      </div>

      <!-- Submit Button -->
      <div class="w-full">
        <button
          type="submit"
          :disabled="isLoading"
          class="contact-us-submit w-full bg-[linear-gradient(270deg,#15C472_0.05%,#0A717E_99.95%)] text-white font-semibold py-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-102 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ isLoading ? t("contact-us.sending") : t("contact-us.send") }}
        </button>
      </div>
    </form>
    </div>
  </div>
</template>

<style scoped>
/* Placeholder styles */
input::placeholder,
textarea::placeholder {
  font-size: 16px;
  color: #737373;
}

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

/* Better readability and spacing on ultra-wide / 4K screens */
@media (min-width: 2560px) {
  .contact-us-page {
    padding-top: 7rem;
    padding-bottom: 7rem;
  }

  .contact-us-container {
    width: min(1900px, 88vw);
  }

  .contact-us-title {
    font-size: 2.75rem;
    line-height: 1.2;
    margin-bottom: 2.5rem;
  }

  .contact-us-description {
    font-size: 1.5rem;
    line-height: 1.9;
    margin-bottom: 2.75rem;
  }

  .contact-us-form {
    row-gap: 2.25rem;
  }

  .contact-us-row {
    column-gap: 2rem;
  }

  .contact-us-label {
    font-size: 1.375rem;
    margin-bottom: 0.75rem;
  }

  .contact-us-field {
    font-size: 1.125rem;
    min-height: 4rem;
    padding: 0.875rem 1.125rem;
  }

  .contact-us-textarea {
    min-height: 15rem;
  }

  .contact-us-error {
    font-size: 1rem;
  }

  .contact-us-submit {
    font-size: 1.25rem;
    min-height: 4.25rem;
  }
}

@media (min-width: 3840px) {
  .contact-us-page {
    padding-top: 8rem;
    padding-bottom: 8rem;
  }

  .contact-us-container {
    width: min(2300px, 86vw);
  }

  .contact-us-title {
    font-size: 3.25rem;
  }

  .contact-us-description {
    font-size: 1.75rem;
    line-height: 2;
  }

  .contact-us-form {
    row-gap: 2.75rem;
  }

  .contact-us-row {
    column-gap: 2.5rem;
  }

  .contact-us-label {
    font-size: 1.5rem;
  }

  .contact-us-field {
    font-size: 1.25rem;
    min-height: 4.5rem;
    padding: 1rem 1.25rem;
  }

  .contact-us-textarea {
    min-height: 17rem;
  }

  .contact-us-error {
    font-size: 1.125rem;
  }

  .contact-us-submit {
    font-size: 1.375rem;
    min-height: 4.75rem;
  }
}
</style>
