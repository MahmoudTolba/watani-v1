<template>
  <div>
    <!-- Loading State -->
    <div v-if="isLoadingAdvert" class="p-3 sm:p-6 md:p-10 mx-2 sm:mx-4 md:mx-15">
      <div class="flex items-center justify-center min-h-[60vh]">
        <div class="text-center">
          <div class="w-12 h-12 border-4 border-[#15C472] border-t-transparent rounded-full animate-spin mx-auto mb-4">
          </div>
          <p class="text-gray-600">{{ $t('product.loading') || 'جاري التحميل...' }}</p>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="advertError && !advert" class="p-3 sm:p-6 md:p-10 mx-2 sm:mx-4 md:mx-15">
      <div class="flex items-center justify-center min-h-[60vh]">
        <div class="text-center">
          <p class="text-red-600 mb-4">{{ advertError }}</p>
          <button @click="fetchAdvert"
            class="px-6 py-2 bg-[#15C472] text-white rounded-lg hover:bg-[#00a859] transition-colors">
            {{ $t('product.retry') || 'إعادة المحاولة' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Content -->
    <main v-else class="p-3 sm:p-6 md:p-10 mx-2 sm:mx-4 md:mx-15">
      <!-- Breadcrumb -->
      <div class="w-full flex items-center justify-start gap-2 mb-4 sm:mb-6">
        <div
          class="w-full bg-white-100 border border-gray-200 rounded-xl px-3 sm:px-6 py-3 sm:py-4 flex items-center gap-2">
          <NuxtLink :to="backLink" class="font-medium text-gray-700 hover:text-[#15C472] text-sm sm:text-base">
            {{ fromLabel }}
          </NuxtLink>
          <img src="/icons/arrow-route.svg" alt="arrow-route" class="w-3 h-3 sm:w-4 sm:h-4" />
          <span class="text-black font-semibold text-sm sm:text-base">{{ $t('product.breadcrumb.product') }}</span>
        </div>
      </div>

      <!-- Seller Profile Section -->
      <section class="rounded-2xl mb-4 sm:mb-6">
        <!-- Card Container -->
        <div class="w-full max-w-2xl bg-[#F8F9FA] rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5">
          <!-- Top Section: Name/Avatar and Rating -->
          <div
            class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
            <!-- User Info (Right side in RTL) -->
            <div class="flex items-center gap-2 sm:gap-3">
              <!-- Avatar Image -->
              <img :src="advert?.user?.avatar || ''" alt="User Avatar"
                class="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-gray-200" />
              <!-- Name -->
              <NuxtLink
                v-if="!isCourseDetails"
                :to="`/merchant/${merchantId}?from=${route.query.from || 'benefits'}`"
                class="text-lg sm:text-xl font-bold text-gray-900 hover:text-[#15C472] transition-colors cursor-pointer"
              >
                {{ advert?.user?.name || 'مستخدم' }}
              </NuxtLink>
              <span
                v-else
                class="text-lg sm:text-xl font-bold text-gray-900"
              >
                {{ advert?.name || advert?.name_ar || t('product.breadcrumb.tabs.courses') }}
              </span>
            </div>

            <!-- Rating (Left side in RTL) -->
            <div
              class="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-sm sm:shadow-none sm:bg-transparent sm:border-none">
              <!-- Star Icon -->
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-400 fill-current" viewBox="0 0 20 20">
                <path
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span class="text-gray-600 font-bold text-sm pt-1">{{ advert?.average_rating?.toFixed(1) || '0.0'
              }}</span>
            </div>
          </div>

          <!-- Bottom Section: Contact & Location Info -->
          <div
            class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 md:gap-6 text-gray-800">
            <!-- Location -->
            <div class="flex items-center gap-2 group cursor-pointer hover:text-teal-700 transition-colors">
              <div class="p-1 sm:p-1.5 rounded-full text-teal-600">
                <img src="/icons/location.svg" alt="location-icon" class="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span class="font-semibold text-sm sm:text-base md:text-lg">{{ advert?.city?.name || $t('product.seller.location') }}</span>
            </div>

            <!-- WhatsApp -->
            <a v-if="advert?.phone_show && advert?.user?.phone"
              :href="`https://wa.me/${advert.user.phone.replace(/[^0-9]/g, '')}`" target="_blank"
              class="flex items-center gap-2 group cursor-pointer hover:text-teal-700 transition-colors">
              <div class="p-1 sm:p-1.5 rounded-full text-teal-600">
                <img src="/icons/whatsapp.svg" alt="whatsapp-icon" class="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span class="font-semibold text-sm sm:text-base md:text-lg">{{ $t('product.seller.whatsapp') }}</span>
            </a>

            <!-- Phone Number -->
            <a v-if="advert?.phone_show && advert?.user?.phone" :href="`tel:${advert.user.phone}`"
              class="flex items-center gap-2 group cursor-pointer hover:text-teal-700 transition-colors">
              <div class="p-1 sm:p-1.5 rounded-full text-teal-600">
                <img src="/icons/phone-icon.svg" alt="phone-icon" class="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span class="font-semibold text-sm sm:text-base md:text-lg">{{ advert.user.phone }}</span>
            </a>
          </div>
        </div>
      </section>

      <!-- Action Buttons -->
      <div
        class="flex flex-wrap max-w-2xl gap-2 sm:gap-3 bg-linear-to-r from-[#00a859] to-[#15c472] hover:shadow-lg transition-shadow justify-between rounded-lg p-1 sm:p-0">
        <button
          v-if="!isCourseDetails"
          class="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg text-white font-semibold cursor-pointer text-xs sm:text-sm md:text-base flex-1 sm:flex-none min-w-0"
          @click="handleOpenAdvertChatRoom(advert?.user?.id)">
          <img src="/icons/message.svg" alt="message-icon" class="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span class="truncate">{{ $t('product.actions.message') }}</span>
        </button>
        <button
          v-if="!isCourseDetails"
          class="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg text-white font-semibold cursor-pointer text-xs sm:text-sm md:text-base flex-1 sm:flex-none min-w-0"
          @click="openReportModal">
          <img src="/icons/flag-2.svg" alt="report-icon" class="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span class="truncate">{{ $t('product.actions.report') }}</span>
        </button>
        <button
          class="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg text-white font-semibold cursor-pointer text-xs sm:text-sm md:text-base flex-1 sm:flex-none min-w-0"
          @click="openShareModal">
          <img src="/icons/share.svg" alt="share-icon" class="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span class="truncate">{{ $t('product.actions.share') }}</span>
        </button>
        <button
          v-if="!isCourseDetails"
          @click="toggleFollow" :disabled="isLoadingFollow"
          class="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg text-white font-semibold cursor-pointer text-xs sm:text-sm md:text-base flex-1 sm:flex-none min-w-0 disabled:opacity-50 disabled:cursor-not-allowed">
          <img v-if="!isLoadingFollow" src="/icons/follow.svg" alt="follow-icon"
            class="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <div v-else
            class="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0">
          </div>
          <span class="truncate">
            {{ isLoadingFollow ? $t('product.actions.loading') : (isFollowing ? $t('product.actions.unfollow') :
              $t('product.actions.follow')) }}
          </span>
        </button>
      </div>
      <!-- produuct-banner -->
      <section v-if="!isLoadingAdvert" class="bg-white rounded-2xl mt-4 sm:mt-8 mb-4 sm:mb-6 overflow-hidden">
        <div class="relative w-full h-[200px] sm:h-[250px] md:h-[30vw] min-h-[200px] rounded-lg">
          <img
            :src="advert?.attachment || advert?.image || '/images/product-banner.png'"
            :alt="advert?.name || 'product-banner'"
            class="w-full h-full object-cover rounded-lg"
          />
          <!-- Overlay Layer -->
          <!-- <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent rounded-lg"></div> -->
        </div>
      </section>
      <!-- Loading state for banner -->
      <section v-else class="bg-white rounded-2xl mt-4 sm:mt-8 mb-4 sm:mb-6 overflow-hidden">
        <div
          class="relative w-full h-[200px] sm:h-[250px] md:h-[30vw] min-h-[200px] rounded-lg bg-gray-200 animate-pulse">
        </div>
      </section>
      <!-- product-details -->
      <section class="flex flex-col md:flex-row gap-4 sm:gap-6 mb-4 sm:mb-6">
        <!-- Right Card: Location and Time Information -->
        <div class="flex-1 bg-[#F8F9FA] rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <div class="flex flex-col gap-4 sm:gap-6 md:gap-8">
            <!-- Location 1 -->
            <div class="flex items-center gap-2">
              <img src="/icons/located.svg" alt="location-icon" class="w-4 h-4 sm:w-5 sm:h-5 shrink-0">
              <span class="text-black text-sm sm:text-base">{{ advert?.map_desc || advert?.city?.name ||
                $t('product.details.location1') }}</span>
            </div>

            <!-- Location 2 -->
            <div v-if="advert?.city?.name && advert?.map_desc && advert?.city?.name !== advert?.map_desc"
              class="flex items-center gap-2">
              <img src="/icons/located.svg" alt="location-icon" class="w-4 h-4 sm:w-5 sm:h-5 shrink-0">
              <span class="text-black text-sm sm:text-base">{{ advert?.city?.name }}</span>
            </div>

            <!-- Date and Time -->
            <div class="flex items-center gap-2">
              <img src="/icons/clock.svg" alt="time-icon" class="w-4 h-4 sm:w-5 sm:h-5 shrink-0">
              <span class="text-black text-sm sm:text-base">{{ advert?.date ? formatDate(advert.date) :
                $t('product.details.date_time') }}</span>
            </div>
          </div>
        </div>
        <!-- Left Card: Product Information -->
        <div class="flex-1 bg-[#F8F9FA] rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <h1 class="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">
            {{ advert?.name || advert?.name_ar || 'عنوان الإعلان' }}
          </h1>

          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-2 mb-4">
            <div>
              <span class="text-[#15C472] text-lg sm:text-xl font-bold flex items-center gap-2">
                {{ advert?.price || 0 }}
                <img src="/icons/green-currency.svg" alt="saudi-riyal-icon" class="w-5 h-5 sm:w-6 sm:h-6">
              </span>
            </div>
            <div>
              <span class="text-[#15C472] text-lg sm:text-xl">
                {{ advert?.user?.name || 'مستخدم' }}
              </span>
            </div>
          </div>
          <p class="text-gray-700 text-sm sm:text-base leading-relaxed mt-3 sm:mt-0">
            {{ advert?.description || advert?.description_ar || 'لا يوجد وصف متاح' }}
          </p>
        </div>
      </section>

      <!-- Course Reviews Section (Only for Courses) -->
      <section v-if="isCourseDetails" class="bg-[#F8F9FA] rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 mb-4 sm:mb-6">
        <!-- Section Title -->
        <h3 class="text-lg font-bold text-right mb-4 text-gray-900">
          التعليقات
        </h3>

        <!-- Reviews List -->
        <div class="space-y-4 sm:space-y-6">
          <!-- Review Item -->
          <div v-for="(review, index) in courseReviews" :key="index"
            class="border-b border-gray-200 pb-4 last:border-0 last:pb-0" :class="{ 'animate-fade-in': review.isNew }">
            <div class="flex justify-between items-start mb-2">
              <h4 class="font-bold text-gray-900">{{ review.user?.name || review.name || 'محمد المهني' }}</h4>
              <div class="flex text-amber-400 text-xs">
                <svg v-for="star in 5" :key="star" xmlns="http://www.w3.org/2000/svg" :class="[
                  'h-3 w-3',
                  star <= (review.rate || review.rating)
                    ? 'text-amber-400 fill-current'
                    : 'text-gray-300',
                ]" viewBox="0 0 20 20">
                  <path
                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
            </div>
            <p class="text-gray-500 text-sm leading-relaxed text-right">
              {{ review.comment || review.text || 'هذا النص يمكن استبداله بنص اخر' }}
            </p>
          </div>
        </div>
        
        <!-- No Reviews Message -->
        <div class="flex" v-if="courseReviews.length === 0 && !isLoadingReviews">
          <h4>لا يوجد تعليقات</h4>
        </div>

        <!-- Loading Reviews -->
        <div v-if="isLoadingReviews" class="flex justify-center py-8">
          <div class="w-8 h-8 border-4 border-[#15C472] border-t-transparent rounded-full animate-spin"></div>
        </div>

        <!-- Add Review Area -->
        <!-- <div class="mt-6 sm:mt-8 flex flex-col items-center gap-4">
         Stars Input 
          <div class="flex gap-1 text-gray-300 text-lg cursor-pointer">
            <svg v-for="star in 5" :key="star" xmlns="http://www.w3.org/2000/svg" :class="[
              'h-5 w-5 transition-colors cursor-pointer',
              star <= (reviewHoverRating || reviewRating)
                ? 'text-amber-400 fill-current'
                : 'text-gray-300',
            ]" viewBox="0 0 20 20" @click="setReviewRating(star)" @mouseenter="reviewHoverRating = star"
              @mouseleave="reviewHoverRating = 0">
              <path
                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
          <p class="text-xs text-gray-400 h-4">{{ ratingText }}</p>
        
         Input Box 
          <div
            class="w-full bg-white rounded-lg p-2 flex items-center shadow-sm border border-gray-100 focus-within:border-teal-500 focus-within:ring-1 focus-within:ring-teal-500 transition-all">
            <input v-model="reviewComment" type="text" placeholder="اكتب تقييمك"
              class="flex-1 bg-transparent px-3 text-right outline-none text-gray-700 placeholder-gray-400"
              @keyup.enter="submitCourseReview" />
            <button
              :disabled="isSubmittingReview"
              class="bg-teal-600 hover:bg-teal-700 text-white px-4 sm:px-6 py-2 rounded-md font-medium text-sm transition-colors transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              @click="submitCourseReview">
              {{ isSubmittingReview ? 'جاري الإرسال...' : 'تقييم' }}
            </button>
          </div>
        </div> -->
      </section>

      <!-- Course Subscribe Button (Only for Courses) -->
      <section v-if="isCourseDetails" class="bg-white rounded-2xl mb-4 sm:mb-6">
        <button 
          @click="subscribeToCourse"
          :disabled="isSubscribing"
          class="w-full bg-linear-to-r from-[#00a859] to-[#15c472] text-white font-bold py-4 rounded-xl hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg">
          {{ isSubscribing ? 'جاري الاشتراك...' : 'اشترك' }}
        </button>
      </section>
    </main>
    <!-- Report Modal -->
    <ReportModal :is-open="isReportModalOpen" @close="closeReportModal" @submit="handleReportSubmit" />
    <!-- Share Modal -->
    <ShareModal 
      :is-open="isShareModalOpen" 
      :product-id="id"
      :product-name="advert?.name || advert?.name_ar || ''"
      @close="closeShareModal" 
    />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth'
});
import { computed, ref, onMounted, watch, nextTick } from "vue";
import { useRoute } from "#imports";
import { useToast } from "primevue/usetoast";
const localePath = useLocalePath();
const route = useRoute();
const toast = useToast();
const { user, isAuthenticated } = useAuth();
const { t } = useI18n();
const id = route.params.id;

