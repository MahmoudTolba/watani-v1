<template>
  <div :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <!-- start of notification content -->
    <div class="notifications-container p-10 mx-10 bg-white font-sans">
      <div class="header flex justify-between items-center mb-5">
        <h1 class="title text-xl">
          {{ t("notifications.title") }}
          <span
            v-if="notificationsStore.unreadCount > 0"
            class="unread-badge inline-block bg-red-500 text-white text-sm px-2 py-1 rounded-full mr-2"
          >
            {{ notificationsStore.unreadCount }}
          </span>
        </h1>
        <button
          v-if="totalRecords > 0"
          class="delete-all-btn bg-transparent border-none text-red-500 text-base cursor-pointer flex items-center gap-[5px]"
          @click="showDeleteConfirm = true"
          :disabled="isDeleting"
        >
          <img
            src="/icons/trash-icon.svg"
            alt="delete-icon"
            class="bg-[#D92D2026] p-2 rounded-md"
          />
          {{ t("notifications.delete_all") }}
        </button>
      </div>

      <!-- Loading State -->
      <div
        v-if="isLoading"
        class="text-center py-8 min-h-[70vh] flex items-center justify-center"
      >
        <div
          class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"
        ></div>
        <p class="text-gray-500 mt-4">{{ t("notifications.loading") }}</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center py-8">
        <p class="text-red-500 mb-4">{{ error }}</p>
        <button
          @click="() => loadNotifications(1)"
          class="bg-linear-to-r from-[#00a859] to-[#15c472] text-white py-2 px-6 rounded-lg hover:opacity-90 transition"
        >
          {{ t("notifications.retry") }}
        </button>
      </div>

      <!-- Notifications List -->
      <div v-else>
        <!-- Debug Info (can be removed later) -->
        <div v-if="false" class="mb-4 p-4 bg-gray-100 rounded text-xs">
          <p>
            <strong>Notifications loaded:</strong> {{ notifications.length }}
          </p>
          <p><strong>Total records:</strong> {{ totalRecords }}</p>
          <p><strong>Current page:</strong> {{ currentPage }}</p>
          <p>
            <strong>Notification types:</strong>
            {{ notificationTypes?.length || 0 }}
          </p>
          <p>
            <strong>First notification:</strong>
            {{
              notifications[0]
                ? JSON.stringify(notifications[0], null, 2)
                : "None"
            }}
          </p>
        </div>

        <ul
          class="notifications-list list-none p-0 m-0 space-y-3"
          v-if="visibleNotifications.length"
        >
          <li
            v-for="notification in visibleNotifications"
            :key="notification.id"
            class="notification-item bg-gray-50 rounded-lg p-4 flex items-center justify-between gap-4 transition-all hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00a859]"
            role="button"
            tabindex="0"
            @click="handleNotificationClick(notification)"
            @keydown.enter.prevent="handleNotificationClick(notification)"
            @keydown.space.prevent="handleNotificationClick(notification)"
          >
            <!-- Bell Icon on Right (RTL) -->
            <div class="shrink-0">
              <img
                src="/icons/bell-icon.svg"
                alt="bell-icon"
                class="w-5 h-5"
                :class="{
                  'opacity-100': !notification.read_at,
                  'opacity-50': notification.read_at,
                }"
              />
            </div>

            <!-- Notification Text in Middle -->
            <div
              class="flex-1"
              :class="locale === 'ar' ? 'text-right' : 'text-left'"
            >
              <p class="text-sm text-gray-800 font-medium">
                {{ getNotificationTitle(notification) }}
              </p>
            </div>

            <!-- Trash Icon -->
            <div class="shrink-0">
              <button
                class="delete-single-btn bg-transparent border-none cursor-pointer p-0"
                @click.stop="deleteSingle(notification.id)"
                :disabled="isDeleting"
                :title="t('notifications.delete_notification')"
              >
                <img
                  src="/icons/trash-icon.svg"
                  alt="delete-icon"
                  class="w-5 h-5"
                />
              </button>
            </div>
          </li>
        </ul>
        <p v-else class="text-center text-gray-400 py-6">
          {{ t("notifications.no_notifications") }}
        </p>

        <Paginator
          v-if="totalRecords > rows"
          :rows="rows"
          :totalRecords="totalRecords"
          :first="(currentPage - 1) * rows"
          :rowsPerPageOptions="[5, 10, 20]"
          @page="onPageChange"
          class="mt-6"
        />
      </div>

      <Dialog
        v-model:visible="showDeleteConfirm"
        modal
        :dismissableMask="true"
        :showHeader="false"
        class="delete-confirm-dialog"
        :style="{ width: '640px', maxWidth: '640px' }"
        :breakpoints="{ '768px': '92vw', '480px': '96vw' }"
      >
        <div
          class="flex flex-col items-center text-center gap-5 px-4 py-10 sm:px-10 sm:py-12"
        >
          <img
            src="/icons/delete-modal.svg"
            alt="delete"
            class="w-24 h-24 mx-auto"
          />

          <div class="space-y-2">
            <p class="text-lg sm:text-xl font-semibold text-[#333]">
              {{ t("notifications.delete_confirm_title") }}
            </p>
            <p class="text-sm sm:text-base text-[#555]">
              {{ t("notifications.delete_confirm_message") }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 w-full mt-2 sm:mt-4">
            <button
              class="w-full sm:w-1/2 bg-[#B32727] text-white py-3 sm:py-3.5 px-4 rounded-lg font-semibold shadow-sm hover:brightness-90 transition disabled:opacity-60"
              @click="confirmDeleteAll"
              :disabled="isDeleting"
            >
              {{
                isDeleting
                  ? t("notifications.deleting")
                  : t("notifications.confirm_delete")
              }}
            </button>
            <button
              class="w-full sm:w-1/2 bg-linear-to-r from-[#00a859] to-[#15c472] text-white py-3 sm:py-3.5 px-4 rounded-lg font-semibold shadow-sm hover:brightness-95 transition disabled:opacity-60"
              @click="showDeleteConfirm = false"
              :disabled="isDeleting"
            >
              {{ t("notifications.cancel") }}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
    <!-- end of notification content -->
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: "auth",
});
import { computed, ref, watch, onMounted } from "vue";
import Dialog from "primevue/dialog";
import Paginator from "primevue/paginator";
import { useNotificationsStore } from "~/stores/notifications";
import { useNotifications } from "~/composables/useNotifications";
import { useToast } from "primevue/usetoast";

