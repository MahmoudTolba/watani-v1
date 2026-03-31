<template>
<section class="w-full max-w-[1920px] 2xl:max-w-[2200px] mx-auto py-10 sm:py-14 lg:py-16 xl:py-20 px-4 sm:px-6 lg:px-8 2xl:px-14">
  <div class="grid lg:grid-cols-2 2xl:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 xl:gap-16 2xl:gap-24 items-center">
      <!-- Text -->
      <div :class="isRTL ? 'text-right' : 'text-left'" class="w-full max-w-none xl:max-w-[920px] 2xl:max-w-[1050px]">
     <h3 class="text-[#4E4C4C] text-xl sm:text-2xl xl:text-3xl 2xl:text-4xl font-semibold mb-3 sm:mb-4 xl:mb-6 leading-8 xl:leading-10">
          {{ t('about-us.title') }}
        </h3>
   
    <div
      v-if="aboutContent"
      class="about-content text-[#161616] text-base sm:text-lg xl:text-xl leading-8 sm:leading-9 xl:leading-10"
      v-html="aboutContent"
    ></div>
      </div>
      <!-- Image -->
  <div class="relative w-full hidden lg:block justify-self-center">
        <div
      class="absolute -top-3 -left-3 w-full h-full bg-[linear-gradient(270deg,#15C472_0.05%,#0A717E_99.95%)] rounded-xl -z-10"
        ></div>
        <img
          src="/images/aboutus-img.png"
          :alt="t('about-us.image_alt')"
          class="relative rounded-xl shadow-2xl w-full max-w-[780px] 2xl:max-w-[940px] max-h-[560px] 2xl:max-h-[700px] object-cover"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
interface ApiResponse<T> {
  key: string;
  msg?: string;
  data: T;
}

const aboutContent = ref<string | null>(null);
  const isLoadingAbout = ref(false);



const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");
const fetchAboutContent = async () => {
  try {
    const response = await $fetch<ApiResponse<string>>(
      "https://backend.wattani-sa.com/api/v1/about",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": locale.value,
          "lang": locale.value,

        },
      }
    );

    if (response && response.key === "success" && response.data) {
      aboutContent.value = response.data;
    } else {
      throw new Error(response?.msg || "فشل في تحميل صفحة من نحن");
    }
  }  finally {
    isLoadingAbout.value = false;
  }
};

onMounted(() => {
  fetchAboutContent();
});

// Landing page data
// const { landingPageData, isLoading, error, ensureLandingPageData } = useLandingPage();
// const newaboutData = fetchAboutContent();

// const aboutData = computed(() => landingPageData.value?.about);

// Check if content has meaningful text (not just empty HTML tags)
// const hasContent = computed(() => {
//   if (!aboutData.value?.content) return false;
//   // Strip HTML tags and check if there's actual text content
//   const textContent = aboutData.value.content
//     .replace(/<[^>]*>/g, '') // Remove HTML tags
//     .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
//     .trim();
//   return textContent.length > 0;
// });

// SSR-friendly fetch to keep server and client markup aligned
// await ensureLandingPageData(); 
</script>

<style scoped>
.about-content :deep(p) {
  margin-bottom: 0.9rem;
}

.about-content :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
