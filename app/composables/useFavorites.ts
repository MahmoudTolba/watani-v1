// composables/useFavorites.ts

interface FavoriteAdvert {
  id: number | string;
  title?: string;
  price?: string;
  rating?: string;
  image?: string;
  location?: string;
  timeAgo?: string;
  owner?: {
    name: string;
    avatar: string;
  };
  isFav?: boolean;
  [key: string]: any;
}

interface FavoritesResponse {
  key: string;
  msg: string;
  data?: {
    favorites?: {
      data: FavoriteAdvert[];
      pagination?: {
        total_items: number;
        count_items: number;
        per_page: number;
        total_pages: number;
        current_page: number;
        next_page_url: string | null;
        prev_page_url: string | null;
      };
    };
    adverts?: FavoriteAdvert[];
    data?: FavoriteAdvert[];
  };
}

interface ToggleFavoriteResponse {
  key: string;
  msg: string;
  data?: {
    is_favourite?: boolean;
  };
}

/* ===============================
   Helper: Get Auth Token
================================ */
const getAuthToken = (): string | null => {
  if (process.server) return null;

  try {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;

    const parsedUser = JSON.parse(storedUser);
    return parsedUser?.token || parsedUser?.access_token || null;
  } catch (e) {
    console.error("Token parse error:", e);
    return null;
  }
};

/* ===============================
   useFavorites Composable
================================ */
export const useFavorites = () => {
  /* ---------- Fetch Favorites ---------- */
  const fetchFavorites = async (page: number = 1, perPage: number = 20) => {
    const token = getAuthToken();

    if (!token) {
      throw {
        key: "unauthenticated",
        msg: "يرجى تسجيل الدخول أولاً",
      };
    }

    try {
      const response = await $fetch<FavoritesResponse>(
        "https://backend.wattani-sa.com/api/v1/favorites/advert",
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          query: {
            page,
            per_page: perPage,
          },
        }
      );

      if (response?.key === "success") {
        return response.data;
      }

      throw response;
    } catch (e) {
      console.error("Fetch favorites error:", e);
      throw e;
    }
  };

  /* ---------- Toggle Favorite ---------- */
  const toggleFavorite = async (advertId: number | string) => {
    if (!advertId) {
      throw {
        key: "invalid_id",
        msg: "معرّف الإعلان غير صالح",
      };
    }

    const token = getAuthToken();

    if (!token) {
      throw {
        key: "unauthenticated",
        msg: "يرجى تسجيل الدخول أولاً",
      };
    }

    // ✅ form-data (مطابق للـ Backend)
    const formData = new FormData();
    formData.append("advert_id", String(advertId));

    try {
      const response = await $fetch<ToggleFavoriteResponse>(
        "https://backend.wattani-sa.com/api/v1/toggle-favorite/advert",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            // ❌ لا تضع Content-Type مع FormData
          },
          body: formData,
        }
      );

      if (response?.key === "success") {
        return response;
      }

      throw response;
    } catch (e) {
      console.error("Toggle favorite error:", e);
      throw e;
    }
  };

  return {
    fetchFavorites,
    toggleFavorite,
  };
};