const { t, locale } = useI18n();
const notificationsStore = useNotificationsStore() as any;
const {
  fetchNotifications,
  markAsRead,
  deleteNotification,
  deleteAllNotifications,
  fetchNotificationsCount,
  fetchNotificationTypes,
  notificationTypes,
} = useNotifications();
const toast = useToast();

const notifications = ref<any[]>([]);
const rows = ref(20);
const currentPage = ref(1);
const totalRecords = ref(0);
const pagination = ref<any>(null);
const showDeleteConfirm = ref(false);
const isLoading = ref(false);
const isDeleting = ref(false);
const error = ref<string | null>(null);

const visibleNotifications = computed(() => notifications.value);

// Get notification title from type or fallback to message
const getNotificationTitle = (notification: any) => {
  if (!notification) return '';

  // إذا فيه عنوان مباشر
  if (notification.title) return notification.title;

  // جلب عنوان من أنواع الإشعارات
  if (notification.type && notificationTypes.value.length > 0) {
    const typeInfo = notificationTypes.value.find(
      (t: any) => t.key === notification.type
    );
    if (typeInfo) return typeInfo.title;
  }

  // fallback
  return notification.body || notification.message || t("notifications.date.default");
};


const loadNotifications = async (page: number = currentPage.value) => {
  isLoading.value = true;
  error.value = null;
  currentPage.value = page;

  try {
    // Fetch notifications with pagination
    const data = await fetchNotifications(page, rows.value);

    notifications.value = data.notifications?.data || [];
    pagination.value = data.notifications?.pagination || null;
    totalRecords.value =
      pagination.value?.total_items || notifications.value.length;

    // Update store with current page notifications
    notificationsStore.setNotifications(notifications.value, data.unread_count);

    // Fetch unread count separately to ensure it's up to date
    await loadUnreadCount();
  } catch (err: any) {
    console.error("Error loading notifications:", err);
    const isUnauthenticated =
      err?.data?.key === "unauthenticated" ||
      err?.data?.msg?.includes("يرجى اعادة تسجيل الدخول");
    error.value = isUnauthenticated
      ? t("notifications.error.unauthenticated")
      : err?.data?.msg || err?.message || t("notifications.error.loading");

    // Show error toast
    toast.add({
      severity: "error",
      summary: t("notifications.error.title"),
      detail: error.value,
      life: 3000,
    });

    // Redirect to login if unauthenticated
    if (isUnauthenticated) {
      setTimeout(() => {
        navigateTo("/login");
      }, 500);
    }
  } finally {
    isLoading.value = false;
  }
};