// When coming from "دورات وطني", this page should load course details endpoint
const isCourseDetails = computed(() => route.query.from === "courses");

// Advert data
const advert = ref(null);
const isLoadingAdvert = ref(false);
const advertError = ref(null);

// Get advert composable
const { getAdvert } = useAdverts();

// Normalize course details response into the same shape used by this page UI ("advert")
const normalizeCourseToAdvert = (course) => {
  const image =
    course?.image ||
    course?.attachment ||
    course?.cover_image ||
    course?.photo ||
    "/images/product-banner.png";

  const categoryLabel =
    course?.category?.parent_name ||
    course?.category?.name ||
    course?.category?.type?.title ||
    t("product.breadcrumb.tabs.courses");

  // Build a display date string (course.date is usually "dd/mm/yyyy" + time)
  const dateString = course?.date
    ? `${course.date}${course.time ? ` - ${course.time}` : ""}`
    : course?.created_at || course?.updated_at || "";

  return {
    id: course?.id,
    name: course?.name_ar || course?.name || course?.title || "",
    name_ar: course?.name_ar || "",
    description: course?.description || course?.description_ar || "",
    description_ar: course?.description_ar || "",
    price: course?.price ?? 0,
    attachment: image,
    image,
    date: dateString,
    map_desc: course?.map_desc || course?.location || "",
    city: course?.category?.parent_name ? { name: course.category.parent_name } : null,
    average_rating: course?.average_rating ?? 0,
    ratings_count: course?.ratings_count ?? 0,
    // Keep these fields present so the template doesn't break
    user_id: course?.user_id || null,
    user: {
      id: course?.user_id || null,
      name: categoryLabel || "دورات وطني",
      avatar: "",
      phone: "",
    },
    follow: false,
    phone_show: false,
  };
};

