<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  DEFAULT_COUNTRY_CODE,
  cleanPhoneDigits,
  formatPhoneForSubmission,
  formatPhoneInput,
  stripLeadingZero,
  validatePhone,
} from "~/utils/phone";

type CountryOption = {
  id?: number | string | null;
  code: string;
  flag?: string;
  image?: string;
  name: string;
  iso?: string;
};

const props = withDefaults(
  defineProps<{
    modelValue: string;
    countryCode?: string;
    iso?: string;
    countryId?: number | string | null;
    label?: string;
    required?: boolean;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    /**
     * Provide countries in either API shape ({ country_code, iso, name, image, id })
     * or normalized shape ({ code, iso, name, image, id }).
     */
    countries?: Array<Partial<CountryOption> & Record<string, any>>;
    loading?: boolean;
    /**
     * auth: matches login/register look
     * contact: bordered split input
     * plain: minimal bordered input
     */
    appearance?: "auth" | "contact" | "plain";
    /**
     * Override RTL behaviour if needed. Defaults to locale === ar.
     */
    isRtl?: boolean;
    wrapperClass?: string;
    inputClass?: string;
    buttonClass?: string;
    dropdownClass?: string;
    searchable?: boolean;
  }>(),
  {
    countryCode: DEFAULT_COUNTRY_CODE,
    iso: "SA",
    countryId: null,
    required: false,
    disabled: false,
    loading: false,
    appearance: "auth",
    isRtl: false,
    searchable: false,
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "update:countryCode", value: string): void;
  (e: "update:iso", value: string | undefined): void;
  (e: "update:countryId", value: number | string | null): void;
  (e: "valid", value: boolean): void;
}>();

const { t, locale } = useI18n();

const localPhone = ref(props.modelValue);
const localCountryCode = ref(props.countryCode);
const localIso = ref(props.iso);
const localCountryId = ref<number | string | null>(props.countryId ?? null);
const countriesFromApi = ref<CountryOption[]>([]);
const isLoadingCountries = ref(false);
const showCountryDropdown = ref(false);
const dropdownButtonRef = ref<HTMLElement | null>(null);
const dropdownStyle = ref<{ top?: string; bottom?: string; left?: string; right?: string; width?: string; maxHeight?: string }>({});
const searchQuery = ref("");
const internalError = ref("");

// Fix: Only treat RTL for Arabic locales and optionally via prop.
// Supported values for `locale.value` come from vue-i18n setup, e.g. "ar", "fa", etc.
// "ar-SA" actually isn't part of locale types, so don't compare directly.
const isRTL = computed(() => {
  // Consider as RTL if prop.isRtl is true, or if the current locale is Arabic or Farsi.
  return (
    props.isRtl ||
    locale.value === "ar" ||
    locale.value === "fa"
  );
});

const appearanceClasses = computed(() => {
  const baseDirection = isRTL.value ? "flex-row" : "flex-row-reverse";
  if (props.appearance === "contact") {
    return {
      wrapper: `relative flex items-stretch ${baseDirection} rounded-lg overflow-hidden`,
      button: `flex items-center gap-2 px-3 py-3 border border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 ${isRTL.value ? "rounded-r-lg border-l-0" : "rounded-l-lg border-r-0"}`,
      input: `flex-1 py-3 border focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition ${isRTL.value ? "pr-4 rounded-l-lg border-r-0 text-right" : "pl-4 rounded-r-lg border-l-0 text-left"}`,
    };
  }

  if (props.appearance === "plain") {
    return {
      wrapper: `relative flex items-stretch ${baseDirection} rounded-lg overflow-hidden border border-gray-300 bg-white`,
      button: `flex items-center gap-2 px-3 py-3 bg-gray-50 hover:bg-gray-100 transition-colors focus:outline-none ${isRTL.value ? "border-l border-gray-200" : "border-r border-gray-200"}`,
      input: `flex-1 w-full bg-transparent py-3 focus:outline-none placeholder:text-gray-400 ${isRTL.value ? "text-right pr-4" : "text-left pl-4"}`,
    };
  }

  // auth (default)
  return {
    wrapper: `relative flex items-stretch ${baseDirection} rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:border-[#0ab07d]`,
    button: `flex items-center gap-2 px-3 py-3 bg-white hover:bg-white transition-colors focus:outline-none`,
    input: `flex-1 w-full bg-transparent py-3 focus:outline-none text-dark placeholder:text-gray-400 ${isRTL.value ? "text-right pr-4" : "text-left pl-4"}`,
  };
});

