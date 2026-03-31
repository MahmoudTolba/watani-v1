import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useAsyncData } from "#app";

interface Slider {
  id: number;
  image: string;
  title: string;
  description: string;
  url: string;
  start_date: string;
  end_date: string;
}

interface Category {
  id: number;
  name: string;
  image: string;
  type: {
    id: number;
    name: string;
    title: string;
  };
}

interface LandingPageData {
  logo?: string;
  landing_page_image?: string;
  about?: {
    title: string;
    content: string;
  };
  platform_about?: {
    title: string;
    content: string;
  };
  landing_text?: {
    title: string;
    content: string;
  };
  app_links?: {
    app_store: string;
    google_play: string;
  };
  sliders?: Slider[];
  categories?: Category[];
}

interface LandingPageResponse {
  key: string;
  msg: string;
  data: LandingPageData;
}

const landingPageData = ref<LandingPageData | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);

export const useLandingPage = () => {
  const { locale } = useI18n();

  const fetchLandingPageData = async () => {
    // Return cached data if already loaded
    if (landingPageData.value) {
      return landingPageData.value;
    }

    isLoading.value = true;
    error.value = null;

    try {
      // استخدم API الصفحة الرئيسية الجديد فقط
      const homeResponse = await $fetch<LandingPageResponse>(
        "https://backend.wattani-sa.com/api/v1/home",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale.value,
            lang: locale.value,
          },
        }
      );

      if (homeResponse?.key === "success" && homeResponse.data) {
        landingPageData.value = homeResponse.data;
        return landingPageData.value;
      }

      throw new Error("فشل في تحميل بيانات الصفحة الرئيسية");
    } catch (err: any) {
      console.error("Error fetching landing page data:", err);
      error.value =
        err?.data?.message ||
        err?.message ||
        err?.data?.msg ||
        "حدث خطأ أثناء تحميل بيانات الصفحة الرئيسية. الرجاء المحاولة مرة أخرى.";
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const ensureLandingPageData = async () => {
    if (landingPageData.value) return landingPageData.value;

    const { data, error: asyncError } = await useAsyncData("landing-page", () =>
      fetchLandingPageData()
    );

    if (data.value) {
      landingPageData.value = data.value;
      return landingPageData.value;
    }

    if (asyncError.value) {
      error.value =
        (asyncError.value as Error)?.message ||
        "حدث خطأ أثناء تحميل بيانات الصفحة الرئيسية. الرجاء المحاولة مرة أخرى.";
    }

    return landingPageData.value;
  };

  return {
    landingPageData,
    isLoading,
    error,
    fetchLandingPageData,
    ensureLandingPageData,
  };
};