// Fetch advert data
const fetchAdvert = async () => {
  const currentId = route.params.id;
  if (!currentId) return;

  isLoadingAdvert.value = true;
  advertError.value = null;

  try {
    const itemId = parseInt(currentId);
    if (isNaN(itemId)) {
      throw new Error("Invalid ID");
    }

    // If coming from courses tab, fetch course details endpoint: /courses/:id
    if (isCourseDetails.value) {
      const headers = { ...getHeaders(true), Accept: "application/json" };
      const response = await $fetch(
        `https://backend.wattani-sa.com/api/v1/courses/${itemId}`,
        { method: "GET", headers }
      );

      if (response?.key === "success" && response?.data) {
        advert.value = normalizeCourseToAdvert(response.data);
      } else {
        throw new Error(response?.msg || "Failed to fetch course details");
      }
    } else {
      const advertData = await getAdvert(itemId);
      advert.value = advertData;
    }
  } catch (err) {
    console.error('Error fetching advert:', err);
    
    // More detailed error message
    let errorMessage = 'فشل في جلب بيانات الإعلان';
    if (err?.data?.msg) {
      errorMessage = err.data.msg;
    } else if (err?.message) {
      errorMessage = err.message;
    } else if (err?.statusCode === 404 || err?.status === 404) {
      errorMessage = isCourseDetails.value 
        ? 'الدورة غير موجودة أو تم حذفها' 
        : 'المنتج غير موجود أو تم حذفه';
    } else if (err?.statusCode === 401 || err?.status === 401) {
      errorMessage = 'يرجى تسجيل الدخول للمتابعة';
    }
    
    advertError.value = errorMessage;
    toast.add({
      severity: "error",
      summary: t('product.toasts.error'),
      detail: advertError.value,
      life: 4000,
    });
  } finally {
    isLoadingAdvert.value = false;
  }
};

