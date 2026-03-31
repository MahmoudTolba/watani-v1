<template>
  <div class="parent">
    <div>
      <section class="mt-10 mx-6 p-6 md:p-10">
        <div class="flex flex-col items-start gap-2">
          <h1 class="text-2xl md:text-[28px] font-semibold text-gray-900">
            {{ isEditMode ? "تعديل الإعلان" : $t("create-ads.title") }}
          </h1>
        </div>

        <!-- Skeleton Loader -->
        <div v-if="isAdvertLoading" class="mt-10 space-y-8 animate-pulse">
          <!-- Department Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-24"></div>
            <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- Sub Department Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-32"></div>
            <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- Title Fields Skeleton -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <div class="h-5 bg-gray-200 rounded w-28"></div>
              <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
            </div>
            <div class="space-y-2">
              <div class="h-5 bg-gray-200 rounded w-28"></div>
              <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
            </div>
          </div>

          <!-- Price Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-20"></div>
            <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- City Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-24"></div>
            <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- Location Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-28"></div>
            <div class="h-12 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- Description AR Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-32"></div>
            <div class="h-32 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- Description EN Skeleton -->
          <div class="space-y-2">
            <div class="h-5 bg-gray-200 rounded w-32"></div>
            <div class="h-32 bg-gray-200 rounded-xl w-full"></div>
          </div>

          <!-- Image Upload Skeletons -->
          <div class="space-y-3">
            <div class="h-5 bg-gray-200 rounded w-28"></div>
            <div class="h-32 w-[200px] bg-gray-200 rounded-2xl"></div>
          </div>

          <div class="space-y-3">
            <div class="h-5 bg-gray-200 rounded w-32"></div>
            <div class="h-32 w-[200px] bg-gray-200 rounded-2xl"></div>
          </div>

          <!-- Submit Button Skeleton -->
          <div class="w-full">
            <div class="h-14 bg-gray-200 rounded-xl w-full"></div>
          </div>
        </div>

        <form v-else class="mt-10 space-y-8" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.department") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <select
              v-model="form.categoryId"
              class="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
            >
              <option value="" disabled>
                {{ $t("create-ads.department_placeholder") }}
              </option>
              <option
                v-for="option in departments"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
          </div>

          <div class="space-y-2">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.sub_department") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <select
              v-model="form.subCategoryId"
              class="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
              required
              :disabled="!form.categoryId || isLoadingSubCategories"
            >
              <option value="" disabled>
                {{
                  isLoadingSubCategories
                    ? $t("create-ads.sub_department_loading")
                    : !form.categoryId
                    ? $t("create-ads.select_department_first")
                    : subCategories.length
                    ? $t("create-ads.select_sub_department")
                    : $t("create-ads.no_sub_departments")
                }}
              </option>
              <option
                v-for="option in subCategories"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
            <p
              v-if="
                form.categoryId &&
                !isLoadingSubCategories &&
                !subCategories.length
              "
              class="text-xs text-red-500"
            >
              {{ $t("create-ads.no_sub_categories_available") }}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <div
                class="flex items-center justify-start text-sm font-medium text-gray-800"
              >
                {{ $t("create-ads.title_ar") }}
                <span class="text-red-500 ms-1">*</span>
              </div>
              <input
                v-model="form.titleAr"
                type="text"
                :placeholder="$t('create-ads.title_ar_placeholder')"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                required
              />
            </div>

            <div class="space-y-2">
              <div
                class="flex items-center justify-start text-sm font-medium text-gray-800"
              >
                {{ $t("create-ads.title_en") }}
                <span class="text-red-500 ms-1">*</span>
              </div>
              <input
                v-model="form.titleEn"
                type="text"
                :placeholder="$t('create-ads.title_en_placeholder')"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                required
              />
            </div>
          </div>
          <div class="space-y-2">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.cost") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <input
              v-model="form.price"
              type="text"
              :placeholder="$t('create-ads.cost_placeholder')"
              class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
              required
            />
          </div>

          <div class="grid grid-cols-1">
            <div class="space-y-2">
              <div
                class="flex items-center justify-start text-sm font-medium text-gray-800"
              >
                {{ $t("create-ads.city") }}
                <span class="text-red-500 ms-1">*</span>
              </div>
              <select
                v-model="form.cityId"
                class="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                required
              >
                <option value="" disabled>
                  {{ $t("create-ads.city_placeholder") }}
                </option>
                <option
                  v-for="option in cities"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.location") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <div class="relative">
              <span
                class="absolute inset-y-0 end-4 flex items-center text-sm text-gray-400"
                aria-hidden="true"
              >
                <img src="/icons/location-icon.svg" alt="location" class="" />
              </span>
              <input
                v-model="form.location"
                type="text"
                :placeholder="$t('create-ads.location_placeholder')"
                class="w-full rounded-xl border border-gray-200 pe-10 ps-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 cursor-pointer focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                readonly
                @click="openLocationModal"
                @keydown.enter.prevent="openLocationModal"
                role="button"
                :aria-expanded="isLocationModalOpen"
                aria-haspopup="dialog"
                required
              />
            </div>
          </div>

          <div class="space-y-2">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.description_ar") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <textarea
              v-model="form.descriptionAr"
              rows="5"
              :placeholder="$t('create-ads.description_ar_placeholder')"
              class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
              required
            ></textarea>
          </div>

          <div class="space-y-2">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.description_en") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <textarea
              v-model="form.descriptionEn"
              rows="5"
              :placeholder="$t('create-ads.description_en_placeholder')"
              class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
              required
            ></textarea>
          </div>

          <div class="space-y-3">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.ad_image") }}
              <span class="text-red-500 ms-1">*</span>
            </div>
            <label
              class="flex h-32 w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white px-4 text-gray-500 cursor-pointer transition hover:border-primary-200"
            >
              <input
                type="file"
                accept="image/*"
                class="sr-only"
                @change="handleAdImageChange"
              />
              <template v-if="adImagePreview">
                <img
                  :src="adImagePreview"
                  alt="ad preview"
                  class="h-24 w-24 rounded-xl object-cover"
                />
              </template>
              <template v-else>
                <span class="flex items-center justify-center text-5xl">
                  <img
                    src="/icons/upload-icon.svg"
                    alt="upload"
                    class="w-6 h-6"
                  />
                </span>
                <span class="mt-3 text-sm font-medium text-gray-600">
                  {{ adImageLabel }}
                </span>
              </template>
            </label>
          </div>

          <div class="space-y-3">
            <div
              class="flex items-center justify-start text-sm font-medium text-gray-800"
            >
              {{ $t("create-ads.gallery_images") }}
              <span class="text-xs text-gray-500 ms-2"
                >({{ $t("create-ads.gallery_images_max") }})</span
              >
            </div>
            <div class="flex flex-col gap-3">
              <label
                :class="[
                  'flex h-32 w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white px-4 text-gray-500 transition',
                  galleryPreviews.length >= 5
                    ? 'border-gray-300 cursor-not-allowed opacity-50'
                    : 'border-gray-200 cursor-pointer hover:border-primary-200',
                ]"
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  class="sr-only"
                  :disabled="galleryPreviews.length >= 5"
                  @change="handleGalleryImagesChange"
                />
                <template v-if="galleryPreviews.length">
                  <div class="flex gap-2 flex-wrap max-w-[200px]">
                    <div
                      v-for="(preview, index) in galleryPreviews"
                      :key="`preview-${index}`"
                      class="relative"
                    >
                      <img
                        :src="preview"
                        alt="gallery preview"
                        class="h-16 w-16 rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        @click.stop="removeGalleryImage(index)"
                        class="absolute -top-1 -end-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  <span class="mt-2 text-xs text-gray-600">
                    {{
                      $t("create-ads.images_count", {
                        count: galleryPreviews.length,
                      })
                    }}
                  </span>
                </template>
                <template v-else>
                  <span class="flex items-center justify-center text-2xl">
                    <img
                      src="/icons/upload-icon.svg"
                      alt="upload"
                      class="h-6 w-6"
                    />
                  </span>
                  <span class="mt-3 text-sm font-medium text-gray-600">
                    {{ galleryImagesLabel }}
                  </span>
                </template>
              </label>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="w-full">
            <button
              type="submit"
              :disabled="isLoading || isAdvertLoading"
              class="w-full bg-linear-to-l from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-102 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{
                isLoading || isAdvertLoading
                  ? "جاري الإرسال..."
                  : isEditMode
                  ? "تحديث الإعلان"
                  : $t("create-ads.submit")
              }}
            </button>
          </div>
        </form>
      </section>
    </div>
    <LocationModal
      v-model="isLocationModalOpen"
      @confirm="handleLocationConfirm"
    />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: "auth",
});

