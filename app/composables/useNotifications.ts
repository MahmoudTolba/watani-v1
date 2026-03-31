interface NotificationType {
  key: string;        // مثال: "advert_create", "follow_user"
  title: string;      // العنوان المعروض
  target?: string;    // مثلاً "user", "admin", ...
  [prop: string]: any; // أي خصائص إضافية
}

interface NotificationTypesResponse {
  key: string;
  msg: string;
  data: {
    types: NotificationType[];
  };
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  created_at: string;
  read_at?: string;
  data?: any;
}

interface NotificationsResponse {
  key: string;
  msg: string;
  data: {
    notifications: {
      data: Notification[];
      pagination?: {
        total_items: number;
        count_items: number;
        per_page: number;
        total_pages: number;
        current_page: number;
        next_page_url: string;
        perv_page_url: string;
      };
    };
    unread_count?: number;
  };
}

interface NotificationsCountResponse {
  key: string;
  msg: string;
  data: {
    unread_count?: number;
    total_count?: number;
  };
}

const notificationTypes = ref<NotificationType[]>([]);
const isLoadingTypes = ref(false);
const typesError = ref<string | null>(null);
let lastNotificationTypesLocale: string | null = null;

const buildAuthHeaders = (lang?: string) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "X-API-KEY": "5f43766dcd92b8c3e7639d2a8791063c",
  };

  let token: string | null = null;

  if (typeof window !== "undefined") {
    try {
      // Try multiple sources for token (like useAdverts.ts does)
      const userStore = useUserStore();
      const authStore = useAuthStore();
      
      token = userStore.token || authStore.authUser?.token || authStore.token;
      
      // Fallback to localStorage
      if (!token) {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          token = parsedUser?.token || parsedUser?.access_token;
        }
      }
    } catch (e) {
      console.error("Error getting token:", e);
    }
  }

  if (!token) {
    console.error('No authentication token found. User needs to login.');
    const unauthError: any = new Error("unauthenticated");
    unauthError.data = {
      key: "unauthenticated",
      msg: "يرجى اعادة تسجيل الدخول",
    };
    throw unauthError;
  }

  if (lang) {
    headers["lang"] = lang;
    headers["Accept-Language"] = lang;
  }

  headers["Authorization"] = `Bearer ${token}`;
  return headers;
};