// open advert chat room 


// Get user token
const getAuthToken = () => {
  if (process.client) {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.token || parsedUser?.access_token;
      }
    } catch (e) {
      console.error("Error getting token from localStorage:", e);
    }
  }
  return null;
};


// Get API headers
const getHeaders = (includeContentType = true) => {
  const token = getAuthToken();
  const headers = {
    "X-API-KEY": "5f43766dcd92b8c3e7639d2a8791063c",
    lang: "ar",
  };
  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};


const handleCreatePrivateRoom = async (advertId) => {
  let isCreatedSuccessfully = false;

  try {
    const token = getAuthToken();
    if (!token) {
      error.value = t('chat.errors.login_required_send');
      return;
    }

    // Don't set Content-Type header for FormData, browser will set it automatically with boundary
    const headers = getHeaders(false);

    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/create-private-room?memberable_id=${advertId}&memberable_type=User`,
      {
        method: "POST",
        headers: headers,
        body: null,
      }
    );

    if (response?.key === "success") isCreatedSuccessfully = true;
    else {
      // TODO : show error toast here.
      error.value = response?.msg || t('chat.errors.create_private_room');
      isCreatedSuccessfully = false;
    }
  } catch (error) {
    error.value = error?.data?.msg || error?.message || t('chat.errors.create_private_room');
    isCreatedSuccessfully = false;
  }

  return isCreatedSuccessfully;

}



const handleOpenAdvertChatRoom = async (advertId) => {

  // first make sure to run Create Private Room endpoint first to create a private room for the advert


  const isCreatedSuccessfully = await handleCreatePrivateRoom(advertId)

  if (isCreatedSuccessfully)
    navigateTo(localePath({ name: 'chat', query: { user_id: advertId } }))
}



// Watch for route changes
watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchAdvert();
  }
}, { immediate: false });

// Fetch on mount
onMounted(() => {
  fetchAdvert();
});

// Watch advert changes to fetch reviews
watch(() => advert.value, (newValue) => {
  if (newValue && isCourseDetails.value) {
    fetchCourseReviews();
  }
}, { immediate: false });

// Merchant ID - from advert data
const merchantId = computed(() => {
  return advert.value?.user_id?.toString() || "1";
});

// Format date helper
const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch (e) {
    return dateString;
  }
};

// Report Modal State
const isReportModalOpen = ref(false);
const isSubmittingReport = ref(false);

// Share Modal State
const isShareModalOpen = ref(false);

const openReportModal = () => {
  isReportModalOpen.value = true;
};

const closeReportModal = () => {
  isReportModalOpen.value = false;
};

const openShareModal = () => {
  isShareModalOpen.value = true;
};

const closeShareModal = () => {
  isShareModalOpen.value = false;
};

const handleReportSubmit = async (reportData) => {

  if (isSubmittingReport.value) return;

  if (!isAuthenticated.value || !user.value) {
    toast.add({
      severity: "warn",
      summary: t('product.toasts.warning'),
      detail: t('product.errors.login_required_report'),
      life: 3000,
    });
    return;
  }

  isSubmittingReport.value = true;

  try {
    const headers = {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
    };

    let token = user.value?.token || user.value?.access_token;
    if (!token && process.client) {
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

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const formData = new FormData();
    formData.append("user_id", merchantId.value);
    formData.append("title", reportData.reason);
    formData.append("description", reportData.details);
    // Backend validation expects report content; send both description and report_content
    formData.append("report_content", reportData.details);

    const response = await $fetch(
      "https://backend.wattani-sa.com/api/v1/report/user",
      {
        method: "POST",
        headers,
        body: formData,
      }
    );

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t('product.toasts.success'),
        detail: t('product.success.report_sent'),
        life: 3000,
      });
      closeReportModal();
    } else {
      throw new Error(response?.msg || t('product.errors.report_failed'));
    }
  } catch (err) {
    console.error("Error submitting report:", err);
    const errorMessage =
      err?.data?.msg || err?.data?.message || err?.message || "";
    toast.add({
      severity: "error",
      summary: t('product.toasts.error'),
      detail: errorMessage || t('product.errors.report_generic'),
      life: 4000,
    });
  } finally {
    isSubmittingReport.value = false;
  }
};

/* خريطة الأسماء للـ tabs علشان تظهر اسم التاب في الـ breadcrumb */
const tabsMap = computed(() => ({
  home: t('product.breadcrumb.tabs.home'),
  benefits: t('product.breadcrumb.tabs.benefits'),
  experts: t('product.breadcrumb.tabs.experts'),
  courses: t('product.breadcrumb.tabs.courses'),
}));

/* اسم التاب الذي جئت منه (أو قيمة افتراضية) */
const fromLabel = computed(() => tabsMap.value[route.query.from] || t('product.breadcrumb.tabs.default'));

/* الرابط الخلفي اعتمادًا على التاب */
const backLink = computed(() => {
  switch (route.query.from) {
    case "home":
      return "/"; // صفحة جديدة (الرئيسية)
    case "benefits":
      return "/benefits"; // صفحة مستقلة
    case "experts":
      return "/experts";
    case "courses":
      // Return to services page with tab parameter if available
      const tabParam = route.query.tab ? `?tab=${route.query.tab}` : "";
      return `/services${tabParam}`;
    default:
      // If coming from favorites component (category ID), route to services page
      const defaultTabParam = route.query.tab ? `?tab=${route.query.tab}` : "";
      return `/services${defaultTabParam}`;
  }
});

// Follow state
const isFollowing = ref(false);
const isLoadingFollow = ref(false);

// Watch advert to update follow state
watch(() => advert.value?.follow, (newValue) => {
  if (newValue !== undefined) {
    isFollowing.value = newValue;
  }
}, { immediate: true });

// Course Reviews State
const courseReviews = ref([]);
const isLoadingReviews = ref(false);
const reviewRating = ref(0);
const reviewHoverRating = ref(0);
const reviewComment = ref('');
const isSubmittingReview = ref(false);
const ratingText = ref('');

// Rating labels
const ratingLabels = computed(() => [
  'سيئ جداً',
  'سيئ',
  'جيد',
  'جيد جداً',
  'ممتاز',
]);

// Course Subscribe State
const isSubscribing = ref(false);

// Fetch course reviews
const fetchCourseReviews = async () => {
  if (!isCourseDetails.value) return;
  
  isLoadingReviews.value = true;
  
  try {
    const headers = getHeaders(true);
    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/courses/${id}/ratings`,
      {
        method: 'GET',
        headers: headers,
      }
    );

    if (response?.key === 'success' && response?.data) {
      // Data is in response.data.data according to API structure
      const reviewsData = response.data.data || [];
      courseReviews.value = reviewsData.map((review) => ({
        name: review.user?.name || review.name || 'مستخدم',
        rating: review.rate || review.rating || 0,
        rate: review.rate || review.rating || 0,
        text: review.comment || review.text || '',
        comment: review.comment || review.text || '',
        user: review.user || null,
        isNew: false,
      }));
    }
  } catch (err) {
    console.error('Error fetching course reviews:', err);
    courseReviews.value = [];
  } finally {
    isLoadingReviews.value = false;
  }
};