import { reactive, ref, computed, onMounted, watch } from "vue";
import LocationModal from "~/components/modals/LocationModal.vue";
import { useToast } from "primevue/usetoast";
import { useUserStore } from "~/stores/user";
import { useAuthStore } from "~/stores/authUserStore";
import { useMyAds } from "~/composables/useMyAds";
import { useAuth } from "~/composables/useAuth";
import { useAdverts } from "~/composables/useAdverts";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const toast = useToast();
const userStore = useUserStore();
const authStore = useAuthStore();
const { addAd, updateAd } = useMyAds();
const { user } = useAuth();
const {
  getAdvert,
  deleteAdvert,
  createAdvert,
  updateAdvert,
  isLoading: isAdvertLoading,
} = useAdverts();

// Get route to check if we're editing
const route = useRoute();
const router = useRouter();
const isEditMode = computed(() => !!route.query.id);
const advertId = computed(() =>
  route.query.id ? Number(route.query.id) : null
);

// Categories/Departments - Only show السوق الوطني and منافع وطني
const departments = ref([
  { label: "السوق الوطني", value: "32" },
  { label: "منافع وطني", value: "21" },
]);

// Cities - IMPORTANT: Update these with actual numeric IDs from your database
// The API expects city_id to exist in the regions table (based on validation: exists:regions,id)
const cities = ref([
  { label: "الرياض", value: "48" }, // Example: Using 48 as shown in API example
  { label: "جدة", value: "2" }, // TODO: Replace with actual region/city ID
  { label: "الدمام", value: "3" }, // TODO: Replace with actual region/city ID
]);

