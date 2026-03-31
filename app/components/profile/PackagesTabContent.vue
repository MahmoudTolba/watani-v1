<template>
  <div class="space-y-6">
    <div v-if="isLoading" class="flex justify-center items-center py-12">
      <div class="text-center">
        <div
          class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#15c472] mb-4"
        ></div>
        <p class="text-gray-600 text-sm">{{ t('packages.loading') }}</p>
      </div>
    </div>

    <div
      v-else-if="packagesError"
      class="bg-red-50 border border-red-200 rounded-xl p-4 text-center"
    >
      <p class="text-red-600 text-sm">{{ packagesError }}</p>
      <button
        @click="handleRetry"
        class="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
      >
        {{ t('packages.retry') }}
      </button>
    </div>

    <div v-else>
      <div v-if="displayedPackages.length === 0" class="text-center py-12">
        <p class="text-gray-500 text-lg">{{ t('packages.no_packages') }}</p>
      </div>

      <div
        v-else
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 gap-6"
      >
        <!-- Package Card -->
        <div
          v-for="(packageItem, index) in displayedPackages"
          :key="index"
          class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <!-- Header Section -->
          <div class="flex items-start justify-between mb-6">
            <!-- Price -->
            <div class="flex items-center gap-1">
              <span class="text-3xl sm:text-4xl font-bold text-[#15c472]">
                {{ packageItem.price }}
              </span>
              <img
                src="/icons/green-currency.svg"
                alt=""
                aria-hidden="true"
                class="w-6 h-6 sm:w-8 sm:h-8"
              />
            </div>
            <!-- Title with Icon -->
            <div class="flex items-center gap-2">
              <span>🥇 </span>
              <span class="text-lg sm:text-xl font-bold text-[#FE9B0E]">
                {{ packageItem.title }}
              </span>
            </div>
          </div>

          <!-- Features List -->
          <ul class="space-y-3 mb-6 list-disc" :class="isRTL ? 'text-right' : 'text-left'">
            <li
              v-for="(feature, featureIndex) in packageItem.features"
              :key="featureIndex"
              class="text-gray-700 text-sm sm:text-base"
            >
              {{ feature }}
            </li>
          </ul>

          <!-- Subscribe Button -->
          <button
            @click="$emit('subscribe', packageItem)"
            class="w-full bg-linear-to-r from-[#15c472] to-[#12a866] text-white text-sm sm:text-base font-semibold py-3 sm:py-4 rounded-lg sm:rounded-xl shadow-lg hover:opacity-90 transition-all duration-300"
          >
            {{ t('packages.subscribe') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useUserStore } from "~/stores/user";
import { useAuthStore } from "~/stores/authUserStore";

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");

interface ApiResponse<T = any> {
  key?: string;
  msg?: string;
  data?: T;
}

interface Package {
  id: number;
  title: string;
  price: string;
  features: string[];
}

interface Props {
  isLoadingPackages?: boolean;
  packagesError?: string | null;
  packages?: Package[];
}

const props = defineProps<Props>();
const emit = defineEmits<{
  retry: [];
  subscribe: [packageItem: Package];
}>();

const userStore = useUserStore();
const authStore = useAuthStore();

const localPackages = ref<any[]>(props.packages ?? []);
const isLoadingLocal = ref(false);
const packagesErrorLocal = ref<string | null>(props.packagesError ?? null);

const getLocalizedText = (
  item: any,
  arKeys: string[],
  enKeys: string[],
  fallbackKeys: string[] = []
) => {
  const keysByLocale =
    locale.value === "ar"
      ? [...arKeys, ...fallbackKeys, ...enKeys]
      : [...enKeys, ...fallbackKeys, ...arKeys];

  for (const key of keysByLocale) {
    const value = item?.[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
};

const mapConsultantPackage = (item: any, index: number = 0): Package => {
  const title =
    getLocalizedText(
      item,
      ["name_ar", "title_ar"],
      ["name_en", "title_en"],
      ["title", "name"]
    ) || t("packages.default_package_title");

  const descriptionText = getLocalizedText(
    item,
    ["description_ar", "details_ar"],
    ["description_en", "details_en"],
    ["description", "details"]
  );

  const rawFeatures = Array.isArray(item?.features)
    ? item.features
        .map((feature: any) => {
          if (typeof feature === "string") return feature.trim();
          return getLocalizedText(
            feature,
            ["name_ar", "title_ar", "description_ar"],
            ["name_en", "title_en", "description_en"],
            ["name", "title", "description"]
          );
        })
        .filter((f: string) => Boolean(f))
    : descriptionText
        .split(/<br\s*\/?>|\r?\n/g)
        .map((feature: string) => feature.replace(/<\/?[^>]+(>|$)/g, "").trim())
        .filter((f: string) => Boolean(f));

  return {
    id: item?.id ?? item?.package_id ?? `pkg-${index + 1}`,
    price: String(
      item?.price ??
        item?.price_after_discount ??
        item?.package_price ??
        item?.amount ??
        0
    ),
    title,
    features: rawFeatures.length
      ? rawFeatures
      : [t("packages.no_features")],
  };
};

const fetchPackages = async () => {
  // If parent already provided packages, skip internal fetch
  if (props.packages && props.packages.length > 0) return;

  isLoadingLocal.value = true;
  packagesErrorLocal.value = null;

  try {
    let token =
      (userStore as any)?.token ||
      (authStore as any)?.authUser?.token ||
      (authStore as any)?.token;

    if (!token && import.meta.client) {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          token = parsedUser?.token || parsedUser?.access_token;
        }
      } catch (e) {
        console.error("Error getting token from localStorage:", e);
      }
    }

    if (!token) {
      packagesErrorLocal.value = t("packages.login_required");
      return;
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/consultant-packages",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
          "X-Requested-With": "XMLHttpRequest",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response?.key === "unauthenticated") {
      packagesErrorLocal.value =
        response?.msg || t("packages.login_required");
      return;
    }

    const apiPackages =
      (Array.isArray((response?.data as any)?.data) &&
        (response.data as any).data) ||
      (Array.isArray(response?.data) && response.data) ||
      (Array.isArray((response?.data as any)?.packages) &&
        (response.data as any).packages) ||
      (Array.isArray((response as any)?.packages) &&
        (response as any).packages) ||
      (Array.isArray(response as any) && (response as any)) ||
      [];

    localPackages.value = apiPackages;
  } catch (error: any) {
    console.error("Error fetching consultant packages:", error);
    packagesErrorLocal.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      t("packages.load_error");
  } finally {
    isLoadingLocal.value = false;
  }
};

const handleRetry = () => {
  emit("retry");
  if (!props.packages || props.packages.length === 0) {
    fetchPackages();
  }
};

const isLoading = computed(
  () => props.isLoadingPackages ?? isLoadingLocal.value
);
const packagesError = computed(
  () => props.packagesError ?? packagesErrorLocal.value
);
const displayedPackages = computed(() =>
  (props.packages && props.packages.length > 0
    ? props.packages
    : localPackages.value
  ).map((pkg: any, index: number) => mapConsultantPackage(pkg, index))
);

onMounted(() => {
  if (!props.packages || props.packages.length === 0) {
    fetchPackages();
  }
});

watch(
  () => locale.value,
  () => {
    if (!props.packages || props.packages.length === 0) {
      fetchPackages();
    }
  }
);
</script>