const placeholder = computed(() => {
  if (props.placeholder) return props.placeholder;
  return localCountryCode.value === DEFAULT_COUNTRY_CODE
    ? t("contact-us.phone_placeholder_saudi")
    : t("contact-us.phone_placeholder");
});

const fallbackCountries = computed<CountryOption[]>(() => [
  { code: "+966", flag: "sa", name: t("contact-us.countries.sa"), iso: "SA" },
  { code: "+971", flag: "ae", name: t("contact-us.countries.ae"), iso: "AE" },
  { code: "+965", flag: "kw", name: t("contact-us.countries.kw"), iso: "KW" },
  { code: "+974", flag: "qa", name: t("contact-us.countries.qa"), iso: "QA" },
  { code: "+973", flag: "bh", name: t("contact-us.countries.bh"), iso: "BH" },
  { code: "+968", flag: "om", name: t("contact-us.countries.om"), iso: "OM" },
  { code: "+961", flag: "lb", name: t("contact-us.countries.lb"), iso: "LB" },
  { code: "+962", flag: "jo", name: t("contact-us.countries.jo"), iso: "JO" },
  { code: "+20", flag: "eg", name: t("contact-us.countries.eg"), iso: "EG" },
  { code: "+212", flag: "ma", name: t("contact-us.countries.ma"), iso: "MA" },
  { code: "+213", flag: "dz", name: t("contact-us.countries.dz"), iso: "DZ" },
  { code: "+216", flag: "tn", name: t("contact-us.countries.tn"), iso: "TN" },
  { code: "+1", flag: "us", name: t("contact-us.countries.us"), iso: "US" },
  { code: "+44", flag: "gb", name: t("contact-us.countries.gb"), iso: "GB" },
  { code: "+33", flag: "fr", name: t("contact-us.countries.fr"), iso: "FR" },
  { code: "+49", flag: "de", name: t("contact-us.countries.de"), iso: "DE" },
  { code: "+91", flag: "in", name: t("contact-us.countries.in"), iso: "IN" },
  { code: "+86", flag: "cn", name: t("contact-us.countries.cn"), iso: "CN" },
]);

const normalizeCountries = (countries?: Array<Partial<CountryOption> & Record<string, any>>): CountryOption[] => {
  if (!countries?.length) return [];
  return countries
    .map((country) => {
      const code =
        (country.code as string | undefined) ||
        (country.country_code ? `+${country.country_code}` : undefined);
      return {
        id: country.id ?? null,
        code: code || DEFAULT_COUNTRY_CODE,
        flag: (country.flag as string | undefined) || (country.iso as string | undefined)?.toLowerCase(),
        image: country.image as string | undefined,
        name: (country.name as string | undefined) || "",
        iso: (country.iso as string | undefined) ?? undefined,
      };
    })
    .filter((c) => !!c.code && !!c.name);
};

const normalizedPropCountries = computed(() => normalizeCountries(props.countries));

const countryList = computed<CountryOption[]>(() => {
  if (normalizedPropCountries.value.length > 0) return normalizedPropCountries.value;
  if (countriesFromApi.value.length > 0) return countriesFromApi.value;
  return fallbackCountries.value;
});

const filteredCountries = computed(() => {
  if (!props.searchable) return countryList.value;
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return countryList.value;
  return countryList.value.filter(
    (country) =>
      country.name.toLowerCase().includes(query) ||
      country.code.includes(query) ||
      (country.iso ?? "").toLowerCase().includes(query)
  );
});