// Set review rating
const setReviewRating = (rating) => {
  reviewRating.value = rating;
  if (rating > 0) {
    ratingText.value = ratingLabels.value[rating - 1];
  } else {
    ratingText.value = '';
  }
};

// Submit course review
const submitCourseReview = async () => {
  // Basic Validation
  if (reviewRating.value === 0) {
    toast.add({
      severity: "warn",
      summary: t('product.toasts.warning'),
      detail: 'يرجى اختيار التقييم',
      life: 3000,
    });
    return;
  }

  if (!reviewComment.value.trim()) {
    toast.add({
      severity: "warn",
      summary: t('product.toasts.warning'),
      detail: 'يرجى كتابة تعليق',
      life: 3000,
    });
    return;
  }

  isSubmittingReview.value = true;

  try {
    const formData = new FormData();
    formData.append('comment', reviewComment.value.trim());
    formData.append('rate', reviewRating.value.toString());

    const headers = getHeaders(false); // Don't set Content-Type for FormData

    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/courses/${id}/rate`,
      {
        method: 'POST',
        headers: headers,
        body: formData,
      }
    );

    if (response?.key === 'success') {
      // Add new review to list
      const newReview = {
        name: 'أنت',
        rating: reviewRating.value,
        rate: reviewRating.value,
        text: reviewComment.value.trim(),
        comment: reviewComment.value.trim(),
        isNew: true,
      };

      courseReviews.value.push(newReview);

      // Reset form
      reviewComment.value = '';
      setReviewRating(0);
      reviewHoverRating.value = 0;

      toast.add({
        severity: "success",
        summary: t('product.toasts.success'),
        detail: 'تم إضافة التقييم بنجاح',
        life: 3000,
      });

      // Scroll to new review
      nextTick(() => {
        const reviewElements = document.querySelectorAll('.animate-fade-in');
        if (reviewElements.length > 0) {
          reviewElements[reviewElements.length - 1].scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
      });

      // Refresh reviews from API
      await fetchCourseReviews();
    } else {
      throw new Error(response?.msg || 'فشل في إضافة التقييم');
    }
  } catch (err) {
    console.error('Error submitting review:', err);
    toast.add({
      severity: "error",
      summary: t('product.toasts.error'),
      detail: err?.data?.msg || err?.message || 'فشل في إضافة التقييم',
      life: 3000,
    });
  } finally {
    isSubmittingReview.value = false;
  }
};

// Subscribe to course
const subscribeToCourse = async () => {
  if (!isAuthenticated.value || !user.value) {
    toast.add({
      severity: "warn",
      summary: t('product.toasts.warning'),
      detail: 'يرجى تسجيل الدخول للاشتراك في الدورة',
      life: 3000,
    });
    return;
  }

  isSubscribing.value = true;

  try {
    const headers = getHeaders(true);

    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/courses/${id}/order`,
      {
        method: 'POST',
        headers: headers,
      }
    );

    if (response?.key === 'success') {
      toast.add({
        severity: "success",
        summary: t('product.toasts.success'),
        detail: response?.msg || 'تم الاشتراك في الدورة بنجاح',
        life: 3000,
      });

      // Check if there's a payment URL to redirect to
      const paymentUrl = response?.data?.payment_url || 
                        response?.data?.url || 
                        response?.data?.link ||
                        response?.data?.redirect_url;

      if (paymentUrl && typeof paymentUrl === 'string' && paymentUrl.trim()) {
        // Redirect to payment page
        if (process.client && typeof window !== 'undefined') {
          setTimeout(() => {
            window.location.href = paymentUrl;
          }, 1000);
        }
      } else {
        // Redirect to my consultations page
        setTimeout(() => {
          navigateTo(localePath('/my-consultation'));
        }, 1500);
      }
    } else {
      throw new Error(response?.msg || 'فشل في الاشتراك');
    }
  } catch (err) {
    console.error('Error subscribing to course:', err);
    toast.add({
      severity: "error",
      summary: t('product.toasts.error'),
      detail: err?.data?.msg || err?.message || 'فشل في الاشتراك في الدورة',
      life: 3000,
    });
  } finally {
    isSubscribing.value = false;
  }
};

