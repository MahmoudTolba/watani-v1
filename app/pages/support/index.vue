<template>
  <div class="bg-[#FFFFFF]">
    <div class="mt-8">
      <div>
        <div class="privacy-policy">
          <div class="container">
            <!-- Loading State -->
            <div v-if="isLoading" class="policy-content bg-[#F8F9FA] p-6 rounded-md shadow-md">
              <div class="flex items-center justify-center min-h-[400px]">
                <div class="text-center">
                  <div
                    class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#0a9687] mb-4"
                  ></div>
                  <p class="text-gray-600">{{ t("support.loading") }}</p>
                </div>
              </div>
            </div>

            <!-- Error State -->
            <div v-else-if="error" class="policy-content bg-[#F8F9FA] p-6 rounded-md shadow-md">
              <div class="text-center py-8">
                <p class="text-red-600 mb-4">{{ error }}</p>
                <button
                  @click="fetchSupportContent"
                  class="px-6 py-2 bg-[#0a9687] text-white rounded-md hover:bg-[#088a7b] transition"
                >
                  {{ t("support.retry") }}
                </button>
              </div>
            </div>

            <!-- Content -->
            <div
              v-else-if="supportData"
              class="policy-content bg-[#F8F9FA] p-6 rounded-md shadow-md"
              :dir="locale === 'ar' ? 'rtl' : 'ltr'"
            >
              <h1 class="text-center mb-6 text-3xl font-bold text-gray-800">
                {{ t("support.title") }}
              </h1>
              <div
                class="mb-4 leading-[44px] text-gray-700 support-content"
                :class="locale === 'ar' ? 'text-right' : 'text-left'"
                v-html="normalizedSupportHtml"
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
  middleware: "auth",
});

import { ref, onMounted, computed, watch } from "vue";
import { useI18n } from "vue-i18n";

const { t, locale } = useI18n();

// Reactive state
const isLoading = ref(false);
const error = ref<unknown>(null);
const supportData = ref<unknown>(null);

const normalizedSupportHtml = computed(() => {
  if (!supportData.value) return "";
  return String(supportData.value);
});

// Fetch support content from API
const fetchSupportContent = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    const response: any = await $fetch(
      "https://backend.wattani-sa.com/api/v1/about",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );

    // API response structure: { key: "success", msg: "...", data: "..." }
    if (response && response.key === "success" && response.data) {
      // Clean and sanitize HTML content if needed
      supportData.value = response.data;
    } else {
      throw new Error(response?.msg || t("support.load_error"));
    }
  } catch (err: any) {
    console.error("Error fetching support content:", err);
    error.value =
      err?.data?.message ||
      err?.message ||
      err?.data?.msg ||
      t("support.error_message");
  } finally {
    isLoading.value = false;
  }
};

// Fetch content on component mount
onMounted(() => {
  fetchSupportContent();
});

// Refetch when language changes so content switches locale
watch(
  () => locale.value,
  () => {
    fetchSupportContent();
  }
);
</script>

<style scoped>
.privacy-policy {
  direction: rtl;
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

.support-content {
  word-wrap: break-word;
}

.support-content :deep(p) {
  margin-bottom: 1rem;
}

.support-content :deep(ul),
.support-content :deep(ol) {
  margin-bottom: 1rem;
  padding-right: 1.5rem;
}

.support-content :deep(li) {
  margin-bottom: 0.5rem;
}

.support-content :deep(h1),
.support-content :deep(h2),
.support-content :deep(h3),
.support-content :deep(h4),
.support-content :deep(h5),
.support-content :deep(h6) {
  margin-top: 1.5rem;
  margin-bottom: 1rem;
  font-weight: bold;
}

.support-content :deep(a) {
  color: #0a9687;
  text-decoration: underline;
}

.support-content :deep(a:hover) {
  color: #088a7b;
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
