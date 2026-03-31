<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="commitment-modal-title"
      @click.self="closeModal"
    >
      <div
        class="w-full max-w-lg rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden"
        :dir="isRTL ? 'rtl' : 'ltr'"
      >
        <!-- Header with gradient -->
        <div class="px-6 py-4">
          <h2
            id="commitment-modal-title"
            class="text-xl font-bold text-[#15c472] text-center "
          >
            {{ t("modals.commitment.title") }}
          </h2>
        </div>

        <!-- Content -->
        <div class="p-6">
          <p
            class="text-gray-900 leading-relaxed"
            :class="isRTL ? 'text-right' : 'text-left'"
          >
            {{ t("modals.commitment.description") }}
          </p>
        </div>

        <!-- Footer with button -->
        <div class="px-6 pb-6">
          <button
            type="button"
            class="w-full bg-gradient-to-r from-[#0A717E] to-[#15C472] text-white font-semibold py-3 rounded-lg shadow-sm hover:opacity-90 transition-all duration-200"
            @click="handleAgree"
          >
            {{ t("modals.commitment.confirm") }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, watch, onBeforeUnmount, onMounted } from "vue";
import { useI18n } from "vue-i18n";

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close", "agree"]);

const closeModal = () => {
  emit("close");
};

const handleAgree = () => {
  emit("agree");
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

<style scoped>

</style>