// Sub-categories - Update these with actual numeric IDs from your database
// You can make this dynamic based on selected category
const subCategories = ref([]);
const isLoadingSubCategories = ref(false);

// Fetch categories from API (if endpoint exists)
const fetchCategories = async () => {
  try {
    let token = userStore.token || authStore.authUser?.token || authStore.token;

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

    // Try to fetch categories from API
    // Update the endpoint if your API has a categories endpoint
    const response = await $fetch(
      "https://backend.wattani-sa.com/api/v1/categories",
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    ).catch(() => null);

    if (response && response.key === "success" && response.data) {
      const categories = Array.isArray(response.data) ? response.data : [];

      // Filter to only include السوق الوطني (ID: 32) and منافع وطني (ID: 21)
      const allowedCategoryIds = [32, 21];

      const filteredCategories = categories.filter((cat) => {
        const categoryId = cat.id || cat.category_id;
        return allowedCategoryIds.includes(Number(categoryId));
      });

      // Only update if we found the categories, otherwise keep the default values
      if (filteredCategories.length > 0) {
        departments.value = filteredCategories.map((cat) => ({
          label: cat.name_ar || cat.name || cat.title_ar || cat.title,
          value: cat.id?.toString() || cat.category_id?.toString(),
        }));
      }
    }
  } catch (error) {}
};

