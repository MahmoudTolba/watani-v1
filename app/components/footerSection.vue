<template>
  <footer
    class="relative w-full overflow-hidden py-12 lg:py-20 px-4 sm:px-6 md:px-12 lg:px-16 xl:px-24 bg-linear-to-r from-[#004d4d] via-[#009688] to-[#2ecc71] text-white font-sans"
  >
    <div class="pointer-events-none absolute inset-0 bg-black/30"></div>
    <div class="relative z-10 mx-auto max-w-7xl">
      <!-- Main Content Grid -->
      <div
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 items-start gap-12 lg:gap-8 xl:gap-16 text-center md:text-start"
      >
        <!-- Logo + About Section -->
        <div
          class="flex flex-col items-center md:items-start max-w-md w-full gap-6 order-1"
        >
          <div class="bg-white p-3 rounded-2xl shadow-xl w-fit mx-auto md:mx-0">
            <NuxtLink to="/" class="inline-block">
              <img
                src="/images/footer-logo.png"
                alt="Wattani logo"
                class="h-20 w-auto"
              />
            </NuxtLink>
          </div>
          <p
            class="text-sm sm:text-base md:text-[18px] font-medium leading-relaxed text-white"
            v-html="t('footer.description')"
          ></p>
        </div>

        <!-- Links Group 1 -->
        <div 
          class="flex flex-col gap-4 items-center md:items-start order-2 md:mt-4"
        >
          <NuxtLink
            v-for="(item, i) in linksGroups[0]"
            :key="i"
            :to="item.path"
            class="text-sm sm:text-base md:text-[18px] font-bold text-white transition-all duration-300 relative group hover:text-white"
          >
            {{ item.name }}
            <span class="absolute -bottom-1 start-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
          </NuxtLink>
        </div>

        <!-- Links Group 2 -->
        <div 
          class="flex flex-col gap-4 items-center md:items-start order-3 md:mt-4"
        >
          <NuxtLink
            v-for="(item, i) in linksGroups[1]"
            :key="i"
            :to="item.path"
            class="text-sm sm:text-base md:text-[18px] font-bold text-white transition-all duration-300 relative group hover:text-white"
          >
            {{ item.name }}
            <span class="absolute -bottom-1 start-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
          </NuxtLink>
        </div>

        <!-- App Store Buttons -->
        <div class="flex flex-col gap-5 items-center md:items-start justify-center w-full md:w-auto order-4 md:mt-4">
          <NuxtLink
            to="#"
            class="hover:scale-105 transition-transform duration-300"
          >
            <img 
              src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
              :alt="t('footer.app_store')"
              class="w-48 sm:w-52 h-auto shadow-lg rounded-lg"
            />
          </NuxtLink>
          <NuxtLink
            to="#"
            class="hover:scale-105 transition-transform duration-300"
          >
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              :alt="t('footer.google_play')"
              class="w-48 sm:w-52 h-auto shadow-lg rounded-lg"
            />
          </NuxtLink>
        </div>
      </div>

      <!-- Copyright& & Bottom Section -->
      <!-- <div class="mt-16 pt-8 border-t border-white/20 flex flex-col md:flex-row justify-between items-center gap-6 text-sm sm:text-base opacity-90 border-opacity-30">
        <p class="font-medium">{{ t('footer.copyright') }}</p>
        <p class="font-medium">{{ t('footer.all_rights_reserved') }}</p>
      </div> -->
    </div>
  </footer>
</template>

<script setup>
const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");

const linksGroups = computed(() => [
  [
    { name: t("footer.home"), path: "/" },
    { name: t("footer.about-us"), path: "/aboutUs" },
    { name: t("footer.services"), path: "/services" },
    { name: t("footer.contact-us"), path: "/ContactUs" },
  ],
  [
    { name: t("footer.terms"), path: "/terms" },
    { name: t("footer.faq"), path: "/faq" },
    { name: t("footer.privacy"), path: "/privacy" },
    { name: t("footer.support"), path: "/support" },
  ],
]);
</script>
