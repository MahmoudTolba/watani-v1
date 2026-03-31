<template>
  <div
    :class="[
      'w-full lg:w-80 shrink-0 order-1 lg:order-2',
      isMobileMenuOpen ? 'block' : 'hidden lg:block',
    ]"
  >
    <div class="p-3 sm:p-4">
      <nav
        class="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar"
      >
        <!-- 1. Profile -->
        <button
          @click="$emit('tab-change', 'profile')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-md sm:rounded-md text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'profile'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/profile-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('profile')"
          />
          <span :class="tabLabelClass('profile')">{{ translate('profile.tabs.profile') }}</span>
        </button>

        <!-- 2. Settings -->
        <button
          @click="$emit('tab-change', 'settings')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'settings'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/settings-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('settings', 'w-7 h-7', 'bg-transparent')"
          />
          <span :class="tabLabelClass('settings')">{{ translate('profile.tabs.settings') }}</span>
        </button>

        <!-- 3. Wallet -->
        <button
          @click="$emit('tab-change', 'wallet')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'wallet'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/wallet-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('wallet')"
          />
          <span :class="tabLabelClass('wallet')">{{ translate('profile.tabs.wallet') }}</span>
        </button>

        <!-- 4. My Ads -->
        <button
          @click="$emit('tab-change', 'my-ads')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'my-ads'
              ? 'bg-[#15c472] text-white'
              : 'text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/ads-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('my-ads')"
          />
          <span :class="tabLabelClass('my-ads')">{{ translate('profile.tabs.my_ads') }}</span>
        </button>

        <!-- 5. My Ratings -->
        <button
          @click="$emit('tab-change', 'ratings')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'ratings'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/rating-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('ratings')"
          />
          <span :class="tabLabelClass('ratings')">{{ translate('profile.tabs.ratings') }}</span>
        </button>

        <!-- 6. Following -->
        <button
          @click="$emit('tab-change', 'following')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'following'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/follow-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('following')"
          />
          <span :class="tabLabelClass('following')">{{ translate('profile.tabs.following') }}</span>
        </button>

        <!-- 7. App Commission Account -->
        <button
          @click="$emit('tab-change', 'commission')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'commission'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/cost-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('commission')"
          />
          <span :class="tabLabelClass('commission')">{{ translate('profile.tabs.commission') }}</span>
        </button>

        <!-- 8. My Packages -->
        <button
          @click="$emit('tab-change', 'packages')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'packages'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/Packages-tabs.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('packages')"
          />
          <span :class="tabLabelClass('packages')">{{ translate('profile.tabs.packages') }}</span>
        </button>

        <!-- 9. My Subscription -->
        <button
          @click="$emit('tab-change', 'subscription')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'subscription'
              ? 'bg-[#15c472] text-white'
              : 'text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/subscription-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('subscription')"
          />
          <span :class="tabLabelClass('subscription')">{{ translate('profile.tabs.subscription') }}</span>
        </button>

        <!-- 10. Contact Us -->
        <button
          @click="$emit('tab-change', 'contact-us')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'contact-us'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/contactus-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('contact-us')"
          />
          <span :class="tabLabelClass('contact-us')">{{ translate('profile.tabs.contact_us') }}</span>
        </button>

        <!-- 11. About Us -->
        <button
          @click="$emit('tab-change', 'about-us')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'about-us'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/aboutus-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('about-us')"
          />
          <span :class="tabLabelClass('about-us')">{{ translate('profile.tabs.about_us') }}</span>
        </button>

        <!-- 12. FAQ -->
        <button
          @click="$emit('tab-change', 'faq')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'faq'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/faq-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('faq')"
          />
          <span :class="tabLabelClass('faq')">{{ translate('profile.tabs.faq') }}</span>
        </button>

        <!-- 13. Privacy Policy -->
        <button
          @click="$emit('tab-change', 'privacy')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'privacy'
              ? 'bg-[#15c472] text-white'
              : 'text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/privacy-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('privacy')"
          />
          <span :class="tabLabelClass('privacy')">{{ translate('profile.tabs.privacy') }}</span>
        </button>

        <!-- 14. Terms and Conditions -->
        <button
          @click="$emit('tab-change', 'terms')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'terms'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/terms-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('terms')"
          />
          <span :class="tabLabelClass('terms')">{{ translate('profile.tabs.terms') }}</span>
        </button>

        <!-- 15. Complaints -->
        <button
          @click="$emit('tab-change', 'complaints')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'complaints'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/reports-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('complaints')"
          />
          <span :class="tabLabelClass('complaints')">{{ translate('profile.tabs.complaints') }}</span>
        </button>

        <!-- 16. Join as Consultant -->
        <button
          @click="$emit('tab-change', 'join-consultant')"
          :class="[
            'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors w-full cursor-pointer',
            isRTL ? 'text-right' : 'text-left',
            activeTab === 'join-consultant'
              ? 'bg-[#15c472] text-white'
              : 'bg-[#FCFCFC] text-gray-700 hover:bg-gray-50 hover:text-[#15c472]',
          ]"
        >
          <img
            src="/icons/join-tab.svg"
            alt=""
            aria-hidden="true"
            :class="tabIconClass('join-consultant')"
          />
          <span :class="tabLabelClass('join-consultant')">{{ translate('profile.tabs.join_consultant') }}</span>
        </button>

        <!-- 17. Logout -->
        <div class="pt-2 mt-2 border-t border-gray-200">
          <button
            @click="$emit('logout')"
            :class="[
              'flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm text-red-500 hover:bg-red-50 font-medium transition-colors w-full cursor-pointer',
              isRTL ? 'text-right' : 'text-left',
            ]"
          >
          <img
            src="/icons/logout-icons.svg"
            alt=""
            aria-hidden="true"
            class="w-5 h-5 sm:w-6 sm:h-6"
          />
            <span class="tab-label text-red-500">{{ translate('profile.tabs.logout') }}</span>
          </button>
        </div>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === 'ar');

