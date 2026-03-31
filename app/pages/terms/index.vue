<template>
  <div class="bg-[#FFFFFF]">
    <div class="mt-8">
      <div>
        <div class="privacy-policy">
          <div class="container">
            <!-- Loading State -->
            <div v-if="isLoading" class="policy-content bg-white p-6 rounded-md shadow-md">
              <div class="flex items-center justify-center min-h-[400px]">
                <div class="text-center">
                  <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#0a9687] mb-4"></div>
                  <p class="text-gray-600">{{ t('faq_page.loading') }}</p>
                </div>
              </div>
            </div>

            <!-- Error State -->
            <div v-else-if="error" class="policy-content bg-[#F8F9FA] p-6 rounded-md shadow-md">
              <div class="text-center py-8">
                <p class="text-red-600 mb-4">{{ error }}</p>
                <button @click="fetchTermsContent"
                  class="px-6 py-2 bg-[#0a9687] text-white rounded-md hover:bg-[#088a7b] transition">
                  {{ t('faq_page.retry') }}
                </button>
              </div>
            </div>

            <!-- Content -->
            <div
              v-else-if="termsData"
              class="policy-content bg-[#F8F9FA] p-6 rounded-md shadow-md"
              :dir="locale === 'ar' ? 'rtl' : 'ltr'"
            >
              <h1 class="text-center mb-6 text-3xl font-bold text-gray-800">
                {{ t('profile.tabs.terms') }}
              </h1>
              <div
                class="mb-4 leading-[32px] text-gray-700 whitespace-pre-wrap"
                :class="locale === 'ar' ? 'text-right' : 'text-left'"
                v-html="normalizedTermsHtml"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
});

import { ref, onMounted, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const { t, locale } = useI18n();

// Set page title dynamically based on locale
useHead({
  title: computed(() => t('profile.tabs.terms'))
});

// Reactive state
const isLoading = ref(false);
const error = ref<unknown>(null);
// Avoid TS generics in ref to prevent runtime issues if script is treated as JS
const termsData = ref(null);

const normalizedTermsHtml = computed(() => {
  if (!termsData.value) return "";
  return String(termsData.value);
});

// Fetch terms content from API
const fetchTermsContent = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    const response = await $fetch(
      'https://backend.wattani-sa.com/api/v1/terms',
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          lang: locale.value,
          'Accept-Language': locale.value,
        },
      }
    );

    // API response structure: { key: "success", msg: "...", data: "..." }
    if (response && response.key === 'success' && response.data) {
      termsData.value = response.data;
    } else {
      throw new Error(response?.msg || t('faq_page.load_error'));
    }
  } catch (err) {
    console.error('Error fetching terms content:', err);
    error.value = err?.data?.message || err?.message || err?.data?.msg || t('faq_page.error_message');
  } finally {
    isLoading.value = false;
  }
};

// Fetch content on component mount
onMounted(() => {
  fetchTermsContent();
});

// Refetch when language changes so content switches locale
watch(
  () => locale.value,
  () => {
    fetchTermsContent();
  }
);
</script>

<style scoped>
.privacy-policy {
  min-height: calc(100vh - 150px);
  padding: 2rem 0;
  background-color: #FFFFFF;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.policy-content {
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.8;
}

h1 {
  color: #1a365d;
  margin-bottom: 2rem;
  position: relative;
  padding-bottom: 1rem;
}

@media (max-width: 768px) {
  .privacy-policy {
    padding: 1rem;
  }

  h1 {
    font-size: 1.8rem;
    margin-bottom: 1.5rem;
  }

  .policy-content {
    padding: 1.5rem;
  }
}
</style>