const selectedCountry = computed<CountryOption | undefined>(() => {
  if (localCountryId.value !== null) {
    const byId = countryList.value.find((c) => `${c.id ?? ""}` === `${localCountryId.value}`);
    if (byId) return byId;
  }
  return countryList.value.find((c) => c.code === localCountryCode.value) ?? countryList.value[0];
});

const displayError = computed(() => props.error || internalError.value);

const updateValidity = () => {
  const isValid = validatePhone(localPhone.value, localCountryCode.value);
  emit("valid", isValid);

  if (!localPhone.value) {
    internalError.value = "";
    return;
  }

  if (isValid) {
    internalError.value = "";
  } else {
    
        t("contact-us.errors.phone_invalid");
  }
};

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  // Strip all non-digits to force numeric-only input
  let digitsOnly = target.value.replace(/\D+/g, "");
  
  // For Saudi Arabia (+966), limit to exactly 9 digits
  if (localCountryCode.value === DEFAULT_COUNTRY_CODE) {
    // Remove leading zero if present
    if (digitsOnly.startsWith("0")) {
      digitsOnly = digitsOnly.slice(1);
    }
    // Limit to 9 digits maximum
    digitsOnly = digitsOnly.slice(0, 9);
  }
  
  const formatted = formatPhoneInput(digitsOnly, localCountryCode.value);
  localPhone.value = formatted;
  emit("update:modelValue", formatted);
  updateValidity();
};

const handleKeydown = (event: KeyboardEvent) => {
  const allowedControlKeys = [
    "Backspace",
    "Delete",
    "Tab",
    "ArrowLeft",
    "ArrowRight",
    "Home",
    "End",
  ];

  // Allow control keys and shortcuts (copy/paste/select all)
  if (
    allowedControlKeys.includes(event.key) ||
    (event.ctrlKey || event.metaKey)
  ) {
    return;
  }

  // Block any non-digit key
  if (!/^[0-9]$/.test(event.key)) {
    event.preventDefault();
  }
};

const toggleCountryDropdown = () => {
  showCountryDropdown.value = !showCountryDropdown.value;
  if (showCountryDropdown.value) {
    nextTick(() => updateDropdownPosition());
  }
};

const selectCountry = (country: CountryOption) => {
  localCountryCode.value = country.code;
  localIso.value = country.iso || localIso.value;
  localCountryId.value = country.id ?? null;
  showCountryDropdown.value = false;

  emit("update:countryCode", localCountryCode.value);
  emit("update:iso", localIso.value);
  emit("update:countryId", localCountryId.value);

  updateValidity();
};

const updateDropdownPosition = () => {
  if (!dropdownButtonRef.value || !showCountryDropdown.value) return;

  const buttonRect = dropdownButtonRef.value.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const viewportWidth = window.innerWidth;
  const dropdownHeight = 320;
  const dropdownWidth = 256;
  const spaceBelow = viewportHeight - buttonRect.bottom;
  const spaceAbove = buttonRect.top;

  let top: string | undefined;
  let bottom: string | undefined;

  if (spaceBelow >= dropdownHeight || spaceBelow > spaceAbove) {
    top = `${buttonRect.bottom + 4}px`;
    bottom = undefined;
  } else {
    bottom = `${viewportHeight - buttonRect.top + 4}px`;
    top = undefined;
  }

  let left: string | undefined;
  let right: string | undefined;

  if (isRTL.value) {
    // For RTL, position from right edge
    const rightPosition = viewportWidth - buttonRect.right;
    // Ensure dropdown doesn't go off-screen to the left
    if (rightPosition + dropdownWidth > viewportWidth) {
      right = `${Math.max(8, viewportWidth - buttonRect.right - dropdownWidth)}px`;
    } else {
      right = `${rightPosition}px`;
    }
  } else {
    // For LTR, position from left edge
    const leftPosition = buttonRect.left;
    // Ensure dropdown doesn't go off-screen to the right
    if (leftPosition + dropdownWidth > viewportWidth) {
      left = `${Math.max(8, viewportWidth - dropdownWidth - 8)}px`;
    } else {
      left = `${leftPosition}px`;
    }
  }

  dropdownStyle.value = {
    top,
    bottom,
    left,
    right,
    width: `${Math.min(dropdownWidth, viewportWidth - 16)}px`,
    maxHeight: `${Math.min(dropdownHeight, spaceBelow >= dropdownHeight ? spaceBelow - 8 : spaceAbove - 8)}px`,
  };
};

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (!target.closest(".phone-input-country") && !target.closest(".phone-input-dropdown")) {
    showCountryDropdown.value = false;
  }
};