// Helper function to normalize Arabic text for consistent rendering
const normalizeText = (text: string, key?: string): string => {
  if (!text) return text;
  // Normalize to NFC form to ensure consistent Unicode representation
  let normalized = text.normalize('NFC');
  
  // Fix specific known hydration mismatches for Arabic text
  // These mappings ensure server and client render the same Unicode characters
  const fixes: Record<string, string> = {
    'اعلاناتي': 'إعلاناتي', // Fix my_ads: alef without hamza -> alef with hamza below
    'الاسئلة المتكررة': 'الأسئلة المتكررة', // Fix faq: alef without hamza -> alef with hamza above
  };
  
  // Apply fixes if text matches known problematic patterns
  for (const [wrong, correct] of Object.entries(fixes)) {
    if (normalized === wrong) {
      normalized = correct;
      break;
    }
  }
  
  return normalized;
};

// Wrapper for translation function that normalizes text
const translate = (key: string): string => {
  return normalizeText(t(key), key);
};

// Provide consistent sizing plus active white background for tab icons
const tabIconClass = (
  tab: string,
  sizeClass = 'w-7 h-7',
  inactiveBg = 'bg-green-200'
) => [
  sizeClass,
  'rounded-full p-1 transition-colors',
  activeTab === tab ? 'bg-white shadow-sm' : inactiveBg,
];

const tabLabelClass = (tab: string) => [
  'tab-label',
  activeTab === tab ? 'tab-label--active' : '',
];

const { activeTab, isMobileMenuOpen } = defineProps<{
  activeTab: string;
  isMobileMenuOpen: boolean;
}>();

defineEmits<{
  'tab-change': [tab: string];
  logout: [];
}>();
</script>

<style scoped>
.custom-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.custom-scrollbar::-webkit-scrollbar {
  display: none;
}

.tab-label {
  font-size: 20px;
  font-style: normal;
  font-weight: 500;
  color: #000000;
}

.tab-label--active {
  color: #ffffff;
}
</style>