// Fetch cities from API (if endpoint exists)
const fetchCities = async () => {
  try {
    let token = userStore.token || authStore.authUser?.token || authStore.token;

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

    // Try to fetch cities from API
    // Update the endpoint if your API has a cities endpoint
    const response = await $fetch(
      "https://backend.wattani-sa.com/api/v1/cities",
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    ).catch(() => null);

    if (response && response.key === "success" && response.data) {
      const citiesData = Array.isArray(response.data) ? response.data : [];
      cities.value = citiesData.map((city) => ({
        label: city.name_ar || city.name || city.title_ar || city.title,
        value: city.id?.toString() || city.city_id?.toString(),
      }));
    }
  } catch (error) {}
};

// Fetch sub-categories for selected category
const fetchSubCategories = async (
  categoryId,
  { keepSelection = false } = {}
) => {
  if (!categoryId) {
    subCategories.value = [];
    form.subCategoryId = "";
    isLoadingSubCategories.value = false;
    return;
  }

  isLoadingSubCategories.value = true;
  const previousSelection = keepSelection ? form.subCategoryId : "";
  if (!keepSelection) {
    form.subCategoryId = ""; // Reset selection when category changes
  }

  try {
    let token = userStore.token || authStore.authUser?.token || authStore.token;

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

    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/sub-categories/${categoryId}`,
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    ).catch(() => null);

    if (
      response &&
      response.key === "success" &&
      Array.isArray(response.data)
    ) {
      const mapped = response.data.map((sub) => ({
        label: sub.name_ar || sub.name || sub.title_ar || sub.title,
        value: sub.id?.toString(),
      }));
      subCategories.value = mapped;

      // Restore previous selection if it still exists
      if (
        keepSelection &&
        previousSelection &&
        mapped.some((s) => s.value === previousSelection)
      ) {
        form.subCategoryId = previousSelection;
      }
    } else {
      subCategories.value = [];
    }
  } catch (error) {
    console.error("Error fetching sub categories:", error);
    subCategories.value = [];
  } finally {
    isLoadingSubCategories.value = false;
  }
};

const form = reactive({
  categoryId: "", // category_id
  subCategoryId: "", // sub_category_id (optional)
  titleAr: "", // name[ar]
  titleEn: "", // name[en]
  price: "", // price
  cityId: "", // city_id
  countryCode: "966", // country_code (default Saudi Arabia)
  location: "",
  locationData: null, // Store full location data with lat/lng
  mapDesc: "0", // map_desc (0 or 1)
  descriptionAr: "", // description[ar]
  descriptionEn: "", // description[en]
  image: null, // image (main image)
  attachments: [], // attachments[] (gallery images)
});

// Watch for category changes to fetch sub-categories dynamically
watch(
  () => form.categoryId,
  (newCategoryId) => {
    if (newCategoryId) {
      fetchSubCategories(newCategoryId);
    } else {
      subCategories.value = [];
      form.subCategoryId = "";
    }
  }
);

// Load advert data if in edit mode
const loadAdvertData = async () => {
  if (!isEditMode.value || !advertId.value) return;

  try {
    isLoading.value = true;
    const advert = await getAdvert(advertId.value);

    // Populate form with advert data
    form.categoryId = advert.category_id?.toString() || "";
    form.subCategoryId = advert.sub_category_id?.toString() || "";
    form.titleAr = advert.name_ar || advert.name || "";
    form.titleEn = advert.name_en || advert.name || "";
    form.price = advert.price?.toString() || "";
    form.cityId =
      advert.city_id?.toString() || advert.city?.id?.toString() || "";
    form.descriptionAr = advert.description_ar || advert.description || "";
    form.descriptionEn = advert.description_en || advert.description || "";

    // Set location data
    if (advert.lat && advert.lng) {
      form.locationData = {
        lat: parseFloat(advert.lat),
        lng: parseFloat(advert.lng),
        address: advert.map_desc || "",
      };
      form.location = advert.map_desc || `${advert.lat}, ${advert.lng}`;
    }
    form.mapDesc = advert.map_desc?.toString?.() || "0";

    // Set image previews
    if (advert.image) {
      adImagePreview.value = advert.image.startsWith("http")
        ? advert.image
        : `https://backend.wattani-sa.com${advert.image}`;
    }

    if (advert.attachments && advert.attachments.length > 0) {
      // Limit to 5 images maximum
      const attachmentsToLoad = advert.attachments.slice(0, 5);
      const imageUrls = attachmentsToLoad.map((att) =>
        att.url?.startsWith("http")
          ? att.url
          : `https://backend.wattani-sa.com${att.url}`
      );
      existingGalleryImages.value = imageUrls;
      galleryPreviews.value = imageUrls;
      // form.attachments should only contain new File objects, not existing URLs
      form.attachments = [];
    }

    // Fetch sub-categories for the selected category
    if (form.categoryId) {
      await fetchSubCategories(form.categoryId, { keepSelection: true });
    }
  } catch (error) {
    console.error("Error loading advert data:", error);
    toast.add({
      severity: "error",
      summary: "خطأ",
      detail:
        error?.data?.msg || error?.message || "فشل في تحميل بيانات الإعلان",
      life: 5000,
    });
    // Navigate back if failed to load
    router.push("/CreateAds");
  } finally {
    isLoading.value = false;
  }
};