const loadUnreadCount = async () => {
  try {
    const countData = await fetchNotificationsCount();
    if (countData?.unread_count !== undefined) {
      notificationsStore.unreadCount = countData.unread_count;
    }
  } catch (err: any) {
    console.error("Error loading unread count:", err);
    // Don't show error toast for count, just log it
  }
};

interface MarkReadOptions {
  silent?: boolean;
}

const markNotificationAsRead = async (
  notificationId: string,
  options: MarkReadOptions = {}
) => {
  const { silent = false } = options;
  try {
    await markAsRead(notificationId);
    notificationsStore.markAsRead(notificationId);

    // Update local notification state
    const notification = notifications.value.find(
      (n) => n.id === notificationId
    );
    if (notification) {
      notification.read_at = new Date().toISOString();
    }

    // Reload unread count
    await loadUnreadCount();

    if (!silent) {
      toast.add({
        severity: "success",
        summary: t("notifications.success.title"),
        detail: t("notifications.success.marked_read"),
        life: 2000,
      });
    }
  } catch (err: any) {
    console.error("Error marking notification as read:", err);
    if (!silent) {
      toast.add({
        severity: "error",
        summary: t("notifications.error.title"),
        detail: t("notifications.error.update"),
        life: 3000,
      });
    }
  }
};

const parseNotificationData = (notification: any) => {
  if (!notification) return null;
  const payload = notification.data ?? notification.payload;

  if (!payload) return null;

  if (typeof payload === "object") {
    return payload;
  }

  if (typeof payload === "string") {
    try {
      return JSON.parse(payload);
    } catch (error) {
      console.warn("Unable to parse notification payload", error);
      return null;
    }
  }

  return null;
};

