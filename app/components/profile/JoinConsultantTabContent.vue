<template>
  <div class="space-y-6" :dir="isRTL ? 'rtl' : 'ltr'">
    <form @submit.prevent="$emit('submit')" class="space-y-6">
      <!-- CV PDF Upload -->
      <div class="space-y-2">
        <label
          for="cvFile"
          class="block text-sm sm:text-base font-bold text-gray-800"
          :class="isRTL ? 'text-right' : 'text-left'"
        >
          {{ $t('profile.join_consultant.cv_label') }}
          <span class="text-red-500">*</span>
        </label>
        <label
          for="cvFile"
          class="block max-w-xs border border-gray-300 rounded-xl p-3 sm:p-4 cursor-pointer hover:border-[#15c472] transition-colors bg-white"
        >
          <input
            id="cvFile"
            type="file"
            accept=".pdf"
            @change="
              $emit(
                'cv-file-change',
                ($event.target as HTMLInputElement).files?.[0]
              )
            "
            class="hidden"
          />
          <div class="flex flex-col items-center justify-center gap-2">
            <img
              src="/icons/pdf-uploader.svg"
              alt=""
              aria-hidden="true"
              class="w-4 h-4"
            />
            <span class="text-gray-600 text-xs sm:text-sm">
              {{ cvFileName || $t('profile.join_consultant.cv_placeholder') }}
            </span>
          </div>
        </label>
      </div>

      <!-- Consultant Proof PDF Upload -->
      <div class="space-y-2">
        <label
          for="proofFile"
          class="block text-sm sm:text-base font-bold text-gray-800"
          :class="isRTL ? 'text-right' : 'text-left'"
        >
          {{ $t('profile.join_consultant.proof_label') }}
          <span class="text-red-500">*</span>
        </label>
        <label
          for="proofFile"
          class="block max-w-xs border border-gray-300 rounded-xl p-3 sm:p-4 cursor-pointer hover:border-[#15c472] transition-colors bg-white"
        >
          <input
            id="proofFile"
            type="file"
            accept=".pdf"
            @change="
              $emit(
                'proof-file-change',
                ($event.target as HTMLInputElement).files?.[0]
              )
            "
            class="hidden"
          />
          <div class="flex flex-col items-center justify-center gap-2">
            <img
              src="/icons/pdf-uploader.svg"
              alt=""
              aria-hidden="true"
              class="w-4 h-4"
            />
            <span class="text-gray-600 text-xs sm:text-sm">
              {{ proofFileName || $t('profile.join_consultant.proof_placeholder') }}
            </span>
          </div>
        </label>
      </div>

      <!-- Consultation Cost -->
      <div class="space-y-2">
        <label
          for="consultationCost"
          class="block text-sm sm:text-base font-bold text-gray-800"
          :class="isRTL ? 'text-right' : 'text-left'"
        >
          {{ $t('profile.join_consultant.consultation_cost_label') }}
          <span class="text-red-500">*</span>
        </label>
        <input
          id="consultationCost"
          :value="form.consultationCost"
          @input="
            $emit('update:form', {
              ...form,
              consultationCost: ($event.target as HTMLInputElement).value,
            })
          "
          type="text"
          inputmode="decimal"
          pattern="[0-9٠-٩.,]*"
          :placeholder="$t('profile.join_consultant.consultation_cost_placeholder')"
          class="w-full px-4 py-3 border border-gray-300 rounded-xl text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-[#15c472] focus:border-transparent placeholder:text-gray-400"
          :class="isRTL ? 'text-right' : 'text-left'"
        />
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isSubmitting"
        class="w-full bg-gradient-to-r from-teal-600 to-green-500 text-white text-base sm:text-lg font-semibold py-3 sm:py-4 rounded-xl shadow-lg hover:from-teal-700 hover:to-green-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="isSubmitting">{{ $t('profile.join_consultant.submitting') }}</span>
        <span v-else>{{ $t('profile.join_consultant.submit_button') }}</span>
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface JoinConsultantForm {
  consultationCost: string;
}

interface Props {
  form: JoinConsultantForm;
  cvFileName: string;
  proofFileName: string;
  isSubmitting: boolean;
}

defineProps<Props>();
defineEmits<{
  "update:form": [form: JoinConsultantForm];
  "cv-file-change": [file: File | undefined];
  "proof-file-change": [file: File | undefined];
  submit: [];
}>();

const { locale } = useI18n();
const isRTL = computed(() => locale.value === 'ar');
</script>