// Fetch data on component mount
onMounted(async () => {
  await fetchCategories();
  await fetchCities();

  // If in edit mode, load advert data
  if (isEditMode.value) {
    await loadAdvertData();
  } else if (form.categoryId) {
    // If a category is already selected, fetch its sub-categories
    await fetchSubCategories(form.categoryId);
  }
});

const isLoading = ref(false);

const isLocationModalOpen = ref(false);

const openLocationModal = () => {
  isLocationModalOpen.value = true;
};

const handleLocationConfirm = (locationData) => {
  if (locationData) {
    form.locationData = locationData;
    const address =
      locationData.address ||
      `${locationData.lat?.toFixed?.(5) || ""}, ${
        locationData.lng?.toFixed?.(5) || ""
      }`;
    form.location = address.trim();
    // API expects map_desc as 0|1 flag; set to 1 when location selected
    form.mapDesc = "1";
  }
  isLocationModalOpen.value = false;
};

const adImagePreview = ref("");
const galleryPreviews = ref([]);
const existingGalleryImages = ref([]); // Track existing images from server (URLs)

const revokePreview = (url) => {
  if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
};

const handleAdImageChange = (event) => {
  const [file] = event.target.files || [];
  form.image = file || null;
  if (adImagePreview.value) {
    revokePreview(adImagePreview.value);
    adImagePreview.value = "";
  }
  if (file) {
    adImagePreview.value = URL.createObjectURL(file);
  }
};

const handleGalleryImagesChange = (event) => {
  const selectedFiles = Array.from(event.target.files || []);
  const currentCount = galleryPreviews.value.length;
  const remainingSlots = 5 - currentCount;

  if (remainingSlots <= 0) {
    toast.add({
      severity: "warn",
      summary: t("contact-us.toast.warning"),
      detail: t("create-ads.max_images_reached"),
      life: 3000,
    });
    event.target.value = "";
    return;
  }

  if (selectedFiles.length > remainingSlots) {
    toast.add({
      severity: "warn",
      summary: t("contact-us.toast.warning"),
      detail: t("create-ads.max_images_warning", { count: remainingSlots }),
      life: 3000,
    });
  }

  const filesToAdd = selectedFiles.slice(0, remainingSlots);

  // Add new files to form.attachments (only File objects, not URLs)
  form.attachments = [...form.attachments, ...filesToAdd];

  // Create previews for new files only
  const newPreviews = filesToAdd.map((file) => URL.createObjectURL(file));
  galleryPreviews.value = [...galleryPreviews.value, ...newPreviews];

  // Reset input to allow selecting the same file again if needed
  event.target.value = "";
};

