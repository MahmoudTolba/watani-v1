<template>
  <div
    class="relative w-full min-h-[60vh] h-[70vh] sm:h-[80vh] md:h-screen p-4 sm:p-6 lg:p-8"
  >
    <!-- Swiper -->
    <ClientOnly fallback-tag="div">
      <Swiper
        :key="swiperRenderKey"
        ref="swiperRef"
        :modules="[SwiperPagination, SwiperAutoplay]"
        :slides-per-view="1"
        :loop="canLoop"
        :autoplay="
          canLoop
            ? {
                delay: 5000,
                disableOnInteraction: false,
              }
            : false
        "
        :pagination="{
          clickable: true,
          el: '.swiper-pagination',
          bulletClass: 'swiper-pagination-bullet',
          bulletActiveClass: 'swiper-pagination-bullet-active',
        }"
        class="w-full h-full rounded-2xl overflow-hidden"
        :lang="locale"
        :accept-language="locale"
        :dir="locale === 'ar' ? 'rtl' : 'ltr'"

      >
        <!-- Slides from API -->
        <SwiperSlide
          v-for="(slide, index) in displaySlides"
          :key="slide._renderKey"
          class="relative w-full h-full rounded-2xl overflow-hidden"
        >
          <img
            :src="slide.image || FALLBACK_IMAGE"
            :alt="slide.title || 'Landing image'"
            class="w-full h-full object-cover"
            :loading="index === 0 ? 'eager' : 'lazy'"
            :fetchpriority="index === 0 ? 'high' : 'low'"
            decoding="async"
            @error="onImageError"
          />

          <div v-if="slide.title || slide.description"
            class="absolute inset-0 flex items-center justify-center z-20 px-3 sm:px-4"
          >
            <div
              class="w-full max-w-4xl sm:max-w-5xl px-6 sm:px-10 md:px-14 py-4 sm:py-6 rounded-lg
                     border border-white/20 bg-teal-800/40 backdrop-blur-md shadow-lg"
            >
              <h1
                class="text-white text-2xl sm:text-4xl md:text-5xl lg:text-6xl
                       font-bold text-center leading-tight"
              >
                {{ slide.title  }}
              </h1>

              <p
                v-if="slide.description"
                class="mt-4 text-white text-sm sm:text-base md:text-lg text-center"
              >
                {{ slide.description }}
              </p>
            </div>
          </div>
        </SwiperSlide>

        <!-- Pagination -->
        <div class="swiper-pagination bottom-4 md:bottom-8!" />
      </Swiper>
      <template #fallback>
        <div
          class="w-full h-full rounded-2xl overflow-hidden bg-gray-200 animate-pulse relative"
        >
          <div class="absolute inset-0 bg-linear-to-b from-gray-200 via-gray-100 to-gray-200" />
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
<script setup>
  import { ref, computed, watch, nextTick, onMounted } from "vue";
  import { Swiper, SwiperSlide } from "swiper/vue";
  import {
    Autoplay as SwiperAutoplay,
    Pagination as SwiperPagination,
  } from "swiper/modules";
  import "swiper/css";
  import "swiper/css/pagination";
  
  const swiperRef = ref(null);
  const { locale } = useI18n();
  // API
  const {
    landingPageData,
    fetchLandingPageData,
  } = useLandingPage();
  
  // صورة آمنة
  const FALLBACK_IMAGE = "/images/swiper-img.png";
  
  const API_ORIGIN = "https://backend.wattani-sa.com";
  const normalizeImageUrl = (url) => {
    if (!url || typeof url !== "string") return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(url)) return url;
    const normalizedPath = url.startsWith("/") ? url : `/${url}`;
    return `${API_ORIGIN}${normalizedPath}`;
  };

  const sliders = computed(() => landingPageData.value?.sliders || []);
  const renderSlides = computed(() =>
    sliders.value.map((slide, index) => ({
      ...slide,
      image: normalizeImageUrl(slide?.image),
      _renderKey: `${slide?.id ?? "slide"}-${index}`,
    }))
  );
  const displaySlides = computed(() =>
    renderSlides.value.length > 0
      ? renderSlides.value
      : [
          {
            id: "fallback",
            image: FALLBACK_IMAGE,
            title: "",
            description: "",
            _renderKey: "fallback-0",
          },
        ]
  );
  const canLoop = computed(() => renderSlides.value.length > 1);
  const swiperRenderKey = computed(
    () =>
      `${locale.value}-${displaySlides.value.length}-${canLoop.value ? "loop" : "no-loop"}`
  );

  // تحديث الـ Swiper لما بيانات الـ sliders ترجع من الـ API
  watch(
    () => displaySlides.value.length,
    async () => {
      await nextTick();
      swiperRef.value?.swiper?.update();
    }
  );
  
  // لو الصورة باظت لأي سبب
  const onImageError = (e) => {
    const image = e?.target;
    if (image && image instanceof HTMLImageElement) {
      image.src = FALLBACK_IMAGE;
    }
  };
  
  // Non-blocking fetch to avoid delaying first paint/LCP
  onMounted(() => {
    void fetchLandingPageData();
  });

  watch(
    () => locale.value,
    () => {
      void fetchLandingPageData();
    }
  );
  </script>
<style scoped>
  :deep(.swiper-pagination-bullet) {
    width: 12px;
    height: 12px;
    background-color: white;
    opacity: 1;
    margin: 0 6px;
    transition: all 0.3s ease;
  }
  
  :deep(.swiper-pagination-bullet-active) {
    background-color: green;
  }
  </style>
    