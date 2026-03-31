<template>
  <div class="space-y-6">
    <div class="flex flex-col items-center justify-center py-8 sm:py-12">
      <!-- Illustration Section -->
      <div class="relative w-full max-w-md mb-8 sm:mb-12">
        <div class="relative flex items-center justify-center">
          <!-- Calculator Illustration -->
          <div class="w-60 h-60 sm:w-80 sm:h-80">
            <img src="/images/recharge-img.svg" alt="" aria-hidden="true" class="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <!-- Payment Form Section -->
      <div class="w-full max-w-md space-y-6">
        <!-- Total Amount Heading -->
        <div class="text-right">
          <h2 class="text-xl sm:text-2xl font-bold text-gray-800 mb-4">
            {{ t('profile.commission.total_amount') }}
          </h2>
        </div>

        <!-- Input Field -->
        <div>
          <input 
            :model-value="commissionAmount" 
            :min="1"
            @input="handleAmountInput" 
            type="number"
            :placeholder="t('profile.commission.enter_amount')"
            :class="[
              'w-full px-4 py-3 sm:py-4 border rounded-xl text-right text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-[#15c472] focus:border-transparent placeholder:text-gray-400',
              validationError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
            ]" />
        </div>

        <!-- Display Amount -->
        <div class="flex items-center justify-center gap-2">
          <span class="text-green-600 text-3xl sm:text-4xl font-bold">
            {{
              calculatedFee !== null && commissionAmount
                ? (Number(calculatedFee) - Number(commissionAmount)).toFixed(2)
                : 0
            }}
          </span>
          <img src="/icons/green-currency.svg" alt="" aria-hidden="true" class="w-8 h-8 sm:w-10 sm:h-10" />
        </div>

        <!-- Loading State for Calculation -->
        <!-- <div v-if="isCalculatingFee" class="text-center">
          <div class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-[#15c472]"></div>
          <p class="text-gray-600 text-sm mt-2">
            {{ t('profile.commission.calculating_fees') }}
          </p>
        </div> -->

        <!-- Error State -->
        <div v-if="feeCalculationError" class="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
          <p class="text-red-600 text-sm">
            {{ feeCalculationError }}
          </p>
        </div>

        <!-- Calculated Fee Info -->
        <!-- <div v-if="calculatedFee !== null && commissionAmount"
          class="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
          <p class="text-blue-800 text-sm font-semibold">
            {{ t('profile.commission.fee_amount', { amount: (Number(calculatedFee) - Number(commissionAmount)).toFixed(2) }) }}
          </p>
        </div> -->

        <!-- Pay Button -->
        <button type="button" @click="$emit('pay')" :disabled="isCalculatingFee ||
          isPayingFee ||
          !commissionAmount ||
          parseFloat(commissionAmount) <= 0 ||
          validationError !== null
          "
          class="w-full bg-linear-to-r from-teal-600 to-green-500 text-white text-base sm:text-lg font-semibold py-3 sm:py-4 rounded-xl shadow-lg hover:from-teal-700 hover:to-green-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
          <span v-if="isPayingFee" class="animate-spin">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </span>
          <span>{{ isPayingFee ? t('profile.commission.processing_payment') : t('profile.commission.pay') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === 'ar');

const MAX_AMOUNT = 9000000;
const validationError = ref<string | null>(null);

interface Props {
  commissionAmount: string;
  calculatedFee: number | null;
  isCalculatingFee: boolean;
  isPayingFee: boolean;
  feeCalculationError: string | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  "update:commission-amount": [value: string];
  pay: [];
}>();

const handleAmountInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  let value = target.value;
  
  // Remove any non-digit characters except decimal point
  value = value.replace(/[^\d.]/g, '');
  
  // If empty or just decimal point, allow it
  if (value === '' || value === '.') {
    validationError.value = null;
    emit("update:commission-amount", value);
    return;
  }
  
  // Parse the value as a number
  const numValue = parseFloat(value);
  
  // Check if it's a valid number
  if (isNaN(numValue)) {
    validationError.value = null;
    emit("update:commission-amount", value);
    return;
  }
  
  // Check if amount is positive
  if (numValue <= 0) {
    validationError.value = null;
    emit("update:commission-amount", value);
    return;
  }
  
  // Check if amount exceeds maximum
  if (numValue > MAX_AMOUNT) {
    validationError.value = t('profile.commission.validation.max_amount');
    // Limit the value to max amount to prevent invalid input
    value = MAX_AMOUNT.toString();
  } else {
    validationError.value = null;
  }
  
  emit("update:commission-amount", value);
};
</script>
