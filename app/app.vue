<template>
  <Html :lang="head.htmlAttrs.lang" :dir="head.htmlAttrs.dir">

  <Head>
    <!-- <Title>{{ title }}</Title> -->

    <!-- i18n SEO -->
    <template v-for="link in head.link" :key="link.id">
      <Link v-bind="link" />
    </template>

    <template v-for="meta in head.meta" :key="meta.id">
      <Meta v-bind="meta" />
    </template>
  </Head>

  <Body class="bg-[#ffffff]">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toast />
    <GenericNotificationAlert />
  </Body>

  </Html>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const { t, locale } = useI18n();
const route = useRoute();

// locale head
const head = useLocaleHead({
  addDirAttribute: true,
  identifierAttribute: "id",
  addSeoAttributes: true,
});

// Localized page title (switches with locale)
const pageTitle = computed(() => {
  const routeTitleKey = route.meta?.title;
  const base = t("site.title");
  if (routeTitleKey) {
    return `${t(routeTitleKey)} - ${base}`;
  }
  return base;
});

useHead(() => ({
  title: pageTitle.value,
  htmlAttrs: {
    lang: locale.value === "ar" ? "ar" : "en",
  },
}));



// ================================== FCM LOGIC ==================================
const auth = useAuthStore();
const isFcmInitialized = ref(false);
let hasFcmListener = false;

const initFcmIfNeeded = async () => {
  if (!import.meta.client || isFcmInitialized.value) return;
  if (!auth?.authUser?.id) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const { initFcm, listenToMessages } = useFcm();
  const token = await initFcm();
  if (token) {
    // store device id to send it to the backend with the login.
    auth.deviceId = token;
  }

  if (!hasFcmListener) {
    listenToMessages((payload) => {
      auth.addAlert(payload);
    });
    hasFcmListener = true;
  }

  isFcmInitialized.value = true;
};

onMounted(() => {
  // Defer non-critical setup so first paint is not blocked.
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(() => {
      void initFcmIfNeeded();
    });
  } else {
    setTimeout(() => {
      void initFcmIfNeeded();
    }, 1200);
  }
});

watch(
  () => auth.authUser?.id,
  () => {
    void initFcmIfNeeded();
  }
);

// ================================== FCM LOGIC ==================================



</script>

<style scoped>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}

.layout-content {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout-content main {
  flex: 1 1 auto;
}

/* 
:global(html),
:global(body) {
  font-family: "GE SS Two", sans-serif;
} */
/* Gradient Scrollbar */
::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 5px;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(270deg, #15c472 0.05%, #0a717e 99.95%);
  border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(270deg, #12ad65 0.05%, #085e68 99.95%);
}

html {
  scrollbar-width: thin;
  scrollbar-color: #15c472 #f1f1f1;
}
</style>