export const useNotifications = () => {
  const { locale } = useI18n();

  const fetchNotificationTypes = async () => {
    const currentLocale = locale.value;

    // Return cached data if already loaded for this locale
    if (
      notificationTypes.value.length > 0 &&
      lastNotificationTypesLocale === currentLocale
    ) {
      return notificationTypes.value;
    }

    isLoadingTypes.value = true;
    typesError.value = null;

    try {
      const response = await $fetch<NotificationTypesResponse>(
        'https://backend.wattani-sa.com/api/v1/notification-types',
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            lang: currentLocale,
            'Accept-Language': currentLocale,
          },
        }
      );

      if (response && response.key === 'success' && response.data?.types) {
        notificationTypes.value = response.data.types;
        lastNotificationTypesLocale = currentLocale;
        return response.data.types;
      } else {
        throw new Error(response?.msg || 'فشل في تحميل أنواع الإشعارات');
      }
    } catch (err: any) {
      console.error('Error fetching notification types:', err);
      typesError.value =
        err?.data?.message ||
        err?.message ||
        err?.data?.msg ||
        'حدث خطأ أثناء تحميل أنواع الإشعارات.';
      throw err;
    } finally {
      isLoadingTypes.value = false;
    }
  };

  const fetchNotifications = async (page: number = 1, perPage: number = 20) => {
    try {
      const headers = buildAuthHeaders(locale.value);
      const response = await $fetch<NotificationsResponse>(
        'https://backend.wattani-sa.com/api/v1/notifications',
        {
          method: 'GET',
          headers: headers,
          query: {
            page,
            per_page: perPage,
          },
        }
      );

      // Check for unauthenticated response
      if (response && response.key === 'unauthenticated') {
        console.error('Notifications API returned unauthenticated:', response);
        const unauthError: any = new Error('unauthenticated');
        unauthError.data = {
          key: 'unauthenticated',
          msg: response.msg || 'يرجى اعادة تسجيل الدخول',
        };
        throw unauthError;
      }

      if (response && response.key === 'success') {
        // Check if data exists
        if (!response.data) {
          console.warn('Notifications API returned success but no data:', response);
          // Return empty structure
          return {
            notifications: { data: [], pagination: null },
            unread_count: 0
          };
        }
        
        // Check if notifications data exists
        if (!response.data.notifications) {
          console.warn('Notifications API returned success but no notifications:', response);
          return {
            notifications: { data: [], pagination: null },
            unread_count: response.data.unread_count || 0
          };
        }
        
        return response.data;
      } else {
        console.warn('Notifications API returned non-success response:', response);
        throw new Error(response?.msg || 'فشل في تحميل الإشعارات');
      }
    } catch (err: any) {
      console.error('Error fetching notifications:', err);
      console.error('Error details:', {
        message: err?.message,
        data: err?.data,
        status: err?.status,
        statusCode: err?.statusCode,
        response: err?.response,
      });
      throw err;
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const headers = buildAuthHeaders(locale.value);
      const response = await $fetch(
        `https://backend.wattani-sa.com/api/v1/notifications/${notificationId}/read`,
        {
          method: 'POST',
          headers: headers,
        }
      );

      // Check for unauthenticated response
      if (response && (response as any).key === 'unauthenticated') {
        console.error('Mark as read API returned unauthenticated:', response);
        const unauthError: any = new Error('unauthenticated');
        unauthError.data = {
          key: 'unauthenticated',
          msg: (response as any).msg || 'يرجى اعادة تسجيل الدخول',
        };
        throw unauthError;
      }

      return response;
    } catch (err: any) {
      console.error('Error marking notification as read:', err);
      throw err;
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const headers = buildAuthHeaders(locale.value);
      const response = await $fetch(
        `https://backend.wattani-sa.com/api/v1/delete-notification/${notificationId}`,
        {
          method: 'DELETE',
          headers: headers,
        }
      );

      // Handle backend exception wrapper
      if (response && (response as any).key === 'exception') {
        const exceptionError: any = new Error((response as any).msg || 'حدث خطأ أثناء حذف الإشعار');
        exceptionError.data = {
          key: 'exception',
          msg: (response as any).msg || 'حدث خطأ أثناء حذف الإشعار',
        };
        throw exceptionError;
      }

      // Handle unauthenticated response
      if (response && (response as any).key === 'unauthenticated') {
        const unauthError: any = new Error('unauthenticated');
        unauthError.data = {
          key: 'unauthenticated',
          msg: (response as any).msg || 'يرجى اعادة تسجيل الدخول',
        };
        throw unauthError;
      }

      return response;
    } catch (err: any) {
      console.error('Error deleting notification:', err);
      throw err;
    }
  };

  const deleteAllNotifications = async (notificationIds: string[] = []) => {
    try {
      const headers = buildAuthHeaders(locale.value);

      // If we have ids, delete them one by one using the same endpoint
      if (notificationIds.length > 0) {
        await Promise.all(
          notificationIds.map((id) =>
            $fetch(`https://backend.wattani-sa.com/api/v1/delete-notification/${id}`, {
              method: 'DELETE',
              headers,
            })
          )
        );
        return { key: 'success', msg: 'deleted' };
      }

      // Fallback to bulk delete-all route if no ids provided
      const response = await $fetch(
        'https://backend.wattani-sa.com/api/v1/notifications/delete-all',
        {
          method: 'DELETE',
          headers: headers,
        }
      );

      if (response && (response as any).key === 'exception') {
        const exceptionError: any = new Error((response as any).msg || 'حدث خطأ أثناء حذف جميع الإشعارات');
        exceptionError.data = {
          key: 'exception',
          msg: (response as any).msg || 'حدث خطأ أثناء حذف جميع الإشعارات',
        };
        throw exceptionError;
      }

      if (response && (response as any).key === 'unauthenticated') {
        const unauthError: any = new Error('unauthenticated');
        unauthError.data = {
          key: 'unauthenticated',
          msg: (response as any).msg || 'يرجى اعادة تسجيل الدخول',
        };
        throw unauthError;
      }

      return response;
    } catch (err: any) {
      console.error('Error deleting all notifications:', err);
      throw err;
    }
  };

  const fetchNotificationsCount = async () => {
    try {
      const headers = buildAuthHeaders(locale.value);
      const response = await $fetch<NotificationsCountResponse>(
        'https://backend.wattani-sa.com/api/v1/count-notifications',
        {
          method: 'GET',
          headers: headers,
        }
      );

      // Check for unauthenticated response
      if (response && response.key === 'unauthenticated') {
        console.error('Notifications Count API returned unauthenticated:', response);
        const unauthError: any = new Error('unauthenticated');
        unauthError.data = {
          key: 'unauthenticated',
          msg: response.msg || 'يرجى اعادة تسجيل الدخول',
        };
        throw unauthError;
      }

      if (response && response.key === 'success') {
        // Check if data exists
        if (!response.data) {
          console.warn('Notifications Count API returned success but no data:', response);
          // Return default count structure
          return {
            unread_count: 0,
            total_count: 0
          };
        }
        
        return response.data;
      } else {
        console.warn('Notifications Count API returned non-success response:', response);
        throw new Error(response?.msg || 'فشل في جلب عدد الإشعارات');
      }
    } catch (err: any) {
      console.error('Error fetching notifications count:', err);
      console.error('Error details:', {
        message: err?.message,
        data: err?.data,
        status: err?.status,
        statusCode: err?.statusCode,
        response: err?.response,
      });
      throw err;
    }
  };

  return {
    notificationTypes,
    isLoadingTypes,
    typesError,
    fetchNotificationTypes,
    fetchNotifications,
    markAsRead,
    deleteNotification,
    deleteAllNotifications,
    fetchNotificationsCount,
  };
};

