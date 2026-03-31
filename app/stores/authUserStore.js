import { defineStore } from "pinia";
import { ref } from "vue";
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

export const useAuthStore = defineStore(
  "auth",
  () => {
    const emptyAuthUser = () => ({
      id: null,
      name: null,
      avatar: null,
    });
    const authUser = ref({
      id: null,
      name: null,
      avatar: null,
    });
    const token = ref("");
    const routeFrom = ref("");
    const phone = ref("");
    const deviceId = ref(null);
    const contactInfo = ref({});

    // notification
    const alerts = ref([]);
    const alertsCount = ref(0);
    const updateUserData = (data) => {
      // Important: allow clearing user data (visitor mode / logout)
      if (!data) {
        authUser.value = emptyAuthUser();
        token.value = "";
        routeFrom.value = "";
        return;
      }

      authUser.value = data;
      token.value = data?.token || data?.access_token || "";
    };

    const setRouteFrom = (route) => {
      routeFrom.value = route;
    };
    const setPhone = (newPhone) => {
      phone.value = String(newPhone ?? "").trim();
    };
    const setDeviceId = (id) => {
      deviceId.value = id;
    };
    const setContactInfo = (info) => {
      contactInfo.value = info;
    };

    const addAlert = async (payload) => {
      alerts.value.unshift(payload);

      // increasing  alertsCount will trigger watch on alert count and refetch latest notifications data
      alertsCount.value++;

      // auto remove after 6s
      setTimeout(() => alerts.value.pop(), 6000);
    }



    return {
      authUser,
      token,
      updateUserData,
      routeFrom,
      setRouteFrom,
      phone,
      setPhone,
      deviceId,
      setDeviceId,
      contactInfo,
      setContactInfo,
      addAlert,
      alerts,
      alertsCount
    };
  },
  {
    persist: true
  }
);
