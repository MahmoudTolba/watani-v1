<template>
  <section
    class="w-full py-14 sm:py-20 px-4 sm:px-6 bg-[linear-gradient(270deg,#15C472_0.05%,#0A717E_99.95%)]"
  >
    <div
      class="container mx-auto grid md:grid-cols-2 gap-10 lg:gap-15 items-center"
    >
      <!-- Phones / App Mockup -->
      <div class="flex justify-center hidden 2xl:block xl:block lg:block">
        <img
          src="/images/mobile-imgs.png"
          alt="App Mockup"
          class="w-full h-full object-cover"
        />
      </div>
      <!-- Text Section -->
      <div
        class="text-white"
        :class="isRTL ? 'text-right' : 'text-left'"
        :dir="isRTL ? 'rtl' : 'ltr'"
      >
        <h1
          class="text-2xl sm:text-3xl lg:text-4xl font-bold leading-9 sm:leading-[52px] mb-4 sm:mb-6"
        >
          {{ t("mobile-section.title") }}
        </h1>

        <ClientOnly>
          <p
            v-if="isLoading"
            class="leading-8 sm:leading-10 mb-4 text-lg sm:text-2xl text-gray-300"
          >
            {{ t("mobile-section.loading") }}
          </p>
          <p
            v-else-if="error"
            class="leading-8 sm:leading-10 mb-4 text-lg sm:text-2xl text-red-200"
          >
            {{ error }}
          </p>
        </ClientOnly>
        <p class="leading-8 sm:leading-10 mb-4 text-lg sm:text-2xl">
          {{ t("mobile-section.description") }}
        </p>

        <div
          class="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center md:justify-center mt-8 sm:mt-10"
        >
          <a
            v-if="appLinks?.app_store"
            :href="appLinks.app_store"
            target="_blank"
            rel="noopener noreferrer"
            class="cursor-pointer"
          >
            <img
              src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
              class="h-12 sm:h-16"
              alt="App Store"
            />
          </a>
          <a
            v-if="appLinks?.google_play"
            :href="appLinks.google_play"
            target="_blank"
            rel="noopener noreferrer"
            class="cursor-pointer"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              class="h-12 sm:h-16"
              alt="Google Play"
            />
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted } from "vue";

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");




// Landing page data
const { landingPageData, isLoading, error, fetchLandingPageData } =
  useLandingPage();

const platformAbout = computed(() => landingPageData.value?.platform_about);
const appLinks = computed(() => landingPageData.value?.app_links);

// Non-blocking fetch: keep first paint fast, and avoid useAsyncData on client
onMounted(() => {
  void fetchLandingPageData();
});
</script>