const normalizeRoute = (target: string) => {
  if (!target || typeof target !== "string") return null;
  const trimmed = target.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

const resolveNotificationTarget = (notification: any) => {
  const data = parseNotificationData(notification) || {};
  const typeKey = notification.type;

  // إذا فيه رابط مباشر
  const directTarget =
    data.url ||
    data.path ||
    data.route ||
    data.redirect ||
    data.redirect_url ||
    data.link ||
    data.click_action ||
    notification?.url ||
    notification?.path ||
    notification?.click_action;
  if (directTarget) return normalizeRoute(directTarget);

  // بناءً على نوع الإشعار (key)
  switch (typeKey) {
    case 'follow_user':
    case 'unfollow_user':
      if (data.user_id) return `/merchant/${data.user_id}`;
      break;

    case 'advert_create':
    case 'advert_expired':
    case 'follow_advert':
    case 'unfollow_advert':
    case 'rate_advert':
      if (data.advert_id || data.ad_id || data.id) {
        return `/product/${data.advert_id || data.ad_id || data.id}`;
      }
      break;

    case 'course_order_activated':
    case 'course_order_approved':
    case 'course_order_completed':
    case 'course_order_rejected':
    case 'course_order_paid':
    case 'course_order_payment':
      // Redirect to my-consultation page instead of course detail page
      return `/my-consultation`;

    case 'complaint_reply':
    case 'complaint_under_review':
      if (data.complaint_id || data.id) return `/my-complaints/${data.complaint_id || data.id}`;
      break;

    case 'consultant_application_approved':
      return `/profile?tab=packages`;
    
    case 'consultant_application_rejected':
      return `/consultant-applications`;

    case 'rate_user':
      if (data.user_id) return `/merchant/${data.user_id}?scrollToReviews=true`;
      break;

    case 'block':
    case 'unblocked':
      return `/account/settings`;

    default:
      // fallback
      if (data.slug || data.slug_id) return `/product/${data.slug || data.slug_id}`;
      break;
  }

  return null; // لا يوجد روت
};



const handleNotificationClick = async (notification: any) => {
  if (!notification?.id) return;

  const targetRoute = resolveNotificationTarget(notification);

  if (!notification.read_at) {
    try {
      await markNotificationAsRead(notification.id, { silent: true });
    } catch (error) {
      console.error("Failed to mark notification as read from click", error);
    }
  }

  if (targetRoute) {
    await navigateTo(targetRoute);
  } else {
    console.warn("No navigation target found for notification", notification);
  }
};

const deleteSingle = async (notificationId: string) => {
  try {
    isDeleting.value = true;
    await deleteNotification(notificationId);
    notificationsStore.deleteById(notificationId);

    // Remove from local notifications
    notifications.value = notifications.value.filter(
      (n) => n.id !== notificationId
    );
    totalRecords.value = Math.max(0, totalRecords.value - 1);

    // Reload unread count
    await loadUnreadCount();

    // If current page is empty and not first page, go to previous page
    if (notifications.value.length === 0 && currentPage.value > 1) {
      await loadNotifications(currentPage.value - 1);
    }

    toast.add({
      severity: "success",
      summary: t("notifications.success.title"),
      detail: t("notifications.success.deleted"),
      life: 2000,
    });
  } catch (err: any) {
    console.error("Error deleting notification:", err);
    toast.add({
      severity: "error",
      summary: t("notifications.error.title"),
      detail: t("notifications.error.delete"),
      life: 3000,
    });
  } finally {
    isDeleting.value = false;
  }
};

const confirmDeleteAll = async () => {
  try {
    isDeleting.value = true;
    const ids = notifications.value.map((n) => n.id);
    await deleteAllNotifications(ids);
    notificationsStore.deleteAll();
    notifications.value = [];
    totalRecords.value = 0;
    currentPage.value = 1;
    showDeleteConfirm.value = false;

    // Reload unread count
    await loadUnreadCount();

    toast.add({
      severity: "success",
      summary: t("notifications.success.title"),
      detail: t("notifications.success.deleted_all"),
      life: 2000,
    });
  } catch (err: any) {
    console.error("Error deleting all notifications:", err);
    toast.add({
      severity: "error",
      summary: t("notifications.error.title"),
      detail: t("notifications.error.delete_all"),
      life: 3000,
    });
  } finally {
    isDeleting.value = false;
  }
};

const onPageChange = async (event: any) => {
  rows.value = event.rows;
  const newPage = Math.floor(event.first / event.rows) + 1;
  await loadNotifications(newPage);
};

const formatDate = (dateString: string) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return t("notifications.date.now");
  if (diffMins < 60)
    return t("notifications.date.minutes_ago", { count: diffMins });
  if (diffHours < 24)
    return t("notifications.date.hours_ago", { count: diffHours });
  if (diffDays < 7)
    return t("notifications.date.days_ago", { count: diffDays });

  const localeCode = locale.value === "ar" ? "ar-SA" : "en-US";
  return date.toLocaleDateString(localeCode, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// notification logic
const authStore = useAuthStore();
const unreadCount = computed(() => authStore.alertsCount);

watch(unreadCount, async () => {
  await loadNotifications(1);
  authStore.alertsCount = 0;
});

// Load notifications and notification types on mount
onMounted(async () => {
  authStore.alertsCount = 0;

  await loadNotifications(1);
  // Load notification types for future use (filtering, etc.)
  try {
    await fetchNotificationTypes();
  } catch (err) {
    console.error("Error loading notification types:", err);
    // Don't show error, just log it
  }
});
</script>

<style scoped></style>