// Watch for course details and fetch reviews
watch(isCourseDetails, (newValue) => {
  if (newValue && advert.value) {
    fetchCourseReviews();
  }
}, { immediate: true });

// Toggle follow/unfollow via API
const toggleFollow = async () => {
  if (isLoadingFollow.value) return; // Prevent multiple clicks

  // Check if user is authenticated
  if (!isAuthenticated.value || !user.value) {
    toast.add({
      severity: "warn",
      summary: t('product.toasts.warning'),
      detail: t('product.errors.login_required_follow'),
      life: 3000,
    });
    return;
  }

  isLoadingFollow.value = true;

  try {
    // Debug: Log user info

    // Prepare headers - Laravel APIs typically use session cookies for authentication
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "X-Requested-With": "XMLHttpRequest", // Required for Laravel to recognize as AJAX request
    };

    // Try to get token if available (for API token auth)
    let token = user.value?.token || user.value?.access_token;
    if (!token && process.client) {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          token = parsedUser?.token || parsedUser?.access_token;
        }
      } catch (e) {
        console.error('Error getting token from localStorage:', e);
      }
    }

    // Add Authorization header if token exists (for API token auth)
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    } else {
    }

    // Make the API request
    // Note: For cross-origin requests with cookies, backend CORS must allow credentials
    const response = await $fetch(
      "https://backend.wattani-sa.com/api/v1/users/toggle-follow",
      {
        method: "POST",
        headers: headers,
        body: {
          user_id: merchantId.value, // Send the merchant/user ID to follow/unfollow
        },
      }
    );

    if (response && response.key === "success") {
      // Update follow state based on API response
      if (response.data !== undefined) {
        const newFollowState = response.data.is_following !== undefined ? response.data.is_following :
          (response.data.following !== undefined ? response.data.following : !isFollowing.value);
        isFollowing.value = newFollowState;
        if (advert.value) {
          advert.value.follow = newFollowState;
        }
      } else {
        isFollowing.value = !isFollowing.value;
        if (advert.value) {
          advert.value.follow = isFollowing.value;
        }
      }

      toast.add({
        severity: "success",
        summary: t('product.toasts.success'),
        detail: isFollowing.value ? t('product.success.follow_success') : t('product.success.unfollow_success'),
        life: 3000,
      });
    } else {
      throw new Error(response?.msg || t('product.errors.follow_update_failed'));
    }
  } catch (err) {
    console.error("Error toggling follow:", err);
    console.error("Full error object:", err);

    // Check if error is due to authentication
    const errorMessage = err?.data?.message || err?.message || err?.data?.msg || "";
    const isAuthError = errorMessage.includes("user") && errorMessage.includes("null") ||
      err?.status === 401 ||
      err?.statusCode === 401;

    if (isAuthError) {
      toast.add({
        severity: "error",
        summary: t('product.toasts.auth_error'),
        detail: t('product.errors.auth_required'),
        life: 5000,
      });
      // Optionally redirect to login
      // navigateTo('/login');
    } else {
      toast.add({
        severity: "error",
        summary: t('product.toasts.error'),
        detail: errorMessage || t('product.errors.follow_update_generic'),
        life: 3000,
      });
    }
  } finally {
    isLoadingFollow.value = false;
  }
};
</script>

<style scoped>
main {
  min-height: 60vh;
  background: transparent;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-in-out;
}
</style>