const fetchCountries = async () => {
  if (props.countries?.length) return;
  isLoadingCountries.value = true;
  try {
    const response = await $fetch<{ key: string; data?: any[] }>("https://backend.wattani-sa.com/api/v1/countries", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        lang: locale.value || "ar",
        "X-API-KEY": "5f43766dcd92b8c3e7639d2a8791063c",
      },
    });

    if (response && response.key === "success" && response.data) {
      countriesFromApi.value = normalizeCountries(response.data);
    }
  } catch (error) {
    console.error("Error fetching countries:", error);
  } finally {
    isLoadingCountries.value = false;
  }
};

watch(
  () => props.modelValue,
  (val) => {
    localPhone.value = val;
    updateValidity();
  }
);

watch(
  () => props.countryCode,
  (val) => {
    if (!val) return;
    localCountryCode.value = val;
    updateValidity();
  }
);

watch(
  () => props.iso,
  (val) => {
    localIso.value = val;
  }
);

watch(
  () => props.countryId,
  (val) => {
    if (val !== undefined) {
      localCountryId.value = val as number | string | null;
    }
  }
);

watch(showCountryDropdown, (isOpen) => {
  if (isOpen) {
    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);
    document.addEventListener("click", handleClickOutside);
    nextTick(() => updateDropdownPosition());
  } else {
    window.removeEventListener("resize", updateDropdownPosition);
    window.removeEventListener("scroll", updateDropdownPosition, true);
    document.removeEventListener("click", handleClickOutside);
  }
});

onMounted(() => {
  fetchCountries();
});

onUnmounted(() => {
  window.removeEventListener("resize", updateDropdownPosition);
  window.removeEventListener("scroll", updateDropdownPosition, true);
  document.removeEventListener("click", handleClickOutside);
});

const displayCountries = computed(() => filteredCountries.value);
const displayLoading = computed(() => props.loading || isLoadingCountries.value);

// Max length for input: Saudi Arabia formatted is "5XX XXX XXX" (11 chars), others allow up to 15 digits
const maxLength = computed(() => {
  return localCountryCode.value === DEFAULT_COUNTRY_CODE ? 11 : 15;
});

const formatForApi = (options?: { includePlus?: boolean; digitsOnly?: boolean; keepLeadingZero?: boolean }) =>
  formatPhoneForSubmission(localPhone.value, localCountryCode.value, options);

const normalizedDigits = computed(() =>
  formatPhoneForSubmission(localPhone.value, localCountryCode.value, { digitsOnly: true })
);

defineExpose({
  /**
   * Return normalized phone for API submission.
   */
  formatForApi,
  /**
   * Digits only (no country code).
   */
  digits: () => normalizedDigits.value,
  /**
   * Whether the current phone is valid.
   */
  isValid: () => validatePhone(localPhone.value, localCountryCode.value),
});
</script>