const removeGalleryImage = (index) => {
  const preview = galleryPreviews.value[index];

  // Check if it's a new file (blob URL) or existing image (HTTP URL)
  if (preview?.startsWith("blob:")) {
    // It's a new file - revoke the blob URL and remove from form.attachments
    revokePreview(preview);

    // Find the corresponding file in form.attachments
    // We need to count how many new files are before this index
    let newFileIndex = 0;
    for (let i = 0; i < index; i++) {
      if (galleryPreviews.value[i]?.startsWith("blob:")) {
        newFileIndex++;
      }
    }

    // Remove the file from form.attachments
    if (
      newFileIndex < form.attachments.length &&
      form.attachments[newFileIndex] instanceof File
    ) {
      form.attachments.splice(newFileIndex, 1);
    }
  } else {
    // It's an existing image (URL) - remove from existingGalleryImages
    const existingIndex = existingGalleryImages.value.findIndex(
      (url) => url === preview
    );
    if (existingIndex >= 0) {
      existingGalleryImages.value.splice(existingIndex, 1);
    }
  }

  // Remove from previews
  galleryPreviews.value.splice(index, 1);
};

const adImageLabel = computed(() => {
  if (form.image?.name) return form.image.name;
  return t("create-ads.attach_image");
});

const galleryImagesLabel = computed(() => {
  const totalCount = galleryPreviews.value.length;
  if (totalCount > 0) {
    return t("create-ads.images_count", { count: totalCount });
  }
  return t("create-ads.attach_image");
});

