<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      @click.self="closeModal"
    >
      <div
        class="w-full max-w-md rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden"
        :dir="isRTL ? 'rtl' : 'ltr'"
      >
        <!-- Header -->
        <div class="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <h2
            id="share-modal-title"
            class="text-xl sm:text-2xl font-bold text-gray-900"
            :class="isRTL ? 'text-right' : 'text-left'"
          >
            {{ t('share_modal.title') }}
          </h2>
          <button
            type="button"
            class="text-gray-500 hover:text-gray-700 transition p-2 rounded-lg hover:bg-gray-100"
            @click="closeModal"
            :aria-label="t('share_modal.close')"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <!-- Content -->
        <div class="p-4 sm:p-6">
          <!-- Link Display -->
          <div class="mb-6">
            <label
              class="block mb-2 font-semibold text-gray-700"
              :class="isRTL ? 'text-right' : 'text-left'"
            >
              {{ t('share_modal.link_label') }}
            </label>
            <div class="flex items-center gap-2">
              <input
                :value="shareUrl"
                readonly
                class="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#15C472] focus:border-transparent"
                :class="isRTL ? 'text-right' : 'text-left'"
              />
              <button
                type="button"
                @click="copyToClipboard"
                class="px-4 py-3 bg-gradient-to-r from-[#00a859] to-[#15c472] text-white font-semibold rounded-lg hover:opacity-90 transition-all duration-200 whitespace-nowrap"
              >
                {{ isCopied ? t('share_modal.copied') : t('share_modal.copy') }}
              </button>
            </div>
          </div>

          <!-- Social Share Buttons -->
          <div class="mb-4">
            <label
              class="block mb-3 font-semibold text-gray-700"
              :class="isRTL ? 'text-right' : 'text-left'"
            >
              {{ t('share_modal.share_via') }}
            </label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <!-- WhatsApp -->
              <button
                type="button"
                @click="shareOnWhatsApp"
                class="flex flex-col items-center justify-center gap-2 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200"
              >
                <img src="/icons/whatsapp.svg" alt="WhatsApp" class="w-8 h-8" />
                <span class="text-sm font-medium text-gray-700">WhatsApp</span>
              </button>

              <!-- Twitter/X -->
              <button
                type="button"
                @click="shareOnTwitter"
                class="flex flex-col items-center justify-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              >
                <svg class="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                <span class="text-sm font-medium text-gray-700">Twitter</span>
              </button>

              <!-- Facebook -->
              <button
                type="button"
                @click="shareOnFacebook"
                class="flex flex-col items-center justify-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              >
                <svg class="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span class="text-sm font-medium text-gray-700">Facebook</span>
              </button>

              <!-- Telegram -->
              <button
                type="button"
                @click="shareOnTelegram"
                class="flex flex-col items-center justify-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              >
                <svg class="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
                <span class="text-sm font-medium text-gray-700">Telegram</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, onBeforeUnmount, onMounted, computed } from "vue";
import { useToast } from "primevue/usetoast";

const { t, locale } = useI18n();
const route = useRoute();
const toast = useToast();
const isRTL = computed(() => locale.value === 'ar');

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  productId: {
    type: [String, Number],
    default: null,
  },
  productName: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(["close"]);

const isCopied = ref(false);
const shareUrl = computed(() => {
  if (process.client) {
    const baseUrl = window.location.origin;
    const path = route.path;
    
    // Include query parameters if present (e.g., from=courses for course details)
    const queryParams = route.query;
    let queryString = '';
    
    if (Object.keys(queryParams).length > 0) {
      const params = new URLSearchParams();
      for (const key in queryParams) {
        if (queryParams[key]) {
          params.append(key, String(queryParams[key]));
        }
      }
      queryString = '?' + params.toString();
    }
    
    return `${baseUrl}${path}${queryString}`;
  }
  return '';
});

const closeModal = () => {
  isCopied.value = false;
  emit("close");
};

const copyToClipboard = async () => {
  try {
    if (process.client && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl.value);
      isCopied.value = true;
      toast.add({
        severity: "success",
        summary: t('share_modal.success'),
        detail: t('share_modal.copy_success'),
        life: 3000,
      });
      setTimeout(() => {
        isCopied.value = false;
      }, 2000);
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl.value;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      isCopied.value = true;
      toast.add({
        severity: "success",
        summary: t('share_modal.success'),
        detail: t('share_modal.copy_success'),
        life: 3000,
      });
      setTimeout(() => {
        isCopied.value = false;
      }, 2000);
    }
  } catch (err) {
    console.error('Failed to copy:', err);
    toast.add({
      severity: "error",
      summary: t('share_modal.error'),
      detail: t('share_modal.copy_failed'),
      life: 3000,
    });
  }
};

const shareOnWhatsApp = () => {
  if (process.client) {
    const text = props.productName ? `${props.productName}\n${shareUrl.value}` : shareUrl.value;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }
};

const shareOnTwitter = () => {
  if (process.client) {
    const text = props.productName ? `${props.productName}\n${shareUrl.value}` : shareUrl.value;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }
};

const shareOnFacebook = () => {
  if (process.client) {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl.value)}`;
    window.open(url, '_blank');
  }
};

const shareOnTelegram = () => {
  if (process.client) {
    const text = props.productName ? `${props.productName}\n${shareUrl.value}` : shareUrl.value;
    const url = `https://t.me/share/url?url=${encodeURIComponent(shareUrl.value)}&text=${encodeURIComponent(props.productName || '')}`;
    window.open(url, '_blank');
  }
};

// Prevent body scroll when modal is open (client-side only)
const updateBodyOverflow = (isOpen) => {
  if (process.client && typeof document !== "undefined") {
    document.body.style.overflow = isOpen ? "hidden" : "";
  }
};

watch(
  () => props.isOpen,
  (isOpen) => {
    updateBodyOverflow(isOpen);
    if (!isOpen) {
      isCopied.value = false;
    }
  },
  { immediate: true }
);

onMounted(() => {
  if (props.isOpen) {
    updateBodyOverflow(true);
  }
});

onBeforeUnmount(() => {
  updateBodyOverflow(false);
});
</script>

<style scoped></style>