<template>
  <div class="w-full space-y-2">
    <label
      v-if="label"
      class="block text-[20px] font-semibold  text-[#161616]"
      :class="isRTL ? 'text-right' : 'text-left'"
      :for="`phone-input-${localCountryCode}`"
    >
      {{ label }}
      <span v-if="required" class="text-red-600">*</span>
    </label>

    <div class="country-selector-container">
      <div
        class="phone-input-country"
        :class="[appearanceClasses.wrapper, props.wrapperClass]"
      >
        <button
          ref="dropdownButtonRef"
          type="button"
          @click="toggleCountryDropdown"
          :disabled="disabled || displayLoading"
          :class="[appearanceClasses.button, props.buttonClass, isRTL ? 'phone-input-button-rtl' : 'phone-input-button-ltr']"
          class="phone-input-button"
        >
          <img
            v-if="selectedCountry?.image"
            :src="selectedCountry.image"
            :alt="selectedCountry?.name || ''"
            class="w-5 h-4 object-cover"
          />
          <img
            v-else
            :src="`https://flagcdn.com/16x12/${selectedCountry?.flag || 'sa'}.png`"
            :alt="selectedCountry?.name || ''"
            class="w-5 h-4"
          />
          <span class="text-gray-700 text-sm font-medium">{{ selectedCountry?.code || localCountryCode }}</span>
        </button>

        <input
          :id="`phone-input-${localCountryCode}`"
          :value="localPhone"
          @input="handleInput"
          @keydown="handleKeydown"
          type="tel"
          inputmode="numeric"
          :placeholder="placeholder"
          :required="required"
          :disabled="disabled"
          :maxlength="maxLength"
          :class="[
            appearanceClasses.input,
            props.inputClass,
            displayError
              ? 'border border-red-500'
              : props.appearance === 'auth'
              ? 'border border-gray-200'
              : 'border border-transparent'
          ]"
        />
      </div>

      <p
        v-if="displayError"
        class="mt-1 text-xs text-red-500"
        :class="isRTL ? 'text-right' : 'text-left'"
      >
        {{ displayError }}
      </p>
    </div>

    <Teleport to="body">
      <div
        v-if="showCountryDropdown"
        class="fixed bg-white border border-gray-300 rounded-lg shadow-xl z-[9999] phone-input-dropdown"
        :class="props.dropdownClass"
        :style="dropdownStyle"
        @click.stop
      >
        <div class="p-3 space-y-2">
          <div v-if="props.searchable" class="relative">
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('contact-us.search_country') || 'Search country'"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <svg
              class="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <div class="overflow-y-auto max-h-72 space-y-1">
            <div
              v-if="displayLoading"
              class="text-xs text-gray-500 text-center py-4"
            >
              {{ t("contact-us.loading") || "Loading..." }}
            </div>

            <button
              v-for="country in displayCountries"
              :key="country.code + country.id"
              type="button"
              @click="selectCountry(country)"
              class="w-full flex items-center gap-3 px-3 py-2 hover:bg-teal-50 rounded-lg transition-colors"
              :class="[
                selectedCountry?.code === country.code ? 'bg-teal-100' : '',
                isRTL ? 'text-right flex-row' : 'text-left flex-row-reverse'
              ]"
            >
              <img
                v-if="country.image"
                :src="country.image"
                :alt="country.name"
                class="w-5 h-4 object-cover shrink-0"
              />
              <img
                v-else
                :src="`https://flagcdn.com/16x12/${country.flag || 'sa'}.png`"
                :alt="country.name"
                class="w-5 h-4 shrink-0"
              />
              <span class="flex-1 text-sm text-gray-700 truncate">{{ country.name }}</span>
              <span class="text-sm text-gray-500 font-medium shrink-0">{{ country.code }}</span>
            </button>

            <div
              v-if="!displayLoading && displayCountries.length === 0"
              class="text-xs text-gray-500 text-center py-4"
            >
              {{ t("contact-us.no_countries") || "No countries found" }}
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.phone-input-button {
  position: relative;
}
.phone-input-button-ltr::after,
.phone-input-button-rtl::after {
  content: "";
  position: absolute;
  inset-inline-end: -1px;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 20px;
  background: #e5e7eb; /* gray-200 */
}
</style>