const handleSubmit = async () => {
  // Validate required fields
  // For edit mode, image is not required if already exists
  if (
    !form.categoryId ||
    !form.titleAr ||
    !form.titleEn ||
    !form.price ||
    !form.cityId ||
    !form.location ||
    !form.descriptionAr ||
    !form.descriptionEn ||
    (!form.image && !isEditMode.value)
  ) {
    toast.add({
      severity: "warn",
      summary: "تحذير",
      detail: "يرجى ملء جميع الحقول المطلوبة",
      life: 3000,
    });
    return;
  }

  // Validate that sub-category belongs to selected category only if provided
  if (form.subCategoryId && form.categoryId) {
    const selectedSubCat = subCategories.value.find(
      (subCat) => subCat.value === form.subCategoryId
    );
    if (!selectedSubCat) {
      toast.add({
        severity: "warn",
        summary: "تحذير",
        detail: "يرجى اختيار قسم فرعي صحيح ينتمي للقسم الرئيسي المختار",
        life: 3000,
      });
      return;
    }
  }

  // Validate location data
  if (!form.locationData || !form.locationData.lat || !form.locationData.lng) {
    toast.add({
      severity: "warn",
      summary: "تحذير",
      detail: "يرجى تحديد الموقع على الخريطة",
      life: 3000,
    });
    return;
  }

  isLoading.value = true;

  try {
    // Create FormData for file upload with correct API field names
    const formData = new FormData();
    formData.append("name[ar]", form.titleAr);
    formData.append("name[en]", form.titleEn);
    formData.append("category_id", form.categoryId);
    if (form.subCategoryId) {
      formData.append("sub_category_id", form.subCategoryId);
    }
    formData.append("price", form.price);
    formData.append("description[ar]", form.descriptionAr);
    formData.append("description[en]", form.descriptionEn);
    formData.append("country_code", form.countryCode);
    formData.append("city_id", form.cityId);
    formData.append("lat", form.locationData.lat.toString());
    formData.append("lng", form.locationData.lng.toString());
    // map_desc is a 0|1 flag per API docs
    formData.append("map_desc", form.mapDesc);

    // Main image - only append if it's a new file
    if (form.image && form.image instanceof File) {
      formData.append("image", form.image);
    }

    // Append gallery images as attachments[] array
    form.attachments.forEach((image) => {
      if (image instanceof File) {
        formData.append("attachments[]", image);
      }
    });

    if (isEditMode.value && advertId.value) {
      const updatedAdvert = await updateAdvert(advertId.value, formData);

      toast.add({
        severity: "success",
        summary: "نجح",
        detail: "تم تحديث الإعلان بنجاح",
        life: 3000,
      });

      // Update the ad in myAds list
      if (updatedAdvert?.id) {
        updateAd(updatedAdvert.id, {
          title: form.titleAr,
          price: form.price,
          location:
            form.location || form.locationData?.address || "موقع غير محدد",
          image:
            updatedAdvert.image ||
            adImagePreview.value ||
            "",
        });
      }

      // Navigate to home page
      await navigateTo("/");
    } else {
      const createdAdvert = await createAdvert(formData);

      toast.add({
        severity: "success",
        summary: "نجح",
        detail: "تم إنشاء الإعلان بنجاح",
        life: 3000,
      });

      // Add the new ad to myAds list
      if (createdAdvert?.id) {
        const newAd = {
          id: createdAdvert.id,
          title: form.titleAr,
          // API may return "attachment" instead of "image"
          image:
            createdAdvert.image ||
            createdAdvert.attachment ||
            adImagePreview.value ||
            "",
          rating: createdAdvert.average_rating || 0,
          price: form.price,
          location:
            form.location || form.locationData?.address || "موقع غير محدد",
          timeAgo: "الآن",
          seller: {
            name: user.value?.name || userStore.user?.name || "مستخدم",
            avatar:
              user.value?.avatar ||
              userStore.user?.avatar ||
              "/images/profile-avatar.png",
          },
        };

        // Add to shared myAds state
        addAd(newAd);
      } else {
        throw new Error("فشل في إنشاء الإعلان");
      }

      // Reset form
      resetForm();

      // Navigate to home page
      await navigateTo("/");
    }
  } catch (error) {
    console.error(
      `Error ${isEditMode.value ? "updating" : "creating"} ad:`,
      error
    );

    // Extract error message from API response
    let errorMessage = `حدث خطأ أثناء ${
      isEditMode.value ? "تحديث" : "إنشاء"
    } الإعلان`;
    if (error?.data?.msg) {
      errorMessage = error.data.msg;
    } else if (error?.data?.message) {
      errorMessage = error.data.message;
    } else if (error?.message) {
      errorMessage = error.message;
    } else if (typeof error === "string") {
      errorMessage = error;
    }

    // Provide helpful message for category-related errors
    if (
      errorMessage.includes("القسم غير موجود") ||
      errorMessage.includes("غير موجود")
    ) {
      errorMessage =
        "القسم المختار غير موجود. يرجى التأكد من اختيار قسم صحيح من القائمة أو تحديث قائمة الأقسام من قاعدة البيانات.";
    } else if (
      errorMessage.includes("لا ينتمي") ||
      errorMessage.includes("ينتمي")
    ) {
      errorMessage =
        "القسم الفرعي المختار لا ينتمي للقسم الرئيسي. يرجى اختيار قسم فرعي صحيح أو ترك الحقل فارغاً إذا كان اختيارياً.";
    }

    toast.add({
      severity: "error",
      summary: "خطأ",
      detail: errorMessage,
      life: 5000,
    });
  } finally {
    isLoading.value = false;
  }
};

// Reset form function
const resetForm = () => {
  form.categoryId = "";
  form.subCategoryId = "";
  form.titleAr = "";
  form.titleEn = "";
  form.price = "";
  form.cityId = "";
  form.location = "";
  form.locationData = null;
  form.mapDesc = "0";
  form.descriptionAr = "";
  form.descriptionEn = "";
  form.image = null;
  form.attachments = [];

  // Clear previews
  if (adImagePreview.value && adImagePreview.value.startsWith("blob:")) {
    revokePreview(adImagePreview.value);
  }
  adImagePreview.value = "";
  galleryPreviews.value.forEach(revokePreview);
  galleryPreviews.value = [];
  existingGalleryImages.value = [];
};
</script>

<style scoped></style>
