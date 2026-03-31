<template>
  <div>
    <div
      class="min-h-screen bg-white-50 py-4 px-3 sm:py-6 sm:px-4 md:py-8 md:px-8 lg:px-12"
    >
      <div class="mx-auto">
        <!-- Mobile Menu Toggle Button -->
        <button
          @click="isMobileMenuOpen = !isMobileMenuOpen"
          class="lg:hidden mb-4 w-full flex items-center justify-between bg-white rounded-xl shadow-sm p-4 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <span class="font-medium">{{ getTabTitle() }}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              :d="
                isMobileMenuOpen
                  ? 'M6 18L18 6M6 6l12 12'
                  : 'M4 6h16M4 12h16M4 18h16'
              "
            />
          </svg>
        </button>

        <div class="flex flex-col lg:flex-row-reverse gap-4 lg:gap-6">
          <!-- Main Content Area (Left) -->
          <div
            class="flex-1 bg-white p-4 sm:p-6 md:p-8 order-2 lg:order-1 m-6 sm:m-6"
          >
            <!-- <h1
              class="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 hidden lg:block"
            >
              {{ getTabTitle() }}
            </h1> -->

            <!-- Profile Tab Content -->
            <ProfileTabContent
              v-if="activeTab === 'profile'"
              :form="form"
              :is-loading="isLoadingProfile"
              @avatar-change="handleProfileAvatarChange"
              @submit="handleSubmit"
              @delete-account="handleDeleteAccount"
            >
              <!-- City -->
              <div class="space-y-2">
                <label
                  for="settingsCity"
                  class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                >
                  {{ t("profile.settings.city") }}
                </label>
                <div class="relative">
                  <select
                    id="settingsCity"
                    v-model="settingsForm.city"
                    disabled
                    class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 sm:px-4 sm:py-3 pr-8 sm:pr-10 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 appearance-none text-right cursor-not-allowed opacity-75"
                  >
                    <option value="">
                      {{ t("profile.settings.select_city") }}
                    </option>
                    <option
                      v-for="cityOption in cities"
                      :key="cityOption.value"
                      :value="cityOption.value"
                    >
                      {{ cityOption.label }}
                    </option>
                  </select>
                  <div
                    class="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </ProfileTabContent>

            <!-- Settings Tab Content -->
            <div v-if="activeTab === 'settings'" class="space-y-6">
              <!-- Settings Sub-tabs Navigation -->
              <div
                class="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-6"
              >
                <button
                  @click="settingsSubTab = 'personal-info'"
                  :class="[
                    'px-6 py-3 sm:px-8 sm:py-4 rounded-lg sm:rounded-xl text-base sm:text-lg font-medium transition-all',
                    settingsSubTab === 'personal-info'
                      ? 'bg-[linear-gradient(270deg,#15C472_0.05%,#0A717E_99.95%)] text-white shadow-md'
                      : 'bg-[#FCFCFC] border-2 border-[#15c472] text-[#15c472] hover:bg-gray-50',
                  ]"
                >
                  {{ t("profile.settings.personal_info") }}
                </button>
                <button
                  @click="settingsSubTab = 'change-mobile'"
                  :class="[
                    'px-6 py-3 sm:px-8 sm:py-4 rounded-lg sm:rounded-xl text-base sm:text-lg font-medium transition-all',
                    settingsSubTab === 'change-mobile'
                      ? 'bg-[linear-gradient(270deg,#15C472_0.05%,#0A717E_99.95%)] text-white shadow-md'
                      : 'bg-[#FCFCFC] border-2 border-[#15c472] text-[#15c472] hover:bg-gray-50',
                  ]"
                >
                  {{ t("profile.settings.change_mobile") }}
                </button>
                <button
                  @click="settingsSubTab = 'change-password'"
                  :class="[
                    'px-6 py-3 sm:px-8 sm:py-4 rounded-lg sm:rounded-xl text-base sm:text-lg font-medium transition-all',
                    settingsSubTab === 'change-password'
                      ? 'bg-[linear-gradient(270deg,#15C472_0.05%,#0A717E_99.95%)] text-white shadow-md'
                      : 'bg-[#FCFCFC] border-2 border-[#15c472] text-[#15c472] hover:bg-gray-50',
                  ]"
                >
                  {{ t("profile.settings.change_password") }}
                </button>
              </div>

              <!-- Personal Information Sub-tab -->
              <div v-if="settingsSubTab === 'personal-info'" class="space-y-6">
                <!-- Profile Picture Section -->
                <div class="flex flex-col items-center mb-6 sm:mb-8">
                  <div class="relative">
                    <img
                      :src="
                        settingsAvatarPreview ||
                        settingsForm.avatar ||
                        '/images/profile-avatar.png'
                      "
                      alt="Profile Picture"
                      class="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full object-cover border-2 sm:border-4 border-gray-100"
                    />
                    <button
                      type="button"
                      @click="(settingsAvatarInput as any)?.click()"
                      class="absolute bottom-0 right-0 w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-[#15c472] rounded-full flex items-center justify-center shadow-lg hover:bg-[#12a866] transition-colors"
                      aria-label="Edit Profile Picture"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="w-4 h-4 sm:w-5 sm:h-5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                        />
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </button>
                    <input
                      ref="settingsAvatarInput"
                      type="file"
                      accept="image/*"
                      class="hidden"
                      @change="handleSettingsAvatarChange"
                    />
                  </div>
                </div>

                <!-- Form Fields -->
                <form
                  class="space-y-4 sm:space-y-6"
                  @submit.prevent="handleSettingsSubmit"
                >
                  <!-- Client Name -->
                  <div class="space-y-2">
                    <label
                      for="settingsClientName"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.settings.client_name") }}
                    </label>
                    <input
                      id="settingsClientName"
                      v-model="settingsForm.clientName"
                      type="text"
                      :placeholder="
                        t('profile.settings.client_name_placeholder')
                      "
                      class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 text-right"
                    />
                  </div>

                  <!-- Mobile Number 
                  <div class="space-y-3">
                    <label for="settingsMobileNumber" class="block text-[20px] font-semibold text-[#161616] text-right">
                      {{ t('profile.settings.mobile_number') }}
                    </label>
                    <div
                      class="flex flex-col sm:flex-row items-stretch sm:items-center rounded-2xl border border-gray-200 bg-transparent focus-within:border-[#0ab07d] overflow-hidden sm:flex-row-reverse">
                      <div class="relative z-50" data-country-selector>
                        <button type="button" @click="
                          isCountryDropdownOpen = !isCountryDropdownOpen;
                        if (isCountryDropdownOpen) countrySearchQuery = '';
                        " :class="[
                          'flex items-center gap-2 px-3 py-3 bg-transparent transition-colors focus:outline-none border-l border-gray-200 w-full sm:w-auto justify-center',
                          isCountryDropdownOpen ? 'bg-gray-50' : ''
                        ]">
                          <span class="text-dark text-base">{{ settingsForm.countryCode || '+966' }}</span>
                          <img v-if="selectedCountry" :src="selectedCountry.image" :alt="selectedCountry.name"
                            class="w-6 h-6 object-cover rounded"
                            @error="(e) => { const img = e.target as HTMLImageElement; if (img) img.src = '/images/Country Flags.png'; }" />
                          <img v-else src="/images/Country Flags.png" alt="Country Flag" class="w-6 h-6" />
                          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-gray-400 transition-transform"
                            :class="{ 'rotate-180': isCountryDropdownOpen }" fill="none" viewBox="0 0 24 24"
                            stroke="currentColor" stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        <!-- Country Dropdown 
                        <Transition enter-active-class="transition ease-out duration-100"
                          enter-from-class="transform opacity-0 scale-95"
                          enter-to-class="transform opacity-100 scale-100"
                          leave-active-class="transition ease-in duration-75"
                          leave-from-class="transform opacity-100 scale-100"
                          leave-to-class="transform opacity-0 scale-95">
                          <div v-if="isCountryDropdownOpen"
                            class="absolute bottom-full mb-2 sm:bottom-auto sm:top-full left-0 right-0 sm:right-auto sm:left-0 z-[100] sm:mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-80 w-full sm:w-80 overflow-hidden flex flex-col"
                            @click.stop>
                             Search Input 
                            <div class="p-2 border-b border-gray-200 sticky top-0 bg-white z-10">
                              <div class="relative">
                                <input v-model="countrySearchQuery" type="text"
                                  :placeholder="t('profile.settings.search_country')"
                                  class="w-full px-3 py-2 pr-8 text-sm text-right border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 focus:border-[#15c472]"
                                  @click.stop />
                                <svg xmlns="http://www.w3.org/2000/svg"
                                  class="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                                  fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                  <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                              </div>
                            </div>
                            Countries Lis
                            <div class="overflow-y-auto max-h-64">
                              <div v-for="country in filteredCountries" :key="country.id" @click="
                                settingsForm.countryId = country.id;
                              settingsForm.countryCode = '+' + country.country_code;
                              isCountryDropdownOpen = false;
                              countrySearchQuery = '';
                              " :class="[
                                'flex items-center gap-2 px-3 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors',
                                settingsForm.countryId === country.id ? 'bg-[#15c472]/10 hover:bg-[#15c472]/15' : ''
                              ]">
                                <img :src="country.image" :alt="country.name"
                                  class="w-6 h-6 object-cover rounded flex-shrink-0"
                                  @error="(e) => { const img = e.target as HTMLImageElement; if (img) img.src = '/images/Country Flags.png'; }" />
                                <span class="text-xs sm:text-sm text-gray-700 flex-1 text-right">{{ country.name
                                }}</span>
                                <span class="text-xs text-gray-500 flex-shrink-0">+{{ country.country_code }}</span>
                                <svg v-if="settingsForm.countryId === country.id" xmlns="http://www.w3.org/2000/svg"
                                  class="w-4 h-4 text-[#15c472] flex-shrink-0" fill="none" viewBox="0 0 24 24"
                                  stroke="currentColor" stroke-width="2">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <div v-if="isLoadingCountries" class="px-3 py-4 text-xs text-gray-500 text-center">
                                {{ t('profile.settings.loading') }}
                              </div>
                              <div v-if="!isLoadingCountries && countries.length === 0"
                                class="px-3 py-4 text-xs text-gray-500 text-center">
                                {{ t('profile.settings.no_countries') }}
                              </div>
                              <div v-if="!isLoadingCountries && countries.length > 0 && filteredCountries.length === 0"
                                class="px-3 py-4 text-xs text-gray-500 text-center">
                                {{ t('profile.settings.no_results') }}
                              </div>
                            </div>
                          </div>
                        </Transition>
                      </div>
                      <input id="settingsMobileNumber" v-model="settingsForm.phone" type="tel" placeholder="رقم الجوال"
                        class="flex-1 w-full bg-transparent pr-4 py-3 focus:outline-none text-dark placeholder:text-gray-400 text-right" />
                    </div>
                  </div>

                  <!-- Email -->
                  <div class="space-y-2">
                    <label
                      for="settingsEmail"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.settings.email") }}
                    </label>
                    <input
                      id="settingsEmail"
                      v-model="settingsForm.email"
                      type="email"
                      :placeholder="t('profile.settings.email_placeholder')"
                      class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 text-right"
                    />
                  </div>

                  <!-- City -->
                  <div class="space-y-2">
                    <label
                      for="settingsCity"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.settings.city") }}
                    </label>
                    <div class="relative">
                      <select
                        id="settingsCity"
                        v-model="settingsForm.city"
                        class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 pr-8 sm:pr-10 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 appearance-none text-right"
                      >
                        <option value="">
                          {{ t("profile.settings.select_city") }}
                        </option>
                        <option
                          v-for="cityOption in cities"
                          :key="cityOption.value"
                          :value="cityOption.value"
                        >
                          {{ cityOption.label }}
                        </option>
                      </select>
                      <div
                        class="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <!-- Location -->
                  <div class="space-y-2">
                    <label
                      for="settingsLocation"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.settings.location") }}
                    </label>
                    <div class="relative">
                      <input
                        id="settingsLocation"
                        v-model="settingsForm.location"
                        type="text"
                        :placeholder="
                          t('profile.settings.location_placeholder')
                        "
                        class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 pr-10 sm:pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 text-right cursor-pointer"
                        readonly
                        @click="openLocationModal('settings')"
                        @keydown.enter.prevent="openLocationModal('settings')"
                        role="button"
                        :aria-expanded="isLocationModalOpen"
                        aria-haspopup="dialog"
                      />
                      <div
                        class="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-4 h-4 sm:w-5 sm:h-5 text-[#15c472]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <!-- Save Button -->
                  <div class="pt-4 sm:pt-6">
                    <button
                      type="submit"
                      :disabled="isUpdatingProfile"
                      class="w-full bg-gradient-to-r from-[#15c472] to-[#12a866] text-white text-sm sm:text-base font-semibold py-3 sm:py-4 rounded-lg sm:rounded-xl shadow-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span v-if="isUpdatingProfile">{{
                        t("profile.settings.updating")
                      }}</span>
                      <span v-else>{{ t("profile.settings.save") }}</span>
                    </button>
                  </div>
                </form>
              </div>

              <!-- Change Mobile Number Sub-tab -->
              <div v-if="settingsSubTab === 'change-mobile'" class="space-y-6">
                <!-- Verification Code Section (First - Initial Verification) -->
                <div
                  v-if="!isCodeVerified && !hasEnteredNewMobile"
                  class="space-y-4"
                >
                  <div class="text-center space-y-2">
                    <h2 class="text-2xl sm:text-3xl font-bold text-[#15c472]">
                      {{ t("profile.change_mobile.verification_code") }}
                    </h2>
                    <p class="text-gray-600 text-sm sm:text-base">
                      {{ t("profile.change_mobile.change_mobile_title") }}
                    </p>
                  </div>

                  <!-- Loading State -->
                  <div v-if="isSendingOldPhoneCode" class="text-center py-4">
                    <div
                      class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#15c472] mb-2"
                    ></div>
                    <p class="text-gray-600 text-sm">
                      {{ t("profile.change_mobile.sending_code") }}
                    </p>
                  </div>

                  <!-- 4-Digit OTP Input -->
                  <div
                    v-else
                    class="flex justify-center gap-2 sm:gap-3 flex-row-reverse"
                  >
                    <input
                      v-for="(digit, index) in otpDigits"
                      :key="index"
                      :ref="(el) => { if (el) otpInputs[index] = el as HTMLElement; }"
                      v-model="otpDigits[index]"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                      :disabled="isVerifyingOldPhoneCode"
                      class="w-12 h-12 sm:w-14 sm:h-14 text-center text-xl sm:text-2xl font-bold border-2 rounded-lg focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      :class="
                        otpDigits[index]
                          ? 'border-[#15c472] text-[#15c472]'
                          : 'border-gray-300 text-gray-700'
                      "
                      @input="handleOtpInput(index, $event)"
                      @keydown="handleOtpKeydown(index, $event)"
                      @paste="handleOtpPaste($event)"
                    />
                  </div>

                  <!-- Verify Button -->
                  <div v-if="!isSendingOldPhoneCode" class="pt-4">
                    <button
                      type="button"
                      @click="handleVerifyCode"
                      :disabled="isVerifyingOldPhoneCode"
                      class="w-full bg-gradient-to-r from-[#15c472] to-[#12a866] text-white text-sm sm:text-base font-semibold py-3 sm:py-4 rounded-lg sm:rounded-xl shadow-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span
                        v-if="isVerifyingOldPhoneCode"
                        class="flex items-center justify-center"
                      >
                        <svg
                          class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                          ></circle>
                          <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        جاري التحقق...
                      </span>
                      <span v-else>تحقق</span>
                    </button>
                  </div>
                </div>

                <!-- Mobile Number Input (After Initial Verification) -->
                <div
                  v-if="isCodeVerified && !hasEnteredNewMobile"
                  class="space-y-6"
                >
                  <!-- Mobile Number Field -->
                  <div class="space-y-2">
                    <label
                      for="newMobile"
                      class="block text-sm sm:text-base font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.change_mobile.mobile_number_required") }}
                    </label>
                    <div
                      class="flex flex-col sm:flex-row rounded-lg sm:rounded-xl border border-gray-200 bg-transparent shadow-sm focus-within:border-[#15c472] focus-within:ring-2 focus-within:ring-[#15c472]/20 overflow-hidden"
                    >
                      <div
                        class="flex items-center justify-center gap-2 border-b border-gray-100 sm:border-b-0 sm:border-l px-3 py-2.5 sm:px-4 sm:py-3 bg-gray-50 text-xs sm:text-sm text-gray-700 min-w-[90px] sm:min-w-[100px]"
                      >
                        <select
                          v-model="changeMobileForm.countryCode"
                          class="bg-transparent outline-none text-right appearance-none cursor-pointer focus:outline-none"
                          style="background-image: none"
                        >
                          <option value="+966">+966</option>
                          <option value="+971">+971</option>
                          <option value="+965">+965</option>
                          <option value="+974">+974</option>
                          <option value="+973">+973</option>
                          <option value="+968">+968</option>
                          <option value="+961">+961</option>
                          <option value="+962">+962</option>
                          <option value="+20">+20</option>
                          <option value="+212">+212</option>
                          <option value="+213">+213</option>
                          <option value="+216">+216</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                          <option value="+33">+33</option>
                          <option value="+49">+49</option>
                        </select>
                        <img
                          src="/images/Country Flags.png"
                          alt="Country Flag"
                          class="w-7 h-7 sm:w-6 sm:h-6"
                        />
                      </div>
                      <input
                        id="newMobile"
                        v-model="changeMobileForm.newMobile"
                        type="tel"
                        :placeholder="
                          t('profile.change_mobile.mobile_number_placeholder')
                        "
                        @input="handleNewMobileInput"
                        :disabled="isSendingNewPhoneCode"
                        class="flex-1 w-full bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none text-sm text-gray-700 placeholder:text-gray-400 text-right disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <!-- Next Button -->
                  <div class="pt-4">
                    <button
                      type="button"
                      @click="handleNextStep"
                      :disabled="isSendingNewPhoneCode"
                      class="w-full bg-gradient-to-r from-[#15c472] to-[#12a866] text-white text-sm sm:text-base font-semibold py-3 sm:py-4 rounded-lg sm:rounded-xl shadow-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span
                        v-if="isSendingNewPhoneCode"
                        class="flex items-center justify-center"
                      >
                        <svg
                          class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                          ></circle>
                          <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        {{ t("profile.change_mobile.sending") }}
                      </span>
                      <span v-else>{{ t("profile.change_mobile.next") }}</span>
                    </button>
                  </div>
                </div>

                <!-- Verification Code Section (Second - For New Mobile Number) -->
                <div
                  v-if="hasEnteredNewMobile && !isNewCodeVerified"
                  class="space-y-4"
                >
                  <div class="text-center space-y-2">
                    <h2 class="text-2xl sm:text-3xl font-bold text-[#15c472]">
                      {{ t("profile.change_mobile.verification_code") }}
                    </h2>
                    <p class="text-gray-600 text-sm sm:text-base">
                      {{ t("profile.change_mobile.change_mobile_title") }}
                    </p>
                  </div>

                  <!-- 4-Digit OTP Input -->
                  <div
                    class="flex justify-center gap-2 sm:gap-3 flex-row-reverse"
                  >
                    <input
                      v-for="(digit, index) in otpDigits"
                      :key="`new-${index}`"
                      :ref="(el) => { if (el) otpInputs[index] = el as HTMLElement; }"
                      v-model="otpDigits[index]"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                      :disabled="isVerifyingNewPhoneCode"
                      class="w-12 h-12 sm:w-14 sm:h-14 text-center text-xl sm:text-2xl font-bold border-2 rounded-lg focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      :class="
                        otpDigits[index]
                          ? 'border-[#15c472] text-[#15c472]'
                          : 'border-gray-300 text-gray-700'
                      "
                      @input="handleOtpInput(index, $event)"
                      @keydown="handleOtpKeydown(index, $event)"
                      @paste="handleOtpPaste($event)"
                    />
                  </div>

                  <!-- Verify Button -->
                  <div class="pt-4">
                    <button
                      type="button"
                      @click="handleVerifyNewCode"
                      :disabled="isVerifyingNewPhoneCode"
                      class="w-full bg-gradient-to-r from-[#15c472] to-[#12a866] text-white text-sm sm:text-base font-semibold py-3 sm:py-4 rounded-lg sm:rounded-xl shadow-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span
                        v-if="isVerifyingNewPhoneCode"
                        class="flex items-center justify-center"
                      >
                        <svg
                          class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                          ></circle>
                          <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        {{ t("profile.change_mobile.verifying") }}
                      </span>
                      <span v-else>{{
                        t("profile.change_mobile.verify")
                      }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Change Password Sub-tab -->
              <div
                v-if="settingsSubTab === 'change-password'"
                class="space-y-6"
              >
                <form
                  class="space-y-4 sm:space-y-6"
                  @submit.prevent="handleChangePasswordSubmit"
                >
                  <!-- Current Password -->
                  <div class="space-y-2">
                    <label
                      for="currentPassword"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.change_password.current_password") }}
                    </label>
                    <div class="relative">
                      <input
                        id="currentPassword"
                        v-model="changePasswordForm.currentPassword"
                        :type="showCurrentPassword ? 'text' : 'password'"
                        :placeholder="
                          t(
                            'profile.change_password.current_password_placeholder'
                          )
                        "
                        class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 pr-10 sm:pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 text-right"
                      />
                      <button
                        type="button"
                        @click="showCurrentPassword = !showCurrentPassword"
                        class="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        <svg
                          v-if="showCurrentPassword"
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m0 0a10.05 10.05 0 013.755 3.755M3 3l18 18"
                          />
                        </svg>
                        <svg
                          v-else
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- New Password -->
                  <div class="space-y-2">
                    <label
                      for="newPassword"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.change_password.new_password") }}
                    </label>
                    <div class="relative">
                      <input
                        id="newPassword"
                        v-model="changePasswordForm.newPassword"
                        :type="showNewPassword ? 'text' : 'password'"
                        :placeholder="
                          t('profile.change_password.new_password_placeholder')
                        "
                        class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 pr-10 sm:pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 text-right"
                      />
                      <button
                        type="button"
                        @click="showNewPassword = !showNewPassword"
                        class="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        <svg
                          v-if="showNewPassword"
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m0 0a10.05 10.05 0 013.755 3.755M3 3l18 18"
                          />
                        </svg>
                        <svg
                          v-else
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Confirm New Password -->
                  <div class="space-y-2">
                    <label
                      for="confirmPassword"
                      class="block text-xs sm:text-sm font-medium text-gray-700 text-right"
                    >
                      {{ t("profile.change_password.confirm_password") }}
                    </label>
                    <div class="relative">
                      <input
                        id="confirmPassword"
                        v-model="changePasswordForm.confirmPassword"
                        :type="showConfirmPassword ? 'text' : 'password'"
                        :placeholder="
                          t(
                            'profile.change_password.confirm_password_placeholder'
                          )
                        "
                        class="w-full rounded-lg sm:rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 sm:px-4 sm:py-3 pr-10 sm:pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20 text-right"
                      />
                      <button
                        type="button"
                        @click="showConfirmPassword = !showConfirmPassword"
                        class="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        <svg
                          v-if="showConfirmPassword"
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m0 0A9.97 9.97 0 015.12 5.12m0 0a10.05 10.05 0 013.755 3.755M3 3l18 18"
                          />
                        </svg>
                        <svg
                          v-else
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Save Button -->
                  <div class="pt-4 sm:pt-6">
                    <button
                      type="submit"
                      :disabled="isChangingPassword"
                      class="w-full bg-gradient-to-r from-[#15c472] to-[#12a866] text-white text-sm sm:text-base font-semibold py-3 sm:py-4 rounded-lg sm:rounded-xl shadow-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <span v-if="isChangingPassword" class="animate-spin">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                      </span>
                      <span>{{
                        isChangingPassword
                          ? t("profile.change_password.updating")
                          : t("profile.change_password.save")
                      }}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <!-- Wallet Tab Content -->
            <WalletTabContent
              v-if="activeTab === 'wallet'"
              :wallet-balance="walletBalance"
              :is-loading-wallet="isLoadingWallet"
              :is-charging-wallet="isChargingWallet"
              @charge="openChargeModal"
            />

            <!-- My Ads Tab Content -->
            <div v-if="activeTab === 'my-ads'" class="space-y-6">
              <!-- Add Ad Form -->
              <div v-if="isAddAdFormOpen" class="space-y-6">
                <div class="flex items-center justify-end mb-4">
                  <button
                    type="button"
                    @click="closeAddAdForm"
                    class="text-gray-500 hover:text-gray-700 transition-colors"
                    :aria-label="t('profile.my_ads.back')"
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

                <form class="space-y-6" @submit.prevent="handleAdSubmit">
                  <!-- Department Selection -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.select_department") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <select
                      v-model="adForm.categoryId"
                      class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                      :class="
                        validationErrors.categoryId
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                          : 'border-gray-200 bg-white'
                      "
                      @blur="validateField('categoryId')"
                      @change="validateField('categoryId')"
                    >
                      <option value="" disabled>
                        {{ t("profile.my_ads.select_department_placeholder") }}
                      </option>
                      <option
                        v-for="option in departments"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </option>
                    </select>
                    <p
                      v-if="validationErrors.categoryId"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.categoryId }}
                    </p>
                  </div>

                  <!-- Sub-Category Selection -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.select_sub_department") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <select
                      v-model="adForm.subCategoryId"
                      class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                      :class="
                        validationErrors.subCategoryId
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                          : 'border-gray-200 bg-white'
                      "
                      :disabled="!adForm.categoryId || isLoadingSubCategories"
                      @blur="validateField('subCategoryId')"
                      @change="validateField('subCategoryId')"
                    >
                      <option value="" disabled>
                        {{
                          isLoadingSubCategories
                            ? t("profile.my_ads.loading_sub_categories")
                            : !adForm.categoryId
                            ? t("profile.my_ads.select_department_first")
                            : subCategories.length
                            ? t(
                                "profile.my_ads.select_sub_department_placeholder"
                              )
                            : t("profile.my_ads.no_sub_categories")
                        }}
                      </option>
                      <option
                        v-for="option in subCategories"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </option>
                    </select>
                    <p
                      v-if="
                        adForm.categoryId &&
                        !isLoadingSubCategories &&
                        !subCategories.length
                      "
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ t("profile.my_ads.no_sub_categories") }}
                    </p>
                    <p
                      v-else-if="validationErrors.subCategoryId"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.subCategoryId }}
                    </p>
                  </div>

                  <!-- Title Fields -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="space-y-2">
                      <div
                        class="flex items-center justify-start text-sm font-medium text-gray-800"
                      >
                        {{ t("profile.my_ads.ad_title_ar") }}
                        <span class="text-red-500 ms-1">*</span>
                      </div>
                      <input
                        v-model="adForm.titleAr"
                        type="text"
                        :placeholder="
                          t('profile.my_ads.ad_title_ar_placeholder')
                        "
                        class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                        :class="
                          validationErrors.titleAr
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                            : 'border-gray-200'
                        "
                        @blur="validateField('titleAr')"
                        @input="validateField('titleAr')"
                      />
                      <p
                        v-if="validationErrors.titleAr"
                        class="text-xs text-red-500 mt-1"
                      >
                        {{ validationErrors.titleAr }}
                      </p>
                    </div>

                    <div class="space-y-2">
                      <div
                        class="flex items-center justify-start text-sm font-medium text-gray-800"
                      >
                        {{ t("profile.my_ads.ad_title_en") }}
                        <span class="text-red-500 ms-1">*</span>
                      </div>
                      <input
                        v-model="adForm.titleEn"
                        type="text"
                        :placeholder="
                          t('profile.my_ads.ad_title_en_placeholder')
                        "
                        class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                        :class="
                          validationErrors.titleEn
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                            : 'border-gray-200'
                        "
                        @blur="validateField('titleEn')"
                        @input="validateField('titleEn')"
                      />
                      <p
                        v-if="validationErrors.titleEn"
                        class="text-xs text-red-500 mt-1"
                      >
                        {{ validationErrors.titleEn }}
                      </p>
                    </div>
                  </div>

                  <!-- Cost -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.ad_cost") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <input
                      v-model="adForm.price"
                      type="text"
                      :placeholder="t('profile.my_ads.cost_placeholder')"
                      class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                      :class="
                        validationErrors.price
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                          : 'border-gray-200'
                      "
                      @blur="validateField('price')"
                      @input="validateField('price')"
                    />
                    <p
                      v-if="validationErrors.price"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.price }}
                    </p>
                  </div>

                  <!-- City -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.city") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <select
                      v-model="adForm.cityId"
                      class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                      :class="
                        validationErrors.cityId
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                          : 'border-gray-200 bg-white'
                      "
                      @blur="validateField('cityId')"
                      @change="validateField('cityId')"
                    >
                      <option value="" disabled>
                        {{ t("profile.my_ads.select_city") }}
                      </option>
                      <option
                        v-for="option in cities"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </option>
                    </select>
                    <p
                      v-if="validationErrors.cityId"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.cityId }}
                    </p>
                  </div>

                  <!-- Location -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.location") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <div class="relative">
                      <span
                        class="absolute inset-y-0 end-4 flex items-center text-sm text-gray-400"
                        aria-hidden="true"
                      >
                        <img
                          src="/icons/location-icon.svg"
                          alt="location"
                          class=""
                        />
                      </span>
                      <input
                        v-model="adForm.location"
                        type="text"
                        :placeholder="t('profile.my_ads.location_placeholder')"
                        class="w-full rounded-xl border pe-10 ps-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 cursor-pointer focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                        :class="
                          validationErrors.location
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                            : 'border-gray-200'
                        "
                        readonly
                        @click="openLocationModal('ad')"
                        @keydown.enter.prevent="openLocationModal('ad')"
                        @blur="validateField('location')"
                        role="button"
                        :aria-expanded="isLocationModalOpen"
                        aria-haspopup="dialog"
                      />
                    </div>
                    <p
                      v-if="validationErrors.location"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.location }}
                    </p>
                  </div>

                  <!-- Description Arabic -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.ad_description_ar") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <textarea
                      v-model="adForm.descriptionAr"
                      rows="5"
                      :placeholder="
                        t('profile.my_ads.ad_description_ar_placeholder')
                      "
                      class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                      :class="
                        validationErrors.descriptionAr
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                          : 'border-gray-200'
                      "
                      @blur="validateField('descriptionAr')"
                      @input="validateField('descriptionAr')"
                    ></textarea>
                    <p
                      v-if="validationErrors.descriptionAr"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.descriptionAr }}
                    </p>
                  </div>

                  <!-- Description English -->
                  <div class="space-y-2">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("profile.my_ads.ad_description_en") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <textarea
                      v-model="adForm.descriptionEn"
                      rows="5"
                      :placeholder="
                        t('profile.my_ads.ad_description_en_placeholder')
                      "
                      class="w-full rounded-xl border px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#15c472] focus:outline-none focus:ring-2 focus:ring-[#15c472]/20"
                      :class="
                        validationErrors.descriptionEn
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                          : 'border-gray-200'
                      "
                      @blur="validateField('descriptionEn')"
                      @input="validateField('descriptionEn')"
                    ></textarea>
                    <p
                      v-if="validationErrors.descriptionEn"
                      class="text-xs text-red-500 mt-1"
                    >
                      {{ validationErrors.descriptionEn }}
                    </p>
                  </div>

                  <!-- Ad Image Upload -->
                  <div class="space-y-3">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("create-ads.ad_image") }}
                      <span class="text-red-500 ms-1">*</span>
                    </div>
                    <label
                      class="flex h-32 w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white px-4 text-gray-500 cursor-pointer transition hover:border-primary-200"
                    >
                      <input
                        type="file"
                        accept="image/*"
                        class="sr-only"
                        @change="handleAdImageChange"
                      />
                      <template v-if="adImagePreview">
                        <img
                          :src="adImagePreview"
                          alt="ad preview"
                          class="h-24 w-24 rounded-xl object-cover"
                        />
                      </template>
                      <template v-else>
                        <span class="flex items-center justify-center text-5xl">
                          <img
                            src="/icons/upload-icon.svg"
                            alt="upload"
                            class="w-6 h-6"
                          />
                        </span>
                        <span class="mt-3 text-sm font-medium text-gray-600">
                          {{ adImageLabel }}
                        </span>
                      </template>
                    </label>
                  </div>

                  <!-- Gallery Images Upload -->
                  <div class="space-y-3">
                    <div
                      class="flex items-center justify-start text-sm font-medium text-gray-800"
                    >
                      {{ t("create-ads.gallery_images") }}
                      <span class="text-xs text-gray-500 ms-2"
                        >({{ t("create-ads.gallery_images_max") }})</span
                      >
                    </div>
                    <div class="flex flex-col gap-3">
                      <label
                        :class="[
                          'flex h-32 w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white px-4 text-gray-500 transition',
                          galleryPreviews.length >= 5
                            ? 'border-gray-300 cursor-not-allowed opacity-50'
                            : 'border-gray-200 cursor-pointer hover:border-primary-200',
                        ]"
                      >
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          class="sr-only"
                          :disabled="galleryPreviews.length >= 5"
                          @change="handleGalleryImagesChange"
                        />
                        <template v-if="galleryPreviews.length">
                          <div class="flex gap-2 flex-wrap max-w-[200px]">
                            <div
                              v-for="(preview, index) in galleryPreviews"
                              :key="`preview-${index}`"
                              class="relative"
                            >
                              <img
                                :src="preview"
                                alt="gallery preview"
                                class="h-16 w-16 rounded-lg object-cover"
                              />
                              <button
                                type="button"
                                @click.stop="removeGalleryImage(index)"
                                class="absolute -top-1 -end-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                          <span class="mt-2 text-xs text-gray-600">
                            {{
                              t("create-ads.images_count", {
                                count: galleryPreviews.length,
                              })
                            }}
                          </span>
                        </template>
                        <template v-else>
                          <span
                            class="flex items-center justify-center text-2xl"
                          >
                            <img
                              src="/icons/upload-icon.svg"
                              alt="upload"
                              class="h-6 w-6"
                            />
                          </span>
                          <span class="mt-3 text-sm font-medium text-gray-600">
                            {{ galleryImagesLabel }}
                          </span>
                        </template>
                      </label>
                    </div>
                  </div>

                  <!-- Submit Button -->
                  <div class="w-full">
                    <button
                      type="submit"
                      :disabled="isLoadingAd"
                      class="w-full bg-linear-to-l from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-102 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {{
                        isLoadingAd
                          ? t("profile.my_ads.sending")
                          : selectedAdToEdit
                          ? t("profile.my_ads.edit")
                          : t("profile.my_ads.add")
                      }}
                    </button>
                  </div>
                </form>
              </div>

              <!-- Ads Grid -->
              <div v-else>
                <!-- <div class="flex justify-end mb-6">
                  <button
                    @click="addAdvertisement"
                    class="px-6 py-3 bg-teal-500 text-white text-sm font-semibold rounded-xl hover:bg-teal-600 transition-colors whitespace-nowrap"
                  >
                    {{ t('profile.my_ads.add_new_ad') }}
                  </button>
                </div> -->

                <!-- Loading State -->
                <div
                  v-if="isLoadingMyAdverts || isLoadingAdvertSearch"
                  class="flex justify-center items-center py-12"
                >
                  <div class="text-gray-500">
                    {{ t("profile.my_ads.loading_ads") }}
                  </div>
                </div>

                <!-- Empty State -->
                <div
                  v-else-if="filteredAds.length === 0"
                  class="flex flex-col items-center justify-center py-12"
                >
                  <p class="text-gray-500 text-lg mb-4">
                    {{ t("profile.my_ads.no_ads") }}
                  </p>
                  <!-- <button
                    @click="addAdvertisement"
                    class="px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                  >
                    {{ t('profile.my_ads.add_new_ad_button') }}
                  </button> -->
                </div>

                <!-- Ads Grid -->
                <div
                  v-else
                  class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 md:grid-cols-2 gap-4 sm:gap-6"
                >
                  <article
                    v-for="ad in filteredAds"
                    :key="ad.id"
                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                  >
                    <!-- Product Image -->
                    <div class="relative">
                      <img
                        :src="ad.image"
                        :alt="ad.title"
                        class="w-full h-40 sm:h-48 object-cover"
                      />
                      <!-- Edit and Delete Buttons -->
                      <div class="absolute top-2 right-2 flex gap-2">
                        <button
                          @click="openDeleteAdModal(ad.id)"
                          class="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
                          aria-label="Delete"
                        >
                          <img
                            src="/icons/trash-icon.svg"
                            alt="delete-ad-icon"
                            class="w-8 h-8"
                          />
                        </button>

                        <button
                          @click="editAd(ad.id)"
                          class="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
                          aria-label="Edit"
                        >
                          <img
                            src="/icons/edit-icon.svg"
                            alt="edit-ad-icon"
                            class="w-8 h-8"
                          />
                        </button>
                      </div>
                    </div>

                    <!-- Product Content -->
                    <div class="p-4">
                      <div class="flex items-center justify-between mb-2">
                        <!-- Rating -->
                        <button
                          @click="viewAdRatings(ad.id)"
                          class="flex items-center gap-1 hover:opacity-80 transition-opacity"
                          :title="
                            t('profile.my_ads.ratings_count', {
                              count: ad.ratingsCount || 0,
                            })
                          "
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-4 w-4 text-amber-400 fill-current"
                            viewBox="0 0 20 20"
                          >
                            <path
                              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                            />
                          </svg>
                          <span class="text-sm font-bold text-gray-600">{{
                            ad.rating || 0
                          }}</span>
                          <span
                            v-if="ad.ratingsCount"
                            class="text-xs text-gray-500"
                            >({{ ad.ratingsCount }})</span
                          >
                        </button>
                        <!-- Product Title -->
                        <h3
                          class="text-base font-bold text-gray-900 text-right flex-1 pr-2"
                        >
                          {{ ad.title }}
                        </h3>
                      </div>

                      <!-- Price -->
                      <div
                        class="text-lg font-bold text-[#15C472] mb-2 text-right"
                      >
                        {{ ad.price }}
                        <img
                          src="/icons/green-currency.svg"
                          alt="currency"
                          class="inline-block w-4 h-4 mr-1"
                        />
                      </div>

                      <!-- Location and Time -->
                      <div
                        class="flex items-center gap-2 text-sm text-gray-600 mb-3"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-4 h-4 text-[#15C472]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <span>{{
                          ad.city || ad.location || "موقع غير محدد"
                        }}</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="w-4 h-4 text-[#15C472] mr-2"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>{{ ad.timeAgo }}</span>
                      </div>

                      <!-- Seller Information -->
                      <div
                        class="flex items-center gap-2 pt-2 border-t border-gray-100"
                      >
                        <img
                          :src="ad.seller.avatar"
                          :alt="ad.seller.name"
                          class="w-6 h-6 rounded-full object-cover"
                        />
                        <span class="text-sm text-gray-700">{{
                          ad.seller.name
                        }}</span>
                      </div>
                    </div>
                  </article>
                </div>

                <!-- Add Advertisement Button -->
                <div class="flex justify-center w-full mt-6">
                  <button
                    type="button"
                    @click="addAdvertisement"
                    class="w-full mx-auto max-w-xl 2xl:max-w-xl xl:max-w-lg lg:max-w-md md:max-w-sm sm:max-w-sm px-6 py-4 bg-gradient-to-r from-teal-600 to-green-500 text-white text-base sm:text-lg font-semibold rounded-xl shadow-lg hover:from-teal-700 hover:to-green-600 transition-all duration-300 transform hover:scale-105 inline-flex items-center justify-center text-center leading-tight"
                    :dir="isRTL ? 'rtl' : 'ltr'"
                  >
                    {{ t("profile.my_ads.add_new_ad_button") }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Ratings Tab Content -->
            <RatingsTabContent
              v-if="activeTab === 'ratings'"
              :is-loading-ratings="isLoadingRatings"
              :ratings-error="ratingsError"
              :paginated-reviews="paginatedReviews"
              :total-reviews="totalReviews"
              :reviews-per-page="reviewsPerPage"
              :reviews-first="reviewsFirst"
              @retry="fetchRatings(ratingsCurrentPage)"
              @page-change="onReviewsPageChange"
            />

            <!-- Following Tab Content -->
            <FollowingTabContent
              v-if="activeTab === 'following'"
              :is-loading-following="isLoadingFollowing"
              :following-error="followingError"
              :paginated-following="paginatedFollowing"
              :total-following="totalFollowing"
              :following-per-page="followingPerPage"
              :following-first="followingFirst"
              @retry="fetchFollowers(followingCurrentPage)"
              @unfollow="handleUnfollow"
              @page-change="onFollowingPageChange"
            />

            <!-- Commission Tab Content -->
            <CommissionTabContent
              v-if="activeTab === 'commission'"
              v-model:commission-amount="commissionAmount"
              :calculated-fee="calculatedFee"
              :is-calculating-fee="isCalculatingFee"
              :is-paying-fee="isPayingFee"
              :fee-calculation-error="feeCalculationError"
              @update:commission-amount="
                (value) => {
                  commissionAmount = value;
                  handleCommissionAmountChange();
                }
              "
              @pay="openCommissionPaymentModal"
            />

            <!-- Packages Tab Content -->
            <PackagesTabContent
              v-if="activeTab === 'packages'"
              :is-loading-packages="isLoadingPackages"
              :packages-error="packagesError"
              :packages="packages"
              @retry="fetchPackages"
              @subscribe="handlePackageSubscribe"
            />

            <!-- Subscription Tab Content -->
            <SubscriptionTabContent
              v-if="activeTab === 'subscription'"
              :is-loading-subscriptions="isLoadingSubscriptions"
              :subscriptions-error="subscriptionsError"
              :subscriptions="subscriptions"
              @retry="fetchSubscriptions"
              @renew="handleRenewSubscription"
            />

            <!-- FAQ Tab Content -->
            <FAQTabContent
              v-if="activeTab === 'faq'"
              :is-loading-faq="isLoadingFaq"
              :faq-error="faqError"
              :faqs="faqs"
              :paginated-faqs="paginatedFaqs"
              :total-faqs="totalFaqs"
              :faq-per-page="faqPerPage"
              :faq-first="faqFirst"
              v-model:open-faq-index="openFaqIndex"
              @retry="fetchFAQContent"
              @page-change="onFaqPageChange"
            />

            <!-- Privacy Tab Content -->
            <ContentTabContent
              v-if="activeTab === 'privacy'"
              :is-loading="isLoadingPrivacy"
              :error="privacyError"
              :content="privacyContent || ''"
            />

            <!-- Terms Tab Content -->
            <ContentTabContent
              v-if="activeTab === 'terms'"
              :is-loading="isLoadingTerms"
              :error="termsError"
              :content="termsContent || ''"
            />

            <!-- About Us Tab Content -->
            <ContentTabContent
              v-if="activeTab === 'about-us'"
              :is-loading="isLoadingAbout"
              :error="aboutError"
              :content="aboutContent || ''"
            />

            <!-- Complaints Tab Content -->
            <div v-if="activeTab === 'complaints'" class="space-y-6">
              <!-- New Complaint Form View -->
              <div v-if="isShowingNewComplaintForm" class="space-y-6">
                <!-- Back Button -->
                <button
                  @click="isShowingNewComplaintForm = false"
                  class="flex items-center gap-2 text-gray-700 hover:text-[#15c472] transition-colors text-sm sm:text-base"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  <span>{{ t("profile.contact_us.back") }}</span>
                </button>

                <!-- New Complaint Form -->
                <form
                  @submit.prevent="handleNewComplaintSubmit"
                  class="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-6"
                >
                  <!-- Message Title -->
                  <div class="space-y-2">
                    <label
                      for="complaintTitle"
                      class="block text-sm sm:text-base font-bold text-gray-800 text-right"
                    >
                      عنوان الرسالة
                    </label>
                    <input
                      id="complaintTitle"
                      v-model="newComplaintForm.title"
                      type="text"
                      placeholder="عنوان"
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15c472] focus:border-transparent text-right"
                      required
                    />
                  </div>

                  <!-- Message Body -->
                  <div class="space-y-2">
                    <label
                      for="complaintMessage"
                      class="block text-sm sm:text-base font-bold text-gray-800 text-right"
                    >
                      نص الرسالة
                    </label>
                    <textarea
                      id="complaintMessage"
                      v-model="newComplaintForm.message"
                      placeholder="نص الرسالة"
                      rows="6"
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15c472] focus:border-transparent text-right resize-none"
                      required
                    ></textarea>
                  </div>

                  <!-- Submit Button -->
                  <div class="flex justify-center pt-4">
                    <button
                      type="submit"
                      class="bg-gradient-to-r w-full max-w-2xl mx-auto from-teal-600 to-[#15c472] text-white font-bold py-4 px-8 sm:px-12 rounded-xl hover:from-teal-700 hover:to-[#12a866] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-base sm:text-lg"
                    >
                      ارسال
                    </button>
                  </div>
                </form>
              </div>

              <!-- Complaint Detail View -->
              <div
                v-else-if="selectedComplaint || isLoadingComplaintDetails"
                class="space-y-6"
              >
                <!-- Loading State -->
                <div
                  v-if="isLoadingComplaintDetails"
                  class="flex justify-center items-center py-12"
                >
                  <div class="text-gray-600 text-lg">
                    {{ t("profile.contact_us.loading_details") }}
                  </div>
                </div>

                <!-- Error State -->
                <div
                  v-else-if="complaintDetailsError"
                  class="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6"
                >
                  <p class="text-red-800 text-center mb-4">
                    {{ complaintDetailsError }}
                  </p>
                  <button
                    @click="
                      selectedComplaint = null;
                      complaintDetailsError = null;
                    "
                    class="flex items-center gap-2 text-gray-700 hover:text-[#15c472] transition-colors text-sm sm:text-base mx-auto"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                    <span>{{ t("profile.contact_us.back") }}</span>
                  </button>
                </div>

                <!-- Complaint Details -->
                <template v-else-if="selectedComplaint">
                  <!-- Back Button -->
                  <button
                    @click="selectedComplaint = null"
                    class="flex items-center gap-2 text-gray-700 hover:text-[#15c472] transition-colors text-sm sm:text-base"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                    <span>{{ t("profile.contact_us.back") }}</span>
                  </button>

                  <!-- Header Section -->
                  <div
                    class="flex items-center justify-between flex-wrap gap-4"
                  >
                    <h1 class="text-xl sm:text-2xl font-bold text-gray-900">
                      شكوى رقم {{ selectedComplaint.number }}
                    </h1>
                    <span
                      :class="[
                        'px-3 py-1 rounded-lg text-sm sm:text-base font-semibold',
                        getStatusClass(selectedComplaint.status),
                      ]"
                    >
                      {{ selectedComplaint.status }}
                    </span>
                  </div>

                  <!-- Complaint Details Card -->
                  <div
                    class="bg-white rounded-xl border border-gray-200 p-4 sm:p-6"
                  >
                    <h2
                      class="text-lg sm:text-xl font-bold text-gray-800 mb-4 text-start border-b border-gray-200 pb-4"
                    >
                      {{ t("profile.complaints.complaint_details") }}
                    </h2>
                    <div class="space-y-3">
                      <!-- Complaint Number -->
                      <div
                        class="flex items-center justify-between py-3 border-b border-gray-200"
                      >
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_number_label")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{ selectedComplaint.number }}</span
                        >
                      </div>

                      <!-- Complaint Date -->
                      <div
                        class="flex items-center justify-between py-3 border-b border-gray-200"
                      >
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_date")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{ selectedComplaint.date }}</span
                        >
                      </div>

                      <!-- Complaint Subject/Title -->
                      <div
                        class="flex items-center justify-between py-3 border-b border-gray-200"
                      >
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_subject")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{
                            selectedComplaint.subject ||
                            selectedComplaint.address ||
                            t("profile.complaints.no_subject")
                          }}</span
                        >
                      </div>

                      <!-- Complaint Status -->
                      <div
                        class="flex items-center justify-between py-3 border-b border-gray-200"
                      >
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_status")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{ selectedComplaint.status }}</span
                        >
                      </div>
                    </div>
                  </div>

                  <!-- Complaint Description Card -->
                  <div
                    class="bg-white rounded-xl border border-gray-200 p-4 sm:p-6"
                  >
                    <h2
                      class="text-lg sm:text-xl font-bold text-gray-800 mb-4 text-start border-b border-gray-200 pb-4"
                    >
                      {{ t("profile.complaints.description") }}
                    </h2>
                    <p
                      class="text-gray-700 text-sm sm:text-base leading-relaxed text-right"
                    >
                      {{
                        selectedComplaint.description ||
                        selectedComplaint.subject ||
                        t("profile.complaints.no_description")
                      }}
                    </p>
                  </div>
                  <!-- Admin Response Card -->
                  <div
                    v-if="selectedComplaint.admin_message"
                    class="bg-white rounded-xl border border-gray-200 p-4 sm:p-6"
                  >
                    <h2
                      class="text-lg sm:text-xl font-bold text-gray-800 mb-4 text-start border-b border-gray-200 pb-4"
                    >
                      {{ t("profile.complaints.admin_response") }}
                    </h2>
                    <p
                      class="text-gray-700 text-sm sm:text-base leading-relaxed text-right"
                    >
                      {{ selectedComplaint.admin_message }}
                    </p>
                  </div>
                </template>
              </div>

              <!-- Complaints List View -->
              <div v-else class="space-y-6" :dir="isRTL ? 'rtl' : 'ltr'">
                <!-- Loading State -->
                <div
                  v-if="isLoadingComplaints"
                  class="flex justify-center items-center py-12"
                >
                  <div class="text-gray-600 text-lg">
                    {{ t("profile.complaints.loading") }}
                  </div>
                </div>

                <!-- Error State -->
                <div
                  v-else-if="complaintsError"
                  class="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6"
                >
                  <p class="text-red-800 text-center">{{ complaintsError }}</p>
                </div>

                <!-- Complaints Grid -->
                <div
                  v-else-if="complaints.length > 0"
                  class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 md:grid-cols-1 gap-4 sm:gap-6"
                >
                  <div
                    v-for="complaint in paginatedComplaints"
                    :key="complaint.id"
                    @click="viewComplaintDetails(complaint.id)"
                    class="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <!-- Title -->
                    <h3
                      class="text-lg sm:text-xl font-bold text-gray-800 mb-4 border-b border-gray-200 pb-4"
                      :class="isRTL ? 'text-right' : 'text-left'"
                    >
                      {{ t("profile.complaints.complaint_details") }}
                    </h3>

                    <!-- Complaint Details -->
                    <div
                      class="space-y-3"
                      :class="isRTL ? 'text-right' : 'text-left'"
                    >
                      <!-- Complaint Number -->
                      <div class="flex items-center justify-between">
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_number_label")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{ complaint.number }}</span
                        >
                      </div>

                      <!-- Complaint Date -->
                      <div class="flex items-center justify-between">
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_date")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{ complaint.date }}</span
                        >
                      </div>

                      <!-- Complaint Address -->
                      <div class="flex items-center justify-between">
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_subject")
                        }}</span>
                        <span
                          class="text-gray-800 font-semibold text-sm sm:text-base"
                          >{{ complaint.address }}</span
                        >
                      </div>

                      <!-- Complaint Status -->
                      <div class="flex items-center justify-between">
                        <span class="text-gray-600 text-sm sm:text-base">{{
                          t("profile.complaints.complaint_status")
                        }}</span>
                        <span
                          :class="[
                            'px-3 py-1 rounded-lg text-sm sm:text-base font-semibold',
                            getStatusClass(complaint.status),
                          ]"
                        >
                          {{ complaint.status }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Empty State -->
                <div v-else class="text-center py-12">
                  <p class="text-gray-600 text-lg">
                    {{ t("profile.complaints.empty") }}
                  </p>
                </div>

                <!-- Pagination -->
                <div
                  v-if="
                    !isLoadingComplaints &&
                    !complaintsError &&
                    complaints.length > 0
                  "
                  class="flex justify-center pt-4"
                >
                  <Paginator
                    :rows="complaintsPerPage"
                    :total-records="totalComplaints"
                    :first="complaintsFirst"
                    @page="onComplaintsPageChange"
                    template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
                    class="p-paginator"
                  />
                </div>

                <!-- New Complaint Button -->
                <div class="flex justify-center pt-6">
                  <button
                    @click="isShowingNewComplaintForm = true"
                    class="bg-gradient-to-r w-full max-w-2xl mx-auto from-teal-600 to-[#15c472] text-white font-bold py-4 px-8 sm:px-12 rounded-xl hover:from-teal-700 hover:to-[#12a866] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-base sm:text-lg"
                  >
                    {{ t("profile.complaints.new_button") }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Join Consultant Tab Content -->
            <JoinConsultantTabContent
              v-if="activeTab === 'join-consultant'"
              v-model:form="joinConsultantForm"
              :cv-file-name="cvFileName"
              :proof-file-name="proofFileName"
              :is-submitting="isSubmittingConsultant"
              @cv-file-change="handleCvFileChange"
              @proof-file-change="handleProofFileChange"
              @submit="handleJoinConsultantSubmit"
            />

            <!-- Contact Us Tab Content -->
            <ContactUsTabContent v-if="activeTab === 'contact-us'" />
          </div>

          <!-- Sidebar Navigation (Right) -->
          <ProfileSidebar
            :active-tab="activeTab"
            :is-mobile-menu-open="isMobileMenuOpen"
            @tab-change="setActiveTab"
            @logout="openLogoutModal"
          />
        </div>
      </div>
    </div>

    <!-- Charge Wallet Modal -->
    <ChargeWalletModal v-model="isChargeModalOpen" @confirm="handleCharge" />

    <!-- Commission Payment Modal -->
    <CommissionPaymentModal
      v-model="isCommissionPaymentModalOpen"
      :payment-method="typeof selectedCommissionPaymentMethod === 'string' ? selectedCommissionPaymentMethod : (selectedCommissionPaymentMethod as any)"
      @confirm="handleCommissionPaymentConfirm"
    />

    <!-- Success Modal -->
    <SuccessModal
      v-model="isSuccessModalOpen"
      :title="t('profile.success.subscription_successful')"
    />

    <!-- Package Payment Modal -->
    <PackagePaymentModal
      v-model="isPackagePaymentModalOpen"
      :payment-method="typeof selectedPackagePaymentMethod === 'string' ? selectedPackagePaymentMethod : (selectedPackagePaymentMethod as any)"
      :loading="isSubscribingPackage"
      @confirm="handlePackagePaymentConfirm"
    />

    <!-- Logout Confirmation Modal -->
    <LogoutModal v-model="isLogoutModalOpen" @confirm="confirmLogout" />

    <!-- Delete Account Confirmation Modal -->
    <DeleteAccountModal
      v-model="isDeleteAccountModalOpen"
      :loading="isDeletingAccount"
      @confirm="confirmDeleteAccount"
    />

    <!-- Delete Ad Confirmation Modal -->
    <DeleteAdModal
      v-model="isDeleteAdModalOpen"
      :loading="isDeletingAd"
      @confirm="confirmDeleteAd"
    />

    <!-- Location Modal -->
    <LocationModal
      v-model="isLocationModalOpen"
      @confirm="handleLocationConfirm"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: "auth",
});

import {
  reactive,
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onUnmounted,
  defineAsyncComponent,
} from "vue";
import { useToast } from "primevue/usetoast";
import { useWallet } from "~/composables/useWallet";
import { useUserStore } from "~/stores/user";
import { useAuthStore } from "~/stores/authUserStore";
import { useMyAds, type Ad as MyAd } from "~/composables/useMyAds";
import { useAdverts } from "~/composables/useAdverts";

// Lazy-load heavy UI components and modals to reduce
// the initial JS bundle for the profile page.
const Paginator = defineAsyncComponent(() =>
  import("primevue/paginator")
);
const ChargeWalletModal = defineAsyncComponent(() =>
  import("~/components/modals/ChargeWalletModal.vue")
);
const CommissionPaymentModal = defineAsyncComponent(() =>
  import("~/components/modals/CommissionPaymentModal.vue")
);
const SuccessModal = defineAsyncComponent(() =>
  import("~/components/modals/SuccessModal.vue")
);
const PackagePaymentModal = defineAsyncComponent(() =>
  import("~/components/modals/PackagePaymentModal.vue")
);
const LogoutModal = defineAsyncComponent(() =>
  import("~/components/modals/LogoutModal.vue")
);
const DeleteAccountModal = defineAsyncComponent(() =>
  import("~/components/modals/DeleteAccountModal.vue")
);
const DeleteAdModal = defineAsyncComponent(() =>
  import("~/components/modals/DeleteAdModal.vue")
);
const LocationModal = defineAsyncComponent(() =>
  import("~/components/modals/LocationModal.vue")
);
const ProfileSidebar = defineAsyncComponent(() =>
  import("~/components/profile/ProfileSidebar.vue")
);
const ProfileTabContent = defineAsyncComponent(() =>
  import("~/components/profile/ProfileTabContent.vue")
);
const WalletTabContent = defineAsyncComponent(() =>
  import("~/components/profile/WalletTabContent.vue")
);
const RatingsTabContent = defineAsyncComponent(() =>
  import("~/components/profile/RatingsTabContent.vue")
);
const FollowingTabContent = defineAsyncComponent(() =>
  import("~/components/profile/FollowingTabContent.vue")
);
const CommissionTabContent = defineAsyncComponent(() =>
  import("~/components/profile/CommissionTabContent.vue")
);
const PackagesTabContent = defineAsyncComponent(() =>
  import("~/components/profile/PackagesTabContent.vue")
);
const SubscriptionTabContent = defineAsyncComponent(() =>
  import("~/components/profile/SubscriptionTabContent.vue")
);
const FAQTabContent = defineAsyncComponent(() =>
  import("~/components/profile/FAQTabContent.vue")
);
const ContentTabContent = defineAsyncComponent(() =>
  import("~/components/profile/ContentTabContent.vue")
);
const JoinConsultantTabContent = defineAsyncComponent(() =>
  import("~/components/profile/JoinConsultantTabContent.vue")
);
const ContactUsTabContent = defineAsyncComponent(() =>
  import("~/components/profile/ContactUsTabContent.vue")
);

// Type definitions
interface ApiResponse<T = any> {
  key?: string;
  msg?: string;
  message?: string;
  data?: T;
}

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  name?: string;
  text?: string;
  user?: {
    name: string;
    avatar: string;
  };
  created_at?: string;
}

interface User {
  id: number;
  name: string;
  avatar: string;
  token?: string;
  access_token?: string;
  phone?: string;
  email?: string;
  city?: string;
  location?: string;
}

interface Package {
  id: number;
  title: string;
  price: string;
  features: string[];
}

interface Subscription {
  id: number;
  title: string;
  price: string;
  features: string[];
  status?: string;
  packageId?: number;
  medalNumber?: number;
}

interface Complaint {
  id: number;
  number: string;
  date: string;
  address: string;
  status: string;
  description: string;
  subject?: string;
  admin_message?: string;
}

interface Ad {
  id: number;
  title: string;
  image: string;
  rating: number;
  price: string;
  location: string;
  city?: string;
  timeAgo: string;
  seller: {
    name: string;
    avatar: string;
  };
}

interface PaginationEvent {
  first: number;
  rows: number;
}

type PaymentMethod = string | { id: number; name: string };

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");
const toast = useToast();
const route = useRoute();
const userStore = useUserStore();
const { user, login } = useAuth();
const { showWallet, chargeWallet } = useWallet();

const activeTab = ref("profile");
const isMobileMenuOpen = ref(false);
const isChargeModalOpen = ref(false);
const chargeAmount = ref("");
const walletBalance = ref(0);
const isLoadingWallet = ref(false);
const isChargingWallet = ref(false);
const commissionAmount = ref("");
const calculatedFee = ref(null);
const isCalculatingFee = ref(false);
const isPayingFee = ref(false);
const feeCalculationError = ref(null);

// Settings Sub-tab State
const settingsSubTab = ref("personal-info");

// Password Visibility State
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const isChangingPassword = ref(false);

// Commission Payment Modal State
const isCommissionPaymentModalOpen = ref(false);
const selectedCommissionPaymentMethod = ref<PaymentMethod>("wallet");

// Success Modal State
const isSuccessModalOpen = ref(false);
const isArabic = computed(() => locale.value === "ar");
// Package Payment Modal State
const isPackagePaymentModalOpen = ref(false);
const selectedPackagePaymentMethod = ref<PaymentMethod>("wallet");
const selectedPackage = ref<Package | null>(null);
const isSubscribingPackage = ref(false);

// Logout Modal State
const isLogoutModalOpen = ref(false);
const isLoggingOut = ref(false);

// Delete Account Modal State
const isDeleteAccountModalOpen = ref(false);

// Delete Ad Modal State
const isDeleteAdModalOpen = ref(false);
const selectedAdToDelete = ref<number | null>(null);

// Advert Search and Filter State
const advertSearchQuery = ref("");
const advertFilterCategory = ref("");
const advertFilterSubcategory = ref("");
const isLoadingAdvertSearch = ref(false);
const filteredAds = ref<any[]>([]);
const allAds = ref<any[]>([]); // Store all ads for filtering

// Add Ad Form State
const isAddAdFormOpen = ref(false);
const isLocationModalOpen = ref(false);
const locationModalTarget = ref<"ad" | "settings">("ad");
const selectedAdToEdit = ref<number | null>(null);
const isLoadingAd = ref(false);
const isLoadingSubCategories = ref(false);

// Departments and Cities - will be populated from API
// Categories/Departments - Only show السوق الوطني and منافع وطني
const departments = ref([
  { label: "السوق الوطني", value: "32" },
  { label: "منافع وطني", value: "21" },
]);

const cities = ref<Array<{ label: string; value: string }>>([]);

// Sub-categories
const subCategories = ref<Array<{ label: string; value: string }>>([]);

// Ad Form Data
const adForm = reactive({
  categoryId: "", // category_id
  subCategoryId: "", // sub_category_id (optional)
  titleAr: "", // name[ar]
  titleEn: "", // name[en]
  price: "", // price
  cityId: "", // city_id
  countryCode: "966", // country_code (default Saudi Arabia)
  location: "",
  locationData: null as any, // Store full location data with lat/lng
  mapDesc: "0", // map_desc (0 or 1)
  descriptionAr: "", // description[ar]
  descriptionEn: "", // description[en]
  image: null as File | null, // image (main image)
  attachments: [] as File[], // attachment[] (gallery images)
});

// Image Previews
const adImagePreview = ref("");
const galleryPreviews = ref<string[]>([]);
const existingGalleryImages = ref<string[]>([]); // Track existing images from server (URLs)

// Validation Errors
const validationErrors = reactive({
  categoryId: "",
  subCategoryId: "",
  titleAr: "",
  titleEn: "",
  price: "",
  cityId: "",
  location: "",
  descriptionAr: "",
  descriptionEn: "",
  image: "",
});

// FAQ State
const openFaqIndex = ref(null);
const faqPerPage = ref(4); // Items per page
const faqFirst = ref(0); // First item index
const isLoadingFaq = ref(false);
const faqError = ref(null);

// Complaints Pagination State
const complaintsPerPage = ref(10); // Items per page
const complaintsFirst = ref(0); // First item index
const selectedComplaint = ref<Complaint | null>(null);
const isShowingNewComplaintForm = ref(false);
const isLoadingComplaintDetails = ref(false);
const complaintDetailsError = ref<string | null>(null);
const isLoadingComplaints = ref(false);
const complaintsError = ref<string | null>(null);
const hasFetchedComplaints = ref(false);

// New Complaint Form
const newComplaintForm = reactive({
  title: "",
  message: "",
});

// FAQ Data
const faqs = ref<FAQItem[]>([]);

// Parse HTML content to extract Q&A pairs
const parseFAQHTML = (htmlString: string): FAQItem[] => {
  if (!htmlString) return [];

  const items: FAQItem[] = [];

  // Check if we're in browser environment
  if (import.meta.client && typeof document !== "undefined") {
    // Create a temporary DOM element to parse HTML
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlString;

    // Find all h3 elements (questions)
    const questions = tempDiv.querySelectorAll("h3");

    questions.forEach((questionEl, index) => {
      const question = questionEl.textContent.trim();

      // Find the next sibling paragraph (answer)
      let answerEl = questionEl.nextElementSibling;
      let answer = "";

      // Collect all paragraphs until the next h3 or end
      while (answerEl && answerEl.tagName !== "H3") {
        if (answerEl.tagName === "P") {
          answer += answerEl.outerHTML;
        }
        answerEl = answerEl.nextElementSibling;
      }

      if (question && answer) {
        items.push({
          id: index + 1,
          question,
          answer,
        });
      }
    });
  } else {
    // Fallback: use regex parsing for SSR
    const parts = htmlString.split(/<h3>/);

    parts.forEach((part: string, index: number) => {
      if (index === 0) return; // Skip first empty part

      const h3Match = part.match(/^(.*?)<\/h3>/);
      if (h3Match && h3Match[1]) {
        const question = h3Match[1].trim();
        const rest = part.substring(h3Match[0].length);

        // Extract all paragraphs
        const pMatches = rest.match(/<p>[\s\S]*?<\/p>/g);
        let answer = "";
        if (pMatches) {
          answer = pMatches.join("");
        }

        if (question && answer) {
          items.push({
            id: index,
            question,
            answer,
          });
        }
      }
    });
  }

  return items;
};

// Fetch FAQ content from API
const fetchFAQContent = async () => {
  isLoadingFaq.value = true;
  faqError.value = null;

  try {
    const response = await $fetch<ApiResponse<string>>(
      "https://backend.wattani-sa.com/api/v1/frequently_asked_questions",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );

    // API response structure: { key: "success", msg: "...", data: "..." }
    if (response && response.key === "success" && response.data) {
      faqs.value = parseFAQHTML(response.data);
    } else {
      throw new Error(response?.msg || "فشل في تحميل الأسئلة المتكررة");
    }
  } catch (err: any) {
    console.error("Error fetching FAQ content:", err);
    faqError.value =
      err?.data?.message ||
      err?.message ||
      err?.data?.msg ||
      "حدث خطأ أثناء تحميل الأسئلة المتكررة. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: faqError.value,
      life: 3000,
    });
  } finally {
    isLoadingFaq.value = false;
  }
};

// Total FAQs count
const totalFaqs = computed(() => faqs.value.length);

// Paginated FAQs
const paginatedFaqs = computed(() => {
  const start = faqFirst.value;
  const end = start + faqPerPage.value;
  return faqs.value.slice(start, end);
});

// Pagination handler
const onFaqPageChange = (event: PaginationEvent) => {
  faqFirst.value = event.first;
  faqPerPage.value = event.rows;
  // Reset open accordion when page changes
  openFaqIndex.value = null;
  // Scroll to top when page changes
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

// Reviews Pagination State
const reviewsPerPage = ref(5); // Items per page
const reviewsFirst = ref(0); // First item index
const ratingsCurrentPage = ref(1); // Current page for API
const isLoadingRatings = ref(false);
const ratingsError = ref(null);

// Reviews Data
const reviews = ref<Review[]>([]);
const ratingsPagination = ref({
  total_items: 0,
  count_items: 0,
  per_page: 5,
  total_pages: 1,
  current_page: 1,
  next_page_url: "",
  perv_page_url: "",
});

// Fetch ratings from API
const fetchRatings = async (page: number = 1) => {
  isLoadingRatings.value = true;
  ratingsError.value = null;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/my-rate",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        query: {
          page: page,
          per_page: reviewsPerPage.value,
        },
      }
    );

    if (response && response.key === "success" && response.data) {
      // Map API response to review structure
      // Try different possible response structures
      const ratesData =
        response.data.rates || response.data.data || response.data || [];
      reviews.value = ratesData.map((rate: any) => ({
        id: rate.id || rate.rate_id,
        name: rate.user?.name || rate.name || rate.user_name || "مستخدم",
        rating: rate.rate || rate.rating || rate.stars || 0,
        text: rate.comment || rate.review || rate.text || "",
      }));

      // Handle pagination if available
      if (response.data.pagination) {
        ratingsPagination.value = response.data.pagination;
        ratingsCurrentPage.value = response.data.pagination.current_page;
        reviewsPerPage.value = response.data.pagination.per_page;
        reviewsFirst.value =
          (response.data.pagination.current_page - 1) * reviewsPerPage.value;
      } else {
        // If no pagination, assume all data is loaded
        ratingsPagination.value.total_items = reviews.value.length;
        ratingsPagination.value.current_page = page;
      }
    } else {
      throw new Error(response?.msg || "فشل في تحميل التقييمات");
    }
  } catch (err: any) {
    console.error("Error fetching ratings:", err);
    ratingsError.value =
      err?.data?.message ||
      err?.message ||
      err?.data?.msg ||
      "حدث خطأ أثناء تحميل التقييمات. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: ratingsError.value,
      life: 3000,
    });
  } finally {
    isLoadingRatings.value = false;
  }
};

// Total reviews count
const totalReviews = computed(
  () => ratingsPagination.value.total_items || reviews.value.length
);

// Paginated reviews (now directly from API)
const paginatedReviews = computed(() => reviews.value);

// Pagination handler
const onReviewsPageChange = async (event: PaginationEvent) => {
  reviewsFirst.value = event.first;
  reviewsPerPage.value = event.rows;
  const newPage = Math.floor(event.first / event.rows) + 1;

  // Fetch new page data from API
  if (newPage !== ratingsCurrentPage.value) {
    await fetchRatings(newPage);
  }

  // Scroll to top when page changes
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

// My Ads Data - Use shared composable
const { myAds, setAds, removeAd, addAd, updateAd } = useMyAds();

// Adverts API composable
const {
  deleteAdvert,
  updateAdvert,
  createAdvert,
  getAdvert,
  getMyAdverts,
  getAdvertRatings,
  searchAdverts,
  getAdvertsByCategory,
  getAdvertsBySubcategory,
  isLoading: isDeletingAd,
} = useAdverts();

// My Ads Methods
// Fetch categories from API
const fetchCategories = async () => {
  try {
    const authStore = useAuthStore();
    let token =
      (userStore as any)?.token ||
      (authStore as any)?.authUser?.token ||
      (authStore as any)?.token;

    if (!token && import.meta.client) {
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

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/categories",
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    ).catch(() => null);

    if (response && response.key === "success" && response.data) {
      const categories = Array.isArray(response.data) ? response.data : [];

      // Filter to only include السوق الوطني (ID: 32) and منافع وطني (ID: 21)
      const allowedCategoryIds = [32, 21];

      const filteredCategories = categories.filter((cat: any) => {
        const categoryId = cat.id || cat.category_id;
        return allowedCategoryIds.includes(Number(categoryId));
      });

      // Only update if we found the categories, otherwise keep the default values
      if (filteredCategories.length > 0) {
        departments.value = filteredCategories.map((cat: any) => ({
          label: cat.name_ar || cat.name || cat.title_ar || cat.title,
          value: cat.id?.toString() || cat.category_id?.toString(),
        }));
      }
    }
  } catch (error) {}
};

// Fetch cities from API
const reconcileSettingsCitySelection = () => {
  if (!cities.value.length) return;

  const current = (settingsForm.city || "").toString().trim();
  // If we already have a matching id, keep it
  if (current && cities.value.some((c) => c.value === current)) {
    return;
  }

  // Try to match by name (case-insensitive) using stored user city name or current value
  const lookupNames = [userCityName.value, current].filter(Boolean);
  for (const name of lookupNames) {
    const normalized = name.toString().trim().toLowerCase();
    const match = cities.value.find(
      (c) => c.label && c.label.toString().trim().toLowerCase() === normalized
    );
    if (match) {
      settingsForm.city = match.value;
      return;
    }
  }
};

const fetchCities = async () => {
  try {
    const authStore = useAuthStore();
    let token =
      (userStore as any)?.token ||
      (authStore as any)?.authUser?.token ||
      (authStore as any)?.token;

    if (!token && import.meta.client) {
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

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/cities",
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    ).catch(() => null);

    if (response && response.key === "success" && response.data) {
      const citiesData = Array.isArray(response.data) ? response.data : [];
      cities.value = citiesData.map((city: any) => ({
        label: city.name_ar || city.name || city.title_ar || city.title,
        value: city.id?.toString() || city.city_id?.toString(),
      }));
      reconcileSettingsCitySelection();
    }
  } catch (error) {}
};

// Fetch sub-categories from API based on selected category
const fetchSubCategories = async (
  categoryId: string,
  { keepSelection = false } = {}
) => {
  if (!categoryId) {
    subCategories.value = [];
    adForm.subCategoryId = "";
    isLoadingSubCategories.value = false;
    return;
  }

  isLoadingSubCategories.value = true;
  const previousSelection = keepSelection ? adForm.subCategoryId : "";
  if (!keepSelection) {
    adForm.subCategoryId = ""; // Reset selection when category changes
  }

  try {
    const authStore = useAuthStore();
    let token =
      (userStore as any)?.token ||
      (authStore as any)?.authUser?.token ||
      (authStore as any)?.token;

    if (!token && import.meta.client) {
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

    const response = await $fetch<ApiResponse<any>>(
      `https://backend.wattani-sa.com/api/v1/sub-categories/${categoryId}`,
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    ).catch(() => null);

    if (
      response &&
      response.key === "success" &&
      Array.isArray(response.data)
    ) {
      const mapped = response.data.map((subCat: any) => ({
        label: subCat.name_ar || subCat.name || subCat.title_ar || subCat.title,
        value: subCat.id?.toString(),
      }));
      subCategories.value = mapped;

      // Restore previous selection if still available
      if (
        keepSelection &&
        previousSelection &&
        mapped.some((s) => s.value === previousSelection)
      ) {
        adForm.subCategoryId = previousSelection;
      }
    } else {
      subCategories.value = [];
    }
  } catch (error) {
    console.error("Sub-categories endpoint error:", error);
    subCategories.value = [];
  } finally {
    isLoadingSubCategories.value = false;
  }
};

// Watch for category changes to fetch sub-categories dynamically
watch(
  () => adForm.categoryId,
  (newCategoryId) => {
    if (newCategoryId) {
      fetchSubCategories(newCategoryId);
    } else {
      subCategories.value = [];
      adForm.subCategoryId = "";
    }
  }
);

const editAd = async (adId: number) => {
  try {
    isLoadingAd.value = true;

    // Fetch full advert data from API
    const advert = await getAdvert(adId);

    // Set the ad to edit
    selectedAdToEdit.value = adId;

    // Populate form with advert data from API
    adForm.categoryId = advert.category.id?.toString() || "";
    adForm.subCategoryId = advert.sub_category.id?.toString() || "";
    adForm.titleAr = advert.name_ar || advert.name || "";
    adForm.titleEn = advert.name_en || advert.name || "";
    adForm.price = advert.price?.toString() || "";
    adForm.cityId =
      advert.city_id?.toString() || advert.city?.id?.toString() || "";
    adForm.descriptionAr = advert.description_ar || advert.description || "";
    adForm.descriptionEn = advert.description_en || advert.description || "";

    // Set location data
    if (advert.lat && advert.lng) {
      adForm.locationData = {
        lat: parseFloat(advert.lat),
        lng: parseFloat(advert.lng),
        address: advert.map_desc || "",
      };
      adForm.location = advert.map_desc || `${advert.lat}, ${advert.lng}`;
    }

    // Reset image to null to indicate we're using existing image
    adForm.image = null;

    // Set image preview if available
    if (advert.image) {
      adImagePreview.value = advert.image.startsWith("http")
        ? advert.image
        : `https://backend.wattani-sa.com${advert.image}`;
    }

    // Set gallery previews if available
    if (
      advert.attachments &&
      Array.isArray(advert.attachments) &&
      advert.attachments.length > 0
    ) {
      galleryPreviews.value = advert.attachments.map((att: any) =>
        att.url.startsWith("http")
          ? att.url
          : `https://backend.wattani-sa.com${att.url}`
      );
    }

    // Fetch sub-categories for the selected category
    if (adForm.categoryId) {
      await fetchSubCategories(adForm.categoryId, { keepSelection: true });
    }

    // Open the form
    isAddAdFormOpen.value = true;

    // Scroll to top when opening form
    if (import.meta.client) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  } catch (error: any) {
    console.error("Error loading advert for editing:", error);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        error?.data?.msg || error?.message || "فشل في تحميل بيانات الإعلان",
      life: 3000,
    });
  } finally {
    isLoadingAd.value = false;
  }
};

// Fetch user's adverts from API
const isLoadingMyAdverts = ref(false);
const fetchMyAdverts = async () => {
  if (isLoadingMyAdverts.value) return;

  isLoadingMyAdverts.value = true;
  try {
    const adverts = await getMyAdverts();

    // Transform API response to match Ad interface
    const transformedAds = adverts.map((advert: any) => ({
      id: advert.id,
      title: advert.name_ar || advert.name || "عنوان غير متاح",
      image: advert.image || advert.attachment || "",
      rating: advert.average_rating || 0,
      price: advert.price?.toString() || "0",
      location: advert.map_desc || advert.city?.name || "موقع غير محدد",
      city: advert.city?.name || advert.city || "موقع غير محدد",
      timeAgo: advert.date || "منذ وقت",
      seller: {
        name: advert.user?.name || "مستخدم",
        avatar: advert.user?.avatar || "",
      },
    }));

    allAds.value = transformedAds;
    filteredAds.value = transformedAds;
    setAds(transformedAds);
  } catch (error: any) {
    console.error("Error fetching my adverts:", error);
    // Don't show error toast if it's just unauthenticated - user might not be logged in
    if (error?.data?.key !== "unauthenticated") {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: error?.data?.msg || error?.message || "فشل في جلب الإعلانات",
        life: 3000,
      });
    }
  } finally {
    isLoadingMyAdverts.value = false;
  }
};

// Advert Search and Filter Functions
const handleAdvertSearch = async () => {
  if (!advertSearchQuery.value.trim()) {
    // If search is empty, show all ads
    filteredAds.value = allAds.value;
    return;
  }

  isLoadingAdvertSearch.value = true;
  try {
    const results = await searchAdverts({
      search: advertSearchQuery.value,
      category_id: advertFilterCategory.value
        ? Number(advertFilterCategory.value)
        : undefined,
      sub_category_id: advertFilterSubcategory.value
        ? Number(advertFilterSubcategory.value)
        : undefined,
    });

    if (results && results.data) {
      const transformedAds = results.data.map((advert: any) => ({
        id: advert.id,
        title: advert.name_ar || advert.name || "عنوان غير متاح",
        image: advert.image || advert.attachment || "",
        rating: advert.average_rating || 0,
        ratingsCount: advert.ratings_count || 0,
        price: advert.price?.toString() || "0",
        location: advert.map_desc || advert.city?.name || "موقع غير محدد",
        city: advert.city?.name || advert.city || "موقع غير محدد",
        timeAgo: advert.date || "منذ وقت",
        categoryId: advert.category_id,
        subCategoryId: advert.sub_category_id,
        seller: {
          name: advert.user?.name || "مستخدم",
          avatar: advert.user?.avatar || "/images/profile-avatar.png",
        },
      }));
      filteredAds.value = transformedAds;
    }
  } catch (error: any) {
    console.error("Error searching adverts:", error);
    // Fallback to local filtering
    filterAdsLocally();
  } finally {
    isLoadingAdvertSearch.value = false;
  }
};

const handleCategoryFilter = async () => {
  advertFilterSubcategory.value = ""; // Reset subcategory when category changes

  if (!advertFilterCategory.value) {
    filteredAds.value = allAds.value;
    return;
  }

  isLoadingAdvertSearch.value = true;
  try {
    const results = await getAdvertsByCategory(
      Number(advertFilterCategory.value)
    );

    if (results && results.data) {
      const transformedAds = results.data.map((advert: any) => ({
        id: advert.id,
        title: advert.name_ar || advert.name || "عنوان غير متاح",
        image: advert.image || advert.attachment || "",
        rating: advert.average_rating || 0,
        ratingsCount: advert.ratings_count || 0,
        price: advert.price?.toString() || "0",
        location: advert.map_desc || advert.city?.name || "موقع غير محدد",
        city: advert.city?.name || advert.city || "موقع غير محدد",
        timeAgo: advert.date || "منذ وقت",
        categoryId: advert.category_id,
        subCategoryId: advert.sub_category_id,
        seller: {
          name: advert.user?.name || "مستخدم",
          avatar: advert.user?.avatar || "/images/profile-avatar.png",
        },
      }));
      filteredAds.value = transformedAds;
    }
  } catch (error: any) {
    console.error("Error filtering by category:", error);
    filterAdsLocally();
  } finally {
    isLoadingAdvertSearch.value = false;
  }
};

const handleSubcategoryFilter = async () => {
  if (!advertFilterSubcategory.value) {
    await handleCategoryFilter();
    return;
  }

  isLoadingAdvertSearch.value = true;
  try {
    const results = await getAdvertsBySubcategory(
      Number(advertFilterSubcategory.value)
    );

    if (results && results.data) {
      const transformedAds = results.data.map((advert: any) => ({
        id: advert.id,
        title: advert.name_ar || advert.name || "عنوان غير متاح",
        image: advert.image || advert.attachment || "",
        rating: advert.average_rating || 0,
        ratingsCount: advert.ratings_count || 0,
        price: advert.price?.toString() || "0",
        location: advert.map_desc || advert.city?.name || "موقع غير محدد",
        city: advert.city?.name || advert.city || "موقع غير محدد",
        timeAgo: advert.date || "منذ وقت",
        categoryId: advert.category_id,
        subCategoryId: advert.sub_category_id,
        seller: {
          name: advert.user?.name || "مستخدم",
          avatar: advert.user?.avatar || "/images/profile-avatar.png",
        },
      }));
      filteredAds.value = transformedAds;
    }
  } catch (error: any) {
    console.error("Error filtering by subcategory:", error);
    filterAdsLocally();
  } finally {
    isLoadingAdvertSearch.value = false;
  }
};

const filterAdsLocally = () => {
  let filtered = [...allAds.value];

  if (advertSearchQuery.value.trim()) {
    const query = advertSearchQuery.value.toLowerCase();
    filtered = filtered.filter(
      (ad) =>
        ad.title.toLowerCase().includes(query) ||
        ad.location.toLowerCase().includes(query)
    );
  }

  if (advertFilterCategory.value) {
    filtered = filtered.filter(
      (ad) => ad.categoryId?.toString() === advertFilterCategory.value
    );
  }

  if (advertFilterSubcategory.value) {
    filtered = filtered.filter(
      (ad) => ad.subCategoryId?.toString() === advertFilterSubcategory.value
    );
  }

  filteredAds.value = filtered;
};

const clearAdvertFilters = () => {
  advertSearchQuery.value = "";
  advertFilterCategory.value = "";
  advertFilterSubcategory.value = "";
  filteredAds.value = allAds.value;
};

// View Advert Ratings
const viewAdRatings = async (advertId: number) => {
  try {
    isLoadingAdvertSearch.value = true;
    const ratingsData = await getAdvertRatings(advertId);

    if (ratingsData && ratingsData.data && ratingsData.data.length > 0) {
      const ratingsList = ratingsData.data
        .map(
          (rating: any) =>
            `- ${rating.user?.name || "مستخدم"}: ${rating.rate}/5 ${
              rating.comment ? `- ${rating.comment}` : ""
            }`
        )
        .join("\n");

      toast.add({
        severity: "info",
        summary: "تقييمات الإعلان",
        detail:
          ratingsList ||
          `عدد التقييمات: ${ratingsData.pagination?.total_items || 0}`,
        life: 5000,
      });
    } else {
      toast.add({
        severity: "info",
        summary: "تقييمات الإعلان",
        detail: `عدد التقييمات: ${ratingsData?.pagination?.total_items || 0}`,
        life: 3000,
      });
    }
  } catch (error: any) {
    console.error("Error fetching ratings:", error);
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "فشل في جلب التقييمات",
      life: 3000,
    });
  } finally {
    isLoadingAdvertSearch.value = false;
  }
};

const openDeleteAdModal = (adId: number) => {
  selectedAdToDelete.value = adId;
  isDeleteAdModalOpen.value = true;
};

const confirmDeleteAd = async () => {
  if (!selectedAdToDelete.value || isDeletingAd.value) return;

  try {
    // Call the delete API
    await deleteAdvert(selectedAdToDelete.value);

    // Remove the ad from the local array using composable
    removeAd(selectedAdToDelete.value);

    // Show success message
    toast.add({
      severity: "success",
      summary: t("profile.toast.success"),
      detail: "تم حذف الإعلان بنجاح",
      life: 3000,
    });

    // Close modal and reset
    isDeleteAdModalOpen.value = false;
    selectedAdToDelete.value = null;

    // Refresh my adverts list
    if (activeTab.value === "my-ads") {
      await fetchMyAdverts();
    }
  } catch (error: any) {
    console.error("Error deleting advert:", error);

    // Show error message
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        error?.data?.msg ||
        error?.data?.message ||
        error?.message ||
        "حدث خطأ أثناء حذف الإعلان. الرجاء المحاولة مرة أخرى.",
      life: 3000,
    });

    // Don't close modal on error so user can try again
  }
};

const addAdvertisement = () => {
  isAddAdFormOpen.value = true;
  // Scroll to top when opening form
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

const closeAddAdForm = () => {
  isAddAdFormOpen.value = false;
  selectedAdToEdit.value = null;
  // Reset form
  Object.assign(adForm, {
    categoryId: "",
    subCategoryId: "",
    titleAr: "",
    titleEn: "",
    price: "",
    cityId: "",
    countryCode: "966",
    location: "",
    locationData: null,
    mapDesc: "0",
    descriptionAr: "",
    descriptionEn: "",
    image: null,
    attachment: [],
  });
  // Clear validation errors
  Object.keys(validationErrors).forEach((key) => {
    validationErrors[key as keyof typeof validationErrors] = "";
  });
  // Clear previews
  if (adImagePreview.value) {
    revokePreview(adImagePreview.value);
    adImagePreview.value = "";
  }
  galleryPreviews.value.forEach(revokePreview);
  galleryPreviews.value = [];
  subCategories.value = [];
};

const revokePreview = (url: string) => {
  if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
};

const handleAdImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const [file] = target.files || [];
  adForm.image = file || null;
  if (adImagePreview.value) {
    revokePreview(adImagePreview.value);
    adImagePreview.value = "";
  }
  if (file) {
    adImagePreview.value = URL.createObjectURL(file);
    validationErrors.image = ""; // Clear error when image is selected
  }
};

const handleGalleryImagesChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const selectedFiles = Array.from(target.files || []);
  const currentCount = galleryPreviews.value.length;
  const remainingSlots = 5 - currentCount;

  if (remainingSlots <= 0) {
    toast.add({
      severity: "warn",
      summary: t("contact-us.toast.warning"),
      detail: t("create-ads.max_images_reached"),
      life: 3000,
    });
    target.value = "";
    return;
  }

  if (selectedFiles.length > remainingSlots) {
    toast.add({
      severity: "warn",
      summary: t("contact-us.toast.warning"),
      detail: t("create-ads.max_images_warning", { count: remainingSlots }),
      life: 3000,
    });
  }

  const filesToAdd = selectedFiles.slice(0, remainingSlots);

  // Add new files to form.attachment (only File objects, not URLs)
  adForm.attachments = [...adForm.attachments, ...filesToAdd];

  // Create previews for new files only
  const newPreviews = filesToAdd.map((file: File) => URL.createObjectURL(file));
  galleryPreviews.value = [...galleryPreviews.value, ...newPreviews];

  // Reset input to allow selecting the same file again if needed
  target.value = "";
};

const removeGalleryImage = (index: number) => {
  const preview = galleryPreviews.value[index];

  // Check if it's a new file (blob URL) or existing image (HTTP URL)
  if (preview?.startsWith("blob:")) {
    // It's a new file - revoke the blob URL and remove from form.attachment
    revokePreview(preview);

    // Find the corresponding file in form.attachment
    // We need to count how many new files are before this index
    let newFileIndex = 0;
    for (let i = 0; i < index; i++) {
      if (galleryPreviews.value[i]?.startsWith("blob:")) {
        newFileIndex++;
      }
    }

    // Remove the file from form.attachment
    if (
      newFileIndex < adForm.attachments.length &&
      adForm.attachments[newFileIndex] instanceof File
    ) {
      adForm.attachments.splice(newFileIndex, 1);
    }
  } else {
    // It's an existing image (URL) - remove from existingGalleryImages
    const existingIndex = existingGalleryImages.value.findIndex(
      (url) => url === preview
    );
    if (existingIndex >= 0) {
      existingGalleryImages.value.splice(existingIndex, 1);
    }
  }

  // Remove from previews
  galleryPreviews.value.splice(index, 1);
};

const adImageLabel = computed(() => {
  if (adForm.image?.name) return adForm.image.name;
  return t("create-ads.attach_image");
});

const galleryImagesLabel = computed(() => {
  const totalCount = galleryPreviews.value.length;
  if (totalCount > 0) {
    return t("create-ads.images_count", { count: totalCount });
  }
  return t("create-ads.attach_image");
});

const openLocationModal = (target: "ad" | "settings" = "ad") => {
  locationModalTarget.value = target;
  isLocationModalOpen.value = true;
};

const validateField = (fieldName: string) => {
  switch (fieldName) {
    case "categoryId":
      validationErrors.categoryId = !adForm.categoryId
        ? t("profile.my_ads.validation.department_required")
        : "";
      break;
    case "subCategoryId":
      validationErrors.subCategoryId = !adForm.subCategoryId
        ? t("profile.my_ads.validation.sub_department_required")
        : "";
      break;
    case "titleAr":
      validationErrors.titleAr = !adForm.titleAr?.trim()
        ? t("profile.my_ads.validation.title_ar_required")
        : "";
      break;
    case "titleEn":
      validationErrors.titleEn = !adForm.titleEn?.trim()
        ? t("profile.my_ads.validation.title_en_required")
        : "";
      break;
    case "price":
      validationErrors.price = !adForm.price?.trim()
        ? t("profile.my_ads.validation.cost_required")
        : "";
      break;
    case "cityId":
      validationErrors.cityId = !adForm.cityId
        ? t("profile.my_ads.validation.city_required")
        : "";
      break;
    case "location":
      validationErrors.location = !adForm.location?.trim()
        ? t("profile.my_ads.validation.location_required")
        : "";
      break;
    case "descriptionAr":
      validationErrors.descriptionAr = !adForm.descriptionAr?.trim()
        ? t("profile.my_ads.validation.description_ar_required")
        : "";
      break;
    case "descriptionEn":
      validationErrors.descriptionEn = !adForm.descriptionEn?.trim()
        ? t("profile.my_ads.validation.description_en_required")
        : "";
      break;
    case "image":
      validationErrors.image =
        !adForm.image && !selectedAdToEdit.value
          ? t("profile.my_ads.validation.image_required")
          : "";
      break;
  }
};

const validateAllFields = () => {
  validateField("categoryId");
  validateField("subCategoryId");
  validateField("titleAr");
  validateField("titleEn");
  validateField("price");
  validateField("cityId");
  validateField("location");
  validateField("descriptionAr");
  validateField("descriptionEn");
  validateField("image");

  return !Object.values(validationErrors).some((error) => error !== "");
};

const handleLocationConfirm = (locationData: any) => {
  if (locationData) {
    const address =
      locationData.address ||
      `${locationData.lat?.toFixed?.(5) || ""}, ${
        locationData.lng?.toFixed?.(5) || ""
      }`;

    if (locationModalTarget.value === "settings") {
      settingsForm.location = address.trim();
    } else {
      adForm.locationData = locationData;
      adForm.location = address.trim();
      validationErrors.location = ""; // Clear error when location is selected
    }
  }
  isLocationModalOpen.value = false;
};

const handleAdSubmit = async () => {
  // Validate all fields
  if (!validateAllFields()) {
    // Scroll to first error
    await nextTick();
    const firstErrorField = Object.keys(validationErrors).find(
      (key) => validationErrors[key as keyof typeof validationErrors]
    );
    if (firstErrorField) {
      const element =
        document.querySelector(`[data-field="${firstErrorField}"]`) ||
        document.querySelector(
          `input[name="${firstErrorField}"], select[name="${firstErrorField}"], textarea[name="${firstErrorField}"]`
        );
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  // Validate that sub-category belongs to selected category only if provided
  if (adForm.subCategoryId && adForm.categoryId) {
    const selectedSubCat = subCategories.value.find(
      (subCat: { label: string; value: string }) =>
        subCat.value === adForm.subCategoryId
    );
    if (!selectedSubCat) {
      toast.add({
        severity: "warn",
        summary: t("profile.toast.warning"),
        detail: "يرجى اختيار قسم فرعي صحيح ينتمي للقسم الرئيسي المختار",
        life: 3000,
      });
      return;
    }
  }

  // Validate location data
  if (
    !adForm.locationData ||
    !adForm.locationData.lat ||
    !adForm.locationData.lng
  ) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى تحديد الموقع على الخريطة",
      life: 3000,
    });
    return;
  }

  isLoadingAd.value = true;

  try {
    // Get authentication token
    const authStore = useAuthStore();
    let token =
      (userStore as any)?.token ||
      (authStore as any)?.authUser?.token ||
      (authStore as any)?.token;

    if (!token && import.meta.client) {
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

    // Create FormData for file upload with correct API field names
    const formData = new FormData();
    formData.append("name", adForm.titleAr);
    formData.append("name[ar]", adForm.titleAr);
    formData.append("name[en]", adForm.titleEn);
    formData.append("category_id", adForm.categoryId);
    if (adForm.subCategoryId) {
      formData.append("sub_category_id", adForm.subCategoryId);
    }
    formData.append("price", adForm.price);
    formData.append("description[ar]", adForm.descriptionAr);
    formData.append("description[en]", adForm.descriptionEn);
    formData.append("country_code", adForm.countryCode);
    formData.append("city_id", adForm.cityId);
    formData.append("lat", adForm.locationData.lat.toString());
    formData.append("lng", adForm.locationData.lng.toString());
    formData.append("map_desc", adForm.mapDesc);

    // Main image - only append if it's a new file (not when editing without changing image)
    if (adForm.image && adForm.image instanceof File && adForm.image !== null) {
      formData.append("image", adForm.image);
    }

    // Append gallery images as attachment[] array (only new files)
    adForm.attachments.forEach((image) => {
      if (image instanceof File) {
        formData.append("attachments[]", image);
      }
    });

    if (selectedAdToEdit.value) {
      // Update existing advert
      const updatedAdvert = await updateAdvert(
        selectedAdToEdit.value,
        formData
      );

      // Update the ad in myAds list and local arrays
      if (updatedAdvert?.id) {
        const selectedCity = cities.value.find(
          (c) => c.value === adForm.cityId
        );
        // Transform the updated advert to match the ad format
        const updatedAdData = {
          id: updatedAdvert.id,
          title:
            adForm.titleAr ||
            updatedAdvert.name_ar ||
            updatedAdvert.name ||
            "عنوان غير متاح",
          image:
            updatedAdvert.image ||
            updatedAdvert.attachment ||
            adImagePreview.value ||
            "",
          rating: updatedAdvert.average_rating || 0,
          ratingsCount: updatedAdvert.ratings_count || 0,
          price: adForm.price || updatedAdvert.price?.toString() || "0",
          location:
            adForm.location ||
            adForm.locationData?.address ||
            updatedAdvert.map_desc ||
            "موقع غير محدد",
          city:
            selectedCity?.label ||
            updatedAdvert.city?.name ||
            updatedAdvert.city ||
            "موقع غير محدد",
          timeAgo: updatedAdvert.date || "منذ وقت",
          categoryId: updatedAdvert.category_id,
          subCategoryId: updatedAdvert.sub_category_id,
          seller: {
            name:
              updatedAdvert.user?.name ||
              user.value?.name ||
              userStore.user?.name ||
              "مستخدم",
            avatar:
              updatedAdvert.user?.avatar ||
              user.value?.avatar ||
              userStore.user?.avatar ||
              "/images/profile-avatar.png",
          },
        };

        // Update in composable
        updateAd(updatedAdvert.id, {
          title: updatedAdData.title,
          price: updatedAdData.price,
          location: updatedAdData.location,
          city: updatedAdData.city,
          image: updatedAdData.image,
        } as Partial<MyAd>);

        // Update in local allAds array - this is critical for the UI to update
        const adIndexInAllAds = allAds.value.findIndex(
          (ad) => ad.id === updatedAdvert.id
        );
        if (adIndexInAllAds > -1) {
          // Use Vue's reactivity by creating a new array reference
          const newAllAds = [...allAds.value];
          newAllAds[adIndexInAllAds] = {
            ...newAllAds[adIndexInAllAds],
            ...updatedAdData,
          };
          allAds.value = newAllAds;
        } else {
          console.warn(
            `Ad with id ${updatedAdvert.id} not found in allAds array. Available IDs:`,
            allAds.value.map((a) => a.id)
          );
        }

        // Update in local filteredAds array - this is what the cards display
        const adIndexInFiltered = filteredAds.value.findIndex(
          (ad) => ad.id === updatedAdvert.id
        );
        if (adIndexInFiltered > -1) {
          // Use Vue's reactivity by creating a new array reference
          const newFilteredAds = [...filteredAds.value];
          newFilteredAds[adIndexInFiltered] = {
            ...newFilteredAds[adIndexInFiltered],
            ...updatedAdData,
          };
          filteredAds.value = newFilteredAds;
        } else {
          console.warn(
            `Ad with id ${updatedAdvert.id} not found in filteredAds array. Available IDs:`,
            filteredAds.value.map((a) => a.id)
          );
        }

        // Show success toast
        toast.add({
          severity: "success",
          summary: t("profile.toast.success"),
          detail:
            "تم تحديث الإعلان بنجاح. سيظهر التحديث في صفحة الخدمات عند إعادة تحميلها.",
          life: 4000,
        });
      } else {
        console.error("Updated advert response missing id:", updatedAdvert);
        toast.add({
          severity: "error",
          summary: t("profile.toast.error"),
          detail: "حدث خطأ أثناء تحديث الإعلان",
          life: 3000,
        });
      }

      // Reset form
      closeAddAdForm();

      // Refresh adverts list to sync with server and show in other pages
      await fetchMyAdverts();
    } else {
      // Create new advert using backend endpoint
      const createResponse = await $fetch<any>(
        "https://backend.wattani-sa.com/api/v1/advert/store",
        {
          method: "POST",
          body: formData,
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      ).catch((error) => {
        console.error("Error creating advert via API:", error);
        throw error;
      });

      const createdAdvert = createResponse?.data || createResponse;

      if (createdAdvert) {
        toast.add({
          severity: "success",
          summary: t("profile.toast.success"),
          detail: "تم إنشاء الإعلان بنجاح",
          life: 3000,
        });

        // Add the new ad to myAds list
        const selectedCity = cities.value.find(
          (c) => c.value === adForm.cityId
        );
        const newAd = {
          id: createdAdvert.id || createdAdvert.data?.id || Date.now(), // Use API response ID or timestamp as fallback
          title: adForm.titleAr,
          image:
            createdAdvert.image ||
            createdAdvert.attachment ||
            adImagePreview.value ||
            "",
          rating: createdAdvert.average_rating || 0, // New ads start with no rating
          price: adForm.price,
          location:
            adForm.location || adForm.locationData?.address || "موقع غير محدد",
          city:
            selectedCity?.label || createdAdvert.city?.name || "موقع غير محدد",
          timeAgo: "الآن",

          seller: {
            name: user.value?.name || userStore.user?.name || "مستخدم",
            avatar:
              user.value?.avatar ||
              userStore.user?.avatar ||
              "/images/profile-avatar.png",
          },
        };

        // Add to shared myAds state
        addAd(newAd);

        // Add to local lists used by filters/search
        allAds.value = [newAd, ...allAds.value];
        filteredAds.value = [newAd, ...filteredAds.value];

        // Reset form
        closeAddAdForm();

        // Refresh my adverts list
        if (activeTab.value === "my-ads") {
          await fetchMyAdverts();
        }
      } else {
        throw new Error("فشل في إنشاء الإعلان");
      }
    }
  } catch (error: any) {
    console.error("Error creating ad:", error);

    // Extract error message from API response
    let errorMessage = "حدث خطأ أثناء إنشاء الإعلان";
    if (error?.data?.msg) {
      errorMessage = error.data.msg;
    } else if (error?.data?.message) {
      errorMessage = error.data.message;
    } else if (error?.message) {
      errorMessage = error.message;
    } else if (typeof error === "string") {
      errorMessage = error;
    }

    // Provide helpful message for category-related errors
    if (
      errorMessage.includes("القسم غير موجود") ||
      errorMessage.includes("غير موجود")
    ) {
      errorMessage =
        "القسم المختار غير موجود. يرجى التأكد من اختيار قسم صحيح من القائمة أو تحديث قائمة الأقسام من قاعدة البيانات.";
    } else if (
      errorMessage.includes("لا ينتمي") ||
      errorMessage.includes("ينتمي")
    ) {
      errorMessage =
        "القسم الفرعي المختار لا ينتمي للقسم الرئيسي. يرجى اختيار قسم فرعي صحيح أو ترك الحقل فارغاً إذا كان اختيارياً.";
    }

    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: errorMessage,
      life: 5000,
    });
  } finally {
    isLoadingAd.value = false;
  }
};

// Following Pagination State
const followingPerPage = ref(15); // Items per page (matching API default)
const followingFirst = ref(0); // First item index
const followingCurrentPage = ref(1); // Current page for API
const isLoadingFollowing = ref(false);
const followingError = ref<string | null>(null);

// Following Users Data
const followingUsers = ref<User[]>([]);
const followingPagination = ref({
  total_items: 0,
  count_items: 0,
  per_page: 15,
  total_pages: 1,
  current_page: 1,
  next_page_url: "",
  perv_page_url: "",
});

// Fetch followers from API
const fetchFollowers = async (page: number = 1) => {
  isLoadingFollowing.value = true;
  followingError.value = null;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      followingError.value = "يرجى تسجيل الدخول لعرض المتابعين.";
      return;
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/users/followers",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        query: {
          page: page,
          per_page: followingPerPage.value,
        },
      }
    );

    if (response?.key === "unauthenticated") {
      followingError.value =
        response?.msg || "يرجى تسجيل الدخول لعرض المتابعين.";
      return;
    }

    if (response && response.key === "success" && response.data) {
      followingUsers.value = response.data.data.map((user: any) => ({
        id: user.id,
        name: user.name || "مستخدم",
        avatar: user.avatar || user.image || "/images/following-avatar2.svg",
      }));
      followingPagination.value = response.data.pagination;
      followingCurrentPage.value = response.data.pagination.current_page;
      followingPerPage.value = response.data.pagination.per_page;
      followingFirst.value =
        (response.data.pagination.current_page - 1) * followingPerPage.value;
    } else {
      throw new Error(response?.msg || "فشل في تحميل المتابعين");
    }
  } catch (err: any) {
    console.error("Error fetching followers:", err);
    followingError.value =
      err?.data?.message ||
      err?.message ||
      err?.data?.msg ||
      "حدث خطأ أثناء تحميل المتابعين. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: followingError.value,
      life: 3000,
    });
  } finally {
    isLoadingFollowing.value = false;
  }
};

// Total following count
const totalFollowing = computed(() => followingPagination.value.total_items);

// Paginated following users (now directly from API)
const paginatedFollowing = computed(() => followingUsers.value);

// Pagination handler
const onFollowingPageChange = async (event: PaginationEvent) => {
  followingFirst.value = event.first;
  followingPerPage.value = event.rows;
  const newPage = Math.floor(event.first / event.rows) + 1;

  // Fetch new page data from API
  if (newPage !== followingCurrentPage.value) {
    await fetchFollowers(newPage);
  }

  // Scroll to top when page changes
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

// Watch activeTab to fetch data when following, ratings, or faq tab is opened
watch(activeTab, (newTab) => {
  if (newTab === "following") {
    fetchFollowers(followingCurrentPage.value || 1);
  } else if (newTab === "ratings") {
    fetchRatings(ratingsCurrentPage.value || 1);
  } else if (newTab === "faq") {
    fetchFAQContent();
  } else if (newTab === "packages" && !hasFetchedPackages.value) {
    fetchPackages();
  } else if (newTab === "subscription" && !hasFetchedSubscriptions.value) {
    fetchSubscriptions();
  } else if (
    newTab === "complaints" &&
    !hasFetchedComplaints.value &&
    !isLoadingComplaints.value
  ) {
    fetchComplaints();
  } else if (newTab === "wallet") {
    loadWalletBalance();
  } else if (newTab === "commission") {
    // Load wallet balance for commission tab to check if user has enough balance
    loadWalletBalance();
  } else if (newTab === "settings") {
    // Fetch countries when settings tab is opened
    fetchCountries();
    // Fetch cities for the settings city selector
    fetchCities();
  } else if (newTab === "my-ads") {
    // Fetch user's adverts from API
    fetchMyAdverts();
    // Fetch categories and cities when my-ads tab is opened
    fetchCategories();
    fetchCities();
    // If a category is already selected, fetch its sub-categories
    if (adForm.categoryId) {
      fetchSubCategories(adForm.categoryId, { keepSelection: true });
    }
    // Reset filters when switching to my-ads tab
    clearAdvertFilters();
  }
});

// Reset OTP when switching settings sub-tabs
watch(settingsSubTab, (newTab) => {
  otpDigits.value = ["", "", "", ""];
  isCodeVerified.value = false;
  hasEnteredNewMobile.value = false;
  isNewCodeVerified.value = false;
  hasSentOldPhoneCode.value = false;
  changeMobileForm.verificationCode = "";
  changeMobileForm.newMobile = "";
  changeMobileForm.countryCode = "+966";

  // Send code to old phone when change-mobile tab is opened
  if (newTab === "change-mobile") {
    // Use nextTick to ensure the component is ready
    nextTick(() => {
      sendOldPhoneCode();
    });
  }
});

// Watch for when first verification section becomes visible
watch(
  () =>
    settingsSubTab.value === "change-mobile" &&
    !isCodeVerified.value &&
    !hasEnteredNewMobile.value,
  (shouldShow) => {
    if (
      shouldShow &&
      !hasSentOldPhoneCode.value &&
      !isSendingOldPhoneCode.value
    ) {
      sendOldPhoneCode();
    }
  },
  { immediate: true }
);

// Unfollow handler
const handleUnfollow = async (userId: number) => {
  if (!confirm("هل أنت متأكد من إلغاء المتابعة؟")) {
    return;
  }

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      return;
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/users/toggle-follow",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          user_id: userId,
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      // Remove from local state immediately for better UX
      const index = followingUsers.value.findIndex(
        (user) => user.id === userId
      );
      if (index !== -1) {
        followingUsers.value.splice(index, 1);
        // Update pagination total
        if (followingPagination.value.total_items > 0) {
          followingPagination.value.total_items--;
        }
      }

      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم إلغاء المتابعة بنجاح",
        life: 3000,
      });

      // Refresh data from API to ensure sync
      await fetchFollowers(followingCurrentPage.value);
    } else {
      throw new Error(response?.msg || "فشل في إلغاء المتابعة");
    }
  } catch (err: any) {
    console.error("Error unfollowing user:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        "حدث خطأ أثناء إلغاء المتابعة. الرجاء المحاولة مرة أخرى.",
      life: 3000,
    });
  }
};

// Consultant packages (fetched from API)
const packages = ref<Package[]>([]);
const isLoadingPackages = ref(false);
const packagesError = ref<string | null>(null);
const hasFetchedPackages = ref(false);

const mapConsultantPackage = (item: any, index: number = 0): Package => {
  const rawFeatures = Array.isArray(item?.features)
    ? item.features
    : (item?.description || item?.details || "")
        .split(/<br\s*\/?>|\r?\n/g)
        .map((feature: string) => feature.replace(/<\/?[^>]+(>|$)/g, "").trim())
        .filter((f: string) => Boolean(f));

  return {
    id: item?.id ?? item?.package_id ?? `pkg-${index + 1}`,
    price: String(
      item?.price ??
        item?.price_after_discount ??
        item?.package_price ??
        item?.amount ??
        0
    ),
    title: item?.title ?? item?.name ?? item?.name_ar ?? "باقات استشارية",
    features: rawFeatures.length
      ? rawFeatures
      : ["لا توجد مميزات متاحة لهذه الباقة"],
  };
};

const fetchPackages = async () => {
  isLoadingPackages.value = true;
  packagesError.value = null;

  try {
    // Try to get auth token (API requires authentication)
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      packagesError.value = "يرجى تسجيل الدخول لعرض الباقات.";
      return;
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/consultant-packages",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response?.key === "unauthenticated") {
      packagesError.value = response?.msg || "يرجى تسجيل الدخول لعرض الباقات.";
      return;
    }

    const apiPackages =
      (Array.isArray(response?.data) && response.data) ||
      (Array.isArray((response?.data as any)?.packages) &&
        (response.data as any).packages) ||
      (Array.isArray((response as any)?.packages) &&
        (response as any).packages) ||
      (Array.isArray(response) && response) ||
      [];

    packages.value = apiPackages.map((pkg: any, index: number) =>
      mapConsultantPackage(pkg, index)
    );
    hasFetchedPackages.value = true;
  } catch (error: any) {
    console.error("Error fetching consultant packages:", error);
    packagesError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "تعذر تحميل الباقات في الوقت الحالي، حاول مرة أخرى لاحقاً.";
  } finally {
    isLoadingPackages.value = false;
  }
};

// Subscription Data (fetched from API)
const subscriptions = ref<Subscription[]>([]);
const isLoadingSubscriptions = ref(false);
const subscriptionsError = ref<string | null>(null);
const hasFetchedSubscriptions = ref(false);

const mapSubscription = (item: any, index: number = 0): Subscription => {
  const rawFeatures = Array.isArray(item?.features)
    ? item.features
    : (item?.description || item?.details || "")
        .split(/<br\s*\/?>|\r?\n/g)
        .map((feature: string) => feature.replace(/<\/?[^>]+(>|$)/g, "").trim())
        .filter((f: string) => Boolean(f));

  return {
    id: item?.id ?? item?.subscription_id ?? `sub-${index + 1}`,
    packageId:
      item?.package_id ??
      item?.packageId ??
      item?.id ??
      item?.subscription_id ??
      `sub-${index + 1}`,
    price: String(
      item?.price ??
        item?.price_after_discount ??
        item?.subscription_price ??
        item?.amount ??
        0
    ),
    title: item?.title ?? item?.name ?? item?.name_ar ?? "اشتراك",
    medalNumber: item?.medalNumber ?? item?.rank ?? item?.order ?? index + 1,
    features: rawFeatures.length
      ? rawFeatures
      : ["لا توجد مميزات متاحة لهذا الاشتراك"],
  };
};

const fetchSubscriptions = async () => {
  isLoadingSubscriptions.value = true;
  subscriptionsError.value = null;

  try {
    // Get token
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    // Fallback to auth store token (matches subscribe flow)
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      subscriptionsError.value = "يرجى تسجيل الدخول لعرض الاشتراكات.";
      return;
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/my-consultant-subscriptions",
      {
        method: "GET",
        params: {
          lang: "ar",
          iso: "SA",
        },
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response?.key === "unauthenticated") {
      subscriptionsError.value =
        response?.msg || "يرجى تسجيل الدخول لعرض الاشتراكات.";
      return;
    }

    const apiSubs =
      (Array.isArray(response?.data) && response.data) ||
      (Array.isArray((response?.data as any)?.data) &&
        (response.data as any).data) ||
      (Array.isArray((response?.data as any)?.subscriptions) &&
        (response.data as any).subscriptions) ||
      (Array.isArray((response?.data as any)?.data?.subscriptions) &&
        (response.data as any).data.subscriptions) ||
      (Array.isArray((response as any)?.subscriptions) &&
        (response as any).subscriptions) ||
      (Array.isArray(response) && response) ||
      [];

    subscriptions.value = apiSubs.map((sub: any, index: number) =>
      mapSubscription(sub, index)
    );
    hasFetchedSubscriptions.value = true;
  } catch (error: any) {
    console.error("Error fetching consultant subscriptions:", error);
    subscriptionsError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "تعذر تحميل الاشتراكات حالياً، حاول مرة أخرى لاحقاً.";
  } finally {
    isLoadingSubscriptions.value = false;
  }
};

// Complaints Data
const complaints = ref<Complaint[]>([]);

// Total complaints count
const totalComplaints = computed(() => complaints.value.length);

// Paginated complaints
const paginatedComplaints = computed(() => {
  const start = complaintsFirst.value;
  const end = start + complaintsPerPage.value;
  return complaints.value.slice(start, end);
});

// Pagination handler
const onComplaintsPageChange = (event: PaginationEvent) => {
  complaintsFirst.value = event.first;
  complaintsPerPage.value = event.rows;
  // Scroll to top when page changes
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

// Fetch complaints from API
const fetchComplaints = async () => {
  isLoadingComplaints.value = true;
  complaintsError.value = null;

  try {
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      complaintsError.value = "يرجى تسجيل الدخول لعرض الشكاوى.";
      return;
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/complaints",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response?.key === "unauthenticated") {
      complaintsError.value =
        response?.msg || "يرجى تسجيل الدخول لعرض الشكاوى.";
      return;
    }

    if (response && response.key === "success" && response.data) {
      // API structure: response.data.complaints.data
      const complaintsData =
        (response.data as any)?.complaints?.data ||
        (Array.isArray((response.data as any)?.data)
          ? (response.data as any).data
          : []) ||
        (Array.isArray(response.data) ? response.data : []);

      // Map API response to complaint structure
      const mappedComplaints = complaintsData.map((item: any) => ({
        id: item.id || 0,
        number: item.complaint_num || item.number || item.id?.toString() || "",
        date: item.created_at || item.date || "",
        address: item.address || item.location || "",
        status:
          item.status?.title ||
          (typeof item.status === "string" ? item.status : "جديدة"),
        description: item.message || item.description || "",
        subject: item.subject || "",
        admin_message: item.admin_message || "",
      }));

      // Sort by ID descending (newest first) to show latest complaints at the top
      complaints.value = mappedComplaints.sort(
        (a: Complaint, b: Complaint) => b.id - a.id
      );
      hasFetchedComplaints.value = true;
    } else {
      throw new Error(response?.msg || "فشل في تحميل الشكاوى");
    }
  } catch (error: any) {
    console.error("Error fetching complaints:", error);
    complaintsError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "حدث خطأ أثناء تحميل الشكاوى. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: complaintsError.value,
      life: 3000,
    });
  } finally {
    isLoadingComplaints.value = false;
  }
};

// Fetch complaint details from API
const fetchComplaintDetails = async (complaintId: number) => {
  isLoadingComplaintDetails.value = true;
  complaintDetailsError.value = null;

  try {
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      complaintDetailsError.value = "يرجى تسجيل الدخول لعرض تفاصيل الشكوى.";
      return;
    }

    const response = await $fetch<ApiResponse<any>>(
      `https://backend.wattani-sa.com/api/v1/complaint/${complaintId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response?.key === "unauthenticated") {
      complaintDetailsError.value =
        response?.msg || "يرجى تسجيل الدخول لعرض تفاصيل الشكوى.";
      return;
    }

    if (response && response.key === "success" && response.data) {
      // Map API response to complaint structure
      const complaintData = response.data;
      selectedComplaint.value = {
        id: complaintData.id || complaintId,
        number:
          complaintData.complaint_num ||
          complaintData.number ||
          complaintData.id?.toString() ||
          "",
        date: complaintData.created_at || complaintData.date || "",
        address: complaintData.address || complaintData.location || "",
        status:
          complaintData.status?.title ||
          (typeof complaintData.status === "string"
            ? complaintData.status
            : "جديدة"),
        description: complaintData.message || complaintData.description || "",
        subject: complaintData.subject || "",
        admin_message: complaintData.admin_message || "",
      };

      // Scroll to top when viewing details
      if (import.meta.client) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      throw new Error(response?.msg || "فشل في تحميل تفاصيل الشكوى");
    }
  } catch (error: any) {
    console.error("Error fetching complaint details:", error);
    complaintDetailsError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "حدث خطأ أثناء تحميل تفاصيل الشكوى. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: complaintDetailsError.value,
      life: 3000,
    });
  } finally {
    isLoadingComplaintDetails.value = false;
  }
};

// View complaint details
const viewComplaintDetails = (complaintId: number) => {
  // Fetch details from API
  fetchComplaintDetails(complaintId);
};

// Handle new complaint form submission
const handleNewComplaintSubmit = async () => {
  if (!newComplaintForm.title.trim() || !newComplaintForm.message.trim()) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى ملء جميع الحقول المطلوبة",
      life: 3000,
    });
    return;
  }

  try {
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      toast.add({
        severity: "warn",
        summary: "تنبيه",
        detail: "يرجى تسجيل الدخول قبل إرسال الشكوى",
        life: 3000,
      });
      return;
    }

    // Make API call to submit complaint
    // Create FormData for form-data request
    const formData = new FormData();
    formData.append("subject", newComplaintForm.title);
    formData.append("complaint", newComplaintForm.message);
    formData.append("lang", "ar");
    formData.append("iso", "SA");

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/new-complaint",
      {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      }
    );

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم إرسال الشكوى بنجاح",
        life: 3000,
      });

      // Reset form
      newComplaintForm.title = "";
      newComplaintForm.message = "";
      isShowingNewComplaintForm.value = false;

      // Refresh complaints list - reset flag and pagination to force refresh
      // Add a small delay to ensure API has processed the new complaint
      hasFetchedComplaints.value = false;
      complaintsFirst.value = 0; // Reset to first page

      // Wait a moment for the API to process, then fetch
      await new Promise((resolve) => setTimeout(resolve, 500));
      await fetchComplaints();
    } else {
      throw new Error(
        response?.msg || t("profile.errors.send_complaint_failed")
      );
    }
  } catch (error: any) {
    console.error("Error submitting complaint:", error);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        error?.data?.msg ||
        error?.message ||
        t("profile.errors.send_complaint_error"),
      life: 3000,
    });
  }
};

// Get status class for styling
const getStatusClass = (status: string) => {
  const statusClasses: Record<string, string> = {
    جديدة: "bg-orange-100 text-orange-800",
    "جاري المعالجة": "bg-yellow-100 text-yellow-800",
    منتهية: "bg-green-100 text-green-800",
  };
  return statusClasses[status] || "bg-gray-100 text-gray-800";
};

const setActiveTab = (tab: string) => {
  activeTab.value = tab;
  // Reset selected complaint when switching tabs
  selectedComplaint.value = null;
  // Reset settings sub-tab when switching away from settings
  if (tab !== "settings") {
    settingsSubTab.value = "personal-info";
  }
  // Close mobile menu on small screens after selecting a tab
  if (import.meta.client && window.innerWidth < 1024) {
    isMobileMenuOpen.value = false;
  }
};

const form = reactive({
  clientName: "",
  mobileNumber: "",
  email: "",
  city: "",
  location: "",
  avatar: "",
});

// Profile loading state
const isLoadingProfile = ref(false);

// Function to load user data into form
const loadUserDataToForm = () => {
  const authStore = useAuthStore();

  // Try to hydrate from any available source so first render has data
  let storedUser: any = null;
  if (import.meta.client) {
    try {
      const raw = localStorage.getItem("user");
      storedUser = raw ? JSON.parse(raw) : null;
    } catch (e) {
      storedUser = null;
    }
  }

  // Priority: pinia auth store -> useAuth composable -> user store -> localStorage
  let userData =
    (authStore.authUser as any) ||
    user.value ||
    userStore.user ||
    storedUser ||
    {};

  // If userData has nested structure (e.g., userData.user or userData.data), extract it
  if (userData && typeof userData === "object") {
    if (userData.user && typeof userData.user === "object") {
      userData = { ...userData, ...userData.user };
    }
    if (userData.data && typeof userData.data === "object") {
      userData = { ...userData, ...userData.data };
    }
  }

  form.clientName = userData.name || userData.username || "";
  form.mobileNumber = userData.phone || userData.mobile || "";
  form.email = userData.email || "";
  // City can be an object {id, name} or a string
  if (userData.city && typeof userData.city === "object") {
    form.city = userData.city.id?.toString() || userData.city.name || "";
    userCityName.value = userData.city.name || userData.city.title || "";
  } else {
    // Convert city_id to string if it's a number, otherwise use as is
    // Priority: city_id (as string) > city (convert to string if number) > city_name > cityName
    let cityValue = "";
    if (userData.city_id) {
      cityValue = userData.city_id.toString();
    } else if (userData.city !== undefined && userData.city !== null) {
      cityValue =
        typeof userData.city === "number"
          ? userData.city.toString()
          : userData.city;
    } else if (userData.city_name) {
      cityValue = userData.city_name;
    } else if (userData.cityName) {
      cityValue = userData.cityName;
    }
    form.city = cityValue;
    userCityName.value =
      userData.city_name ||
      userData.cityName ||
      (typeof userData.city === "string" ? userData.city : "") ||
      "";
  }
  // Location is map_desc in the API response
  form.location =
    userData.map_desc ||
    userData.location ||
    userData.mapDesc ||
    userData.address ||
    "";
  form.avatar =
    userData.avatar ||
    userData.image ||
    userData.profile_picture ||
    "/images/profile-avatar.png";

  // Also load data into settingsForm
  settingsForm.clientName = userData.name || userData.username || "";
  settingsForm.email = userData.email || "";
  settingsForm.phone = userData.phone || userData.mobile || "";
  // City can be an object {id, name} or a string
  if (userData.city && typeof userData.city === "object") {
    settingsForm.city =
      userData.city.id?.toString() || userData.city.name || "";
    userCityName.value = userData.city.name || userData.city.title || "";
  } else {
    // Convert city_id to string if it's a number, otherwise use as is
    // Priority: city_id (as string) > city (convert to string if number) > city_name > cityName
    let cityValue = "";
    if (userData.city_id) {
      cityValue = userData.city_id.toString();
    } else if (userData.city !== undefined && userData.city !== null) {
      cityValue =
        typeof userData.city === "number"
          ? userData.city.toString()
          : userData.city;
    } else if (userData.city_name) {
      cityValue = userData.city_name;
    } else if (userData.cityName) {
      cityValue = userData.cityName;
    }
    settingsForm.city = cityValue;
    userCityName.value =
      userData.city_name ||
      userData.cityName ||
      (typeof userData.city === "string" ? userData.city : "") ||
      "";
  }
  // Location is map_desc in the API response
  settingsForm.location =
    userData.map_desc ||
    userData.location ||
    userData.mapDesc ||
    userData.address ||
    "";
  settingsForm.avatar =
    userData.avatar ||
    userData.image ||
    userData.profile_picture ||
    "/images/profile-avatar.png";
  settingsAvatarPreview.value = settingsForm.avatar;

  // Reconcile city selection after loading data (if cities are already loaded)
  reconcileSettingsCitySelection();
};

// Fetch user profile from API - primary data source
const fetchUserProfile = async () => {
  try {
    isLoadingProfile.value = true;
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      isLoadingProfile.value = false;
      return;
    }

    // Fetch user profile from API
    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/profile",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response && response.key === "success" && response.data) {
      // Extract user data - handle different possible structures
      let profileData = response.data;
      if (profileData.user && typeof profileData.user === "object") {
        profileData = { ...profileData, ...profileData.user };
      }
      if (profileData.data && typeof profileData.data === "object") {
        profileData = { ...profileData, ...profileData.data };
      }

      // Update authStore with complete profile data
      const authStore = useAuthStore();
      authStore.updateUserData(profileData);

      // Also update user.value with complete data for persistence
      if (user.value) {
        login({ ...user.value, ...profileData });
      } else {
        login(profileData);
      }

      // Load form with fresh API data
      loadUserDataToForm();
    } else {
      // If API fails, still try to load from stored data
      loadUserDataToForm();
    }
  } catch (error: any) {
    console.error("Error fetching user profile:", error);
    // If API fails, still try to load from stored data
    loadUserDataToForm();
  } finally {
    isLoadingProfile.value = false;
  }
};

// Fetch countries from API
const fetchCountries = async () => {
  if (countries.value.length > 0) {
    return; // Already fetched
  }

  try {
    isLoadingCountries.value = true;
    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/countries",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    if (response && response.key === "success" && response.data) {
      countries.value = response.data;
      // Set default country if not set
      if (!settingsForm.countryId && countries.value.length > 0) {
        const saudiArabia =
          countries.value.find((c) => c.iso === "SA") || countries.value[0];
        if (saudiArabia) {
          settingsForm.countryId = saudiArabia.id;
          settingsForm.countryCode = `+${saudiArabia.country_code}`;
        }
      }
    }
  } catch (error: any) {
    console.error("Error fetching countries:", error);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: "فشل في جلب قائمة الدول",
      life: 3000,
    });
  } finally {
    isLoadingCountries.value = false;
  }
};

// Get selected country data
const selectedCountry = computed(() => {
  return (
    countries.value.find((c) => c.id === settingsForm.countryId) ||
    countries.value.find((c) => c.iso === "SA") ||
    countries.value[0]
  );
});

// Load user data from auth on mount
onMounted(() => {
  // Check if tab query parameter exists and set active tab
  if (route.query.tab && typeof route.query.tab === "string") {
    activeTab.value = route.query.tab;
  }

  // Fetch user's adverts from API if on my-ads tab
  if (activeTab.value === "my-ads") {
    fetchMyAdverts();
  }

  // Wait for auth hydration from localStorage (useAuth uses nextTick)
  nextTick(() => {
    const authStore = useAuthStore();
    // Check both user.value and localStorage for authentication
    const storedUser =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    const hasUser =
      user.value ||
      storedUser ||
      authStore.authUser ||
      authStore.token ||
      userStore.token;

    // Only redirect if truly not authenticated (after hydration check)
    if (!hasUser) {
      navigateTo("/login");
      return;
    }

    // First load from stored data as fallback (for immediate display)
    loadUserDataToForm();
    // If cities are already loaded, try to align the selection immediately
    reconcileSettingsCitySelection();

    // Then fetch complete profile from API (primary data source)
    // This will update all fields including city and location
    if (import.meta.client) {
      fetchUserProfile();
      // Fetch cities so the stored city id can render the matching option
      fetchCities();
    }
  });
});

// Cleanup event listener on unmount
onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener("click", handleClickOutside);
  }
});

// Watch for changes in authStore.authUser and user.value to update form when data changes
watch(
  () => {
    const authStore = useAuthStore();
    return {
      authUser: authStore.authUser,
      user: user.value,
    };
  },
  () => {
    if (user.value) {
      loadUserDataToForm();
    }
  },
  { deep: true, immediate: false }
);

const settingsForm = reactive({
  clientName: "",
  email: "",
  phone: "",
  city: "",
  location: "",
  avatar: "",
  countryCode: "+966",
  countryId: 1,
});

const settingsAvatarInput = ref<HTMLInputElement | null>(null);
const settingsAvatarPreview = ref<string>("");

// Countries state
const countries = ref<
  Array<{
    id: number;
    name: string;
    country_code: string;
    iso: string;
    image: string;
  }>
>([]);
const isLoadingCountries = ref(false);
const isCountryDropdownOpen = ref(false);
const countrySearchQuery = ref("");

// Filtered countries based on search
const filteredCountries = computed(() => {
  if (!countrySearchQuery.value.trim()) {
    return countries.value;
  }
  const query = countrySearchQuery.value.toLowerCase().trim();
  return countries.value.filter(
    (country) =>
      country.name.toLowerCase().includes(query) ||
      country.country_code.includes(query) ||
      country.iso.toLowerCase().includes(query)
  );
});

// Handle click outside to close country dropdown
const handleClickOutside = (event: MouseEvent) => {
  if (isCountryDropdownOpen.value) {
    const target = event.target as HTMLElement;
    const countrySelector = target.closest("[data-country-selector]");
    if (!countrySelector) {
      isCountryDropdownOpen.value = false;
      countrySearchQuery.value = "";
    }
  }
};

// Watch for dropdown state changes to add/remove event listener
watch(isCountryDropdownOpen, (isOpen) => {
  if (import.meta.client) {
    if (isOpen) {
      nextTick(() => {
        document.addEventListener("click", handleClickOutside);
      });
    } else {
      document.removeEventListener("click", handleClickOutside);
    }
  }
});

const changeMobileForm = reactive({
  currentMobile: "",
  newMobile: "",
  verificationCode: "",
  countryCode: "+966",
});

// OTP Verification State
const otpDigits = ref<string[]>(["", "", "", ""]);
const otpInputs = ref<HTMLElement[]>([]);
const isCodeVerified = ref(false);
const hasEnteredNewMobile = ref(false);
const isNewCodeVerified = ref(false);
const isSendingOldPhoneCode = ref(false);
const hasSentOldPhoneCode = ref(false);
const isVerifyingOldPhoneCode = ref(false);
const isSendingNewPhoneCode = ref(false);
const isVerifyingNewPhoneCode = ref(false);

// Auto-focus first OTP input when code is sent
watch([hasSentOldPhoneCode, isSendingOldPhoneCode], ([hasSent, isSending]) => {
  if (hasSent && !isSending) {
    nextTick(() => {
      // Always focus index 0 (appears on right due to flex-row-reverse)
      otpInputs.value[0]?.focus();
    });
  }
});

// Auto-focus first OTP input for new phone verification
watch(
  [hasEnteredNewMobile, isSendingNewPhoneCode],
  ([hasEntered, isSending]) => {
    if (hasEntered && !isSending) {
      nextTick(() => {
        // Always focus index 0 (appears on right due to flex-row-reverse)
        otpInputs.value[0]?.focus();
      });
    }
  }
);

const changePasswordForm = reactive({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

// Keep a readable city name from the user profile to map back to API ids
const userCityName = ref("");

const aboutContent = ref("");
const isLoadingAbout = ref(false);
const aboutError = ref(null);
const hasFetchedAbout = ref(false);
const termsContent = ref("");
const isLoadingTerms = ref(false);
const termsError = ref(null);
const hasFetchedTerms = ref(false);
const privacyContent = ref("");
const isLoadingPrivacy = ref(false);
const privacyError = ref(null);
const hasFetchedPrivacy = ref(false);

const joinConsultantForm = ref({
  consultationCost: "",
});

const cvFileName = ref("");
const proofFileName = ref("");
const cvFile = ref<File | null>(null);
const proofFile = ref<File | null>(null);
const isSubmittingConsultant = ref(false);

const getTabTitle = (): string => {
  const tabMap: Record<string, string> = {
    profile: "profile.tabs.profile",
    settings: "profile.tabs.settings",
    wallet: "profile.tabs.wallet",
    "my-ads": "profile.tabs.my_ads",
    ratings: "profile.tabs.ratings",
    following: "profile.tabs.following",
    commission: "profile.tabs.commission",
    packages: "profile.tabs.packages",
    subscription: "profile.tabs.subscription",
    faq: "profile.tabs.faq",
    content: "profile.tabs.content",
    "join-consultant": "profile.tabs.join_consultant",
    "contact-us": "profile.tabs.contact_us",
  };
  const tabKey = tabMap[activeTab.value] || "profile.tabs.profile";
  return t(tabKey);
};

const handleProfileAvatarChange = (file: File | undefined) => {
  if (file) {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: t("profile.validation.select_image"),
        life: 3000,
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "حجم الصورة يجب أن يكون أقل من 5 ميجابايت",
        life: 3000,
      });
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      form.avatar = (e.target?.result as string) || "";
    };
    reader.readAsDataURL(file);
  }
};

const handleMobileNumberInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  // Remove all non-numeric characters
  form.mobileNumber = target.value.replace(/\D/g, "");
};

const handleNewMobileInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  // Remove all non-numeric characters
  changeMobileForm.newMobile = target.value.replace(/\D/g, "");
};

// OTP Input Handlers
const handleOtpInput = (index: number, event: Event) => {
  const target = event.target as HTMLInputElement;
  const value = target.value.replace(/\D/g, ""); // Only allow digits
  if (value) {
    otpDigits.value[index] = value.slice(-1); // Only take the last character

    // Always move to next input (LTR behavior)
    if (index < 3 && otpInputs.value[index + 1]) {
      otpInputs.value[index + 1]?.focus();
    }
  } else {
    otpDigits.value[index] = "";
  }
};

const handleOtpKeydown = (index: number, event: KeyboardEvent) => {
  // Handle backspace - move to previous input (LTR behavior)
  if (event.key === "Backspace" && !otpDigits.value[index]) {
    if (index > 0 && otpInputs.value[index - 1]) {
      otpInputs.value[index - 1]?.focus();
    }
  }

  // Handle arrow keys - LTR behavior
  if (event.key === "ArrowLeft") {
    // Left arrow moves to previous input
    if (index > 0 && otpInputs.value[index - 1]) {
      otpInputs.value[index - 1]?.focus();
    }
  }

  if (event.key === "ArrowRight") {
    // Right arrow moves to next input
    if (index < 3 && otpInputs.value[index + 1]) {
      otpInputs.value[index + 1]?.focus();
    }
  }
};

const handleOtpPaste = (event: ClipboardEvent) => {
  event.preventDefault();
  const clipboardData = event.clipboardData || (window as any).clipboardData;
  if (!clipboardData) return;
  const pastedData = clipboardData
    .getData("text")
    .replace(/\D/g, "")
    .slice(0, 4);
  pastedData.split("").forEach((digit: string, index: number) => {
    if (index < 4) {
      otpDigits.value[index] = digit;
    }
  });
  // Focus the last filled input or the last input
  const lastIndex = Math.min(pastedData.length - 1, 3);
  otpInputs.value[lastIndex]?.focus();
};

// Send verification code to old phone
const sendOldPhoneCode = async () => {
  if (hasSentOldPhoneCode.value || isSendingOldPhoneCode.value) {
    return; // Already sent or currently sending
  }

  isSendingOldPhoneCode.value = true;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      isSendingOldPhoneCode.value = false;
      return;
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/old-phone-send-code",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      hasSentOldPhoneCode.value = true;
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || t("profile.success.verification_code_sent"),
        life: 3000,
      });
    } else {
      throw new Error(response?.msg || t("profile.errors.enter_mobile"));
    }
  } catch (err: any) {
    console.error("Error sending old phone code:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        t("profile.errors.enter_mobile"),
      life: 3000,
    });
  } finally {
    isSendingOldPhoneCode.value = false;
  }
};

const handleVerifyCode = async () => {
  const code = otpDigits.value.join("");
  if (code.length !== 4) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: t("profile.validation.verification_code_length"),
      life: 3000,
    });
    return;
  }

  isVerifyingOldPhoneCode.value = true;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      isVerifyingOldPhoneCode.value = false;
      return;
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/old-phone-check-code",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          code: code,
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      // Store the verification code
      changeMobileForm.verificationCode = code;

      // Mark as verified only after successful API response
      isCodeVerified.value = true;

      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم التحقق من الكود بنجاح",
        life: 3000,
      });
    } else {
      throw new Error(response?.msg || "رمز التحقق غير صحيح");
    }
  } catch (err) {
    console.error("Error verifying old phone code:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        "رمز التحقق غير صحيح. الرجاء المحاولة مرة أخرى.",
      life: 3000,
    });
  } finally {
    isVerifyingOldPhoneCode.value = false;
  }
};

const handleNextStep = async () => {
  if (!changeMobileForm.newMobile.trim()) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: t("profile.errors.enter_mobile"),
      life: 3000,
    });
    return;
  }

  // Validate mobile number format (should be 9 digits for Saudi Arabia)
  const mobileNumber = changeMobileForm.newMobile.replace(/\D/g, "");
  if (mobileNumber.length !== 9) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: t("profile.validation.valid_mobile"),
      life: 3000,
    });
    return;
  }

  isSendingNewPhoneCode.value = true;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      isSendingNewPhoneCode.value = false;
      return;
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/change-phone-send-code",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          phone: mobileNumber,
          country_code: changeMobileForm.countryCode.replace("+", ""),
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      // Mark that we've entered the new mobile number
      hasEnteredNewMobile.value = true;

      // Reset OTP for new verification
      otpDigits.value = ["", "", "", ""];

      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم إرسال رمز التحقق إلى الرقم الجديد",
        life: 3000,
      });
    } else {
      throw new Error(response?.msg || t("profile.errors.enter_mobile"));
    }
  } catch (err) {
    console.error("Error sending new phone code:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        t("profile.errors.enter_mobile"),
      life: 3000,
    });
  } finally {
    isSendingNewPhoneCode.value = false;
  }
};

const handleVerifyNewCode = async () => {
  const code = otpDigits.value.join("");
  if (code.length !== 4) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: t("profile.validation.verification_code_length"),
      life: 3000,
    });
    return;
  }

  isVerifyingNewPhoneCode.value = true;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      isVerifyingNewPhoneCode.value = false;
      return;
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/change-phone-check-code",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          code: code,
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      // Store the new verification code
      changeMobileForm.verificationCode = code;

      // Mark as verified only after successful API response
      isNewCodeVerified.value = true;

      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail:
          response.msg || t("profile.success.code_verified_mobile_changed"),
        life: 3000,
      });

      // Navigate to personal-info section after successful verification
      setTimeout(() => {
        // Reset all states
        otpDigits.value = ["", "", "", ""];
        isCodeVerified.value = false;
        hasEnteredNewMobile.value = false;
        isNewCodeVerified.value = false;
        changeMobileForm.newMobile = "";
        changeMobileForm.verificationCode = "";

        // Navigate to personal-info section
        settingsSubTab.value = "personal-info";
      }, 2000);
    } else {
      throw new Error(response?.msg || "رمز التحقق غير صحيح");
    }
  } catch (err) {
    console.error("Error verifying new phone code:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        "رمز التحقق غير صحيح. الرجاء المحاولة مرة أخرى.",
      life: 3000,
    });
  } finally {
    isVerifyingNewPhoneCode.value = false;
  }
};

const handleSubmit = () => {
  // Update user data in auth
  if (user.value) {
    const updatedUser = {
      ...user.value,
      name: form.clientName,
      phone: form.mobileNumber,
      email: form.email,
      city: form.city,
      location: form.location,
      avatar: form.avatar,
    };

    login(updatedUser);

    // Show success message
    toast.add({
      severity: "success",
      summary: "تم التحديث",
      detail: "تم تحديث البيانات بنجاح",
      life: 3000,
    });
  }
};

// Handle settings avatar change
const settingsAvatarFile = ref<File | null>(null);
const handleSettingsAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: t("profile.validation.select_image"),
        life: 3000,
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "حجم الصورة يجب أن يكون أقل من 5 ميجابايت",
        life: 3000,
      });
      return;
    }

    settingsAvatarFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        settingsAvatarPreview.value = e.target.result as string;
        // Also update the form avatar so it shows immediately
        settingsForm.avatar = settingsAvatarPreview.value;
      }
    };
    reader.readAsDataURL(file);
  }
};

// Handle settings form submission
const isUpdatingProfile = ref(false);
const handleSettingsSubmit = async () => {
  if (
    !settingsForm.clientName.trim() ||
    !settingsForm.email.trim() ||
    !settingsForm.city.trim()
  ) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى ملء جميع الحقول المطلوبة",
      life: 3000,
    });
    return;
  }

  if (isUpdatingProfile.value) return;
  isUpdatingProfile.value = true;

  try {
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      isUpdatingProfile.value = false;
      return;
    }

    // Create FormData for the update request
    const formData = new FormData();
    formData.append("name", settingsForm.clientName.trim());
    formData.append("email", settingsForm.email.trim());
    formData.append("phone", settingsForm.phone.trim());
    formData.append("city", settingsForm.city.trim());
    formData.append("city_id", settingsForm.city.trim());
    formData.append("location", settingsForm.location || "");
    formData.append("map_desc", settingsForm.location || "");
    formData.append("lang", "ar");
    formData.append("iso", "SA");

    // Add avatar file if selected
    if (settingsAvatarFile.value) {
      formData.append("avatar", settingsAvatarFile.value);
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/update-profile?_method=put",
      {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          // Don't set Content-Type for FormData, browser will set it automatically
        },
        body: formData,
      }
    );

    if (response && response.key === "success") {
      // Update user data in stores
      const authStore = useAuthStore();
      const updatedUserData = {
        ...user.value,
        name: settingsForm.clientName,
        email: settingsForm.email,
        phone: settingsForm.phone,
        city: settingsForm.city,
        location: settingsForm.location,
        map_desc: settingsForm.location,
        avatar:
          response.data?.avatar ||
          settingsForm.avatar ||
          settingsAvatarPreview.value ||
          user.value?.avatar,
      };

      // Update authStore
      authStore.updateUserData(updatedUserData);

      // Update user.value (localStorage) - this will update navbar
      login(updatedUserData);

      // Reload profile data to get latest from API
      await fetchUserProfile();

      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || t("profile.success.personal_info_updated"),
        life: 3000,
      });

      // Reset avatar file
      settingsAvatarFile.value = null;
    } else {
      throw new Error(response?.msg || "فشل في تحديث البيانات");
    }
  } catch (error: any) {
    console.error("Error updating profile:", error);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (error as any)?.data?.msg ||
        (error as any)?.data?.message ||
        (error as any)?.message ||
        "حدث خطأ أثناء تحديث البيانات. الرجاء المحاولة مرة أخرى.",
      life: 3000,
    });
  } finally {
    isUpdatingProfile.value = false;
  }
};

const handleChangePasswordSubmit = async () => {
  if (
    changePasswordForm.currentPassword.length === 0 ||
    changePasswordForm.newPassword.length === 0 ||
    changePasswordForm.confirmPassword.length === 0
  ) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى ملء جميع الحقول المطلوبة",
      life: 3000,
    });
    return;
  }

  if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "كلمة المرور الجديدة وتأكيدها غير متطابقين",
      life: 3000,
    });
    return;
  }

  // الطول فقط (من غير أي شروط تانية)
  if (changePasswordForm.newPassword.length < 8) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: t("profile.validation.password_min_length"),
      life: 3000,
    });
    return;
  }

  // Get token from multiple sources
  let token = userStore.token || user.value?.token || user.value?.access_token;

  // If no token found, try to get from localStorage
  if (!token && import.meta.client) {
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

  // If still no token, try authStore
  if (!token) {
    const authStore = useAuthStore();
    if (
      authStore.authUser &&
      typeof authStore.authUser === "object" &&
      "token" in authStore.authUser
    ) {
      token = (authStore.authUser as any).token;
    } else if (authStore.token) {
      token = authStore.token;
    }
  }

  if (!token) {
    toast.add({
      severity: "warn",
      summary: "تنبيه",
      detail: t("profile.errors.login_required_password"),
      life: 3000,
    });
    return;
  }

  // Show loading state
  isChangingPassword.value = true;

  try {
    // Create form data
    const formData = new FormData();
    formData.append("old_password", changePasswordForm.currentPassword);
    formData.append("password", changePasswordForm.newPassword);
    formData.append(
      "password_confirmation",
      changePasswordForm.confirmPassword
    );

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/update-passward",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // Let the browser set the Content-Type with the boundary
        },
        body: formData,
      }
    );

    // Check if response indicates success
    if (response && response.key === "success") {
      // Reset form after successful submission
      changePasswordForm.currentPassword = "";
      changePasswordForm.newPassword = "";
      changePasswordForm.confirmPassword = "";
      // Reset password visibility
      showCurrentPassword.value = false;
      showNewPassword.value = false;
      showConfirmPassword.value = false;

      // Show success message
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || t("profile.success.password_changed"),
        life: 3000,
      });

      // Navigate to personal-info section after successful password change
      setTimeout(() => {
        settingsSubTab.value = "personal-info";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 2000);
    } else {
      throw new Error(
        response?.msg || t("profile.errors.change_password_failed")
      );
    }
  } catch (error: any) {
    console.error("Error changing password:", error);
    const errorMessage =
      error?.data?.message ||
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      t("profile.errors.change_password_error");

    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: errorMessage,
      life: 3000,
    });
  } finally {
    isChangingPassword.value = false;
  }
};

const handlePackageSubscribe = (packageItem: Package) => {
  selectedPackage.value = packageItem;
  openPackagePaymentModal();
};

const openPackagePaymentModal = () => {
  isPackagePaymentModalOpen.value = true;
};

const handlePackagePaymentConfirm = async (paymentMethod: PaymentMethod) => {
  if (!selectedPackage.value) {
    return;
  }

  const packageId = (selectedPackage.value as any)?.id;
  if (!packageId) {
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: "معرف الباقة غير موجود",
      life: 3000,
    });
    return;
  }

  isSubscribingPackage.value = true;
  selectedPackagePaymentMethod.value =
    typeof paymentMethod === "string" ? paymentMethod : paymentMethod;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      return;
    }

    // Map UI selections to API numeric codes (wallet=2, electronic/online=4)
    const methodId =
      typeof paymentMethod === "object" ? paymentMethod.id : paymentMethod;
    const paymentCode =
      methodId === "wallet" || methodId === 2 || methodId === "2" ? 2 : 4;

    // Backend accepts form-data; keep it minimal with the key it expects
    const body = new FormData();
    body.append("payment_methods", paymentCode.toString());
    body.append("lang", "ar");
    body.append("iso", "SA");

    const response = await $fetch<ApiResponse>(
      `https://backend.wattani-sa.com/api/v1/consultant-packages/${packageId}/subscribe-with-payment`,
      {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body,
      }
    );

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم الاشتراك في الباقة بنجاح",
        life: 3000,
      });

      commissionAmount.value = "";
      calculatedFee.value = null;

      // Close package payment modal
      isPackagePaymentModalOpen.value = false;
      selectedPackagePaymentMethod.value = "wallet";
      selectedPackage.value = null;

      // Refresh packages list to show updated subscription status
      if (hasFetchedPackages.value) {
        await fetchPackages();
      }

      // Always refresh subscriptions list so new purchase appears immediately
      hasFetchedSubscriptions.value = false;
      await fetchSubscriptions();

      // Open success modal after a delay
      setTimeout(() => {
        isSuccessModalOpen.value = true;
      }, 200);
    } else {
      throw new Error(response?.msg || "فشل في الاشتراك في الباقة");
    }
  } catch (err) {
    console.error("Error subscribing to package:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        "حدث خطأ أثناء الاشتراك في الباقة. الرجاء المحاولة مرة أخرى.",
      life: 3000,
    });
  } finally {
    isSubscribingPackage.value = false;
  }
};

const handleRenewSubscription = (subscription: Subscription) => {
  // Open the package payment modal with the subscription data
  // Use packageId if available, otherwise fall back to id
  const packageId = (subscription as any).packageId || subscription.id;

  if (!packageId) {
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: "معرف الباقة غير موجود",
      life: 3000,
    });
    return;
  }

  selectedPackage.value = {
    id: packageId,
    price: subscription.price,
    title: subscription.title,
    features: subscription.features,
  } as Package;
  openPackagePaymentModal();
};

const fetchAboutContent = async () => {
  isLoadingAbout.value = true;
  aboutError.value = null;
  try {
    const response = await $fetch<ApiResponse<string>>(
      "https://backend.wattani-sa.com/api/v1/about",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );

    if (response && response.key === "success" && response.data) {
      aboutContent.value = response.data;
      hasFetchedAbout.value = true;
    } else {
      throw new Error(response?.msg || "فشل في تحميل صفحة من نحن");
    }
  } catch (error) {
    console.error("Error fetching about content:", error);
    aboutError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "حدث خطأ أثناء تحميل صفحة من نحن. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: aboutError.value,
      life: 3000,
    });
  } finally {
    isLoadingAbout.value = false;
  }
};

const fetchTermsContent = async () => {
  isLoadingTerms.value = true;
  termsError.value = null;
  try {
    const response = await $fetch<ApiResponse<string>>(
      "https://backend.wattani-sa.com/api/v1/terms",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );

    if (response && response.key === "success" && response.data) {
      termsContent.value = response.data;
      hasFetchedTerms.value = true;
    } else {
      throw new Error(response?.msg || "فشل في تحميل الشروط والأحكام");
    }
  } catch (error) {
    console.error("Error fetching terms content:", error);
    termsError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "حدث خطأ أثناء تحميل الشروط والأحكام. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: termsError.value,
      life: 3000,
    });
  } finally {
    isLoadingTerms.value = false;
  }
};

const fetchPrivacyContent = async () => {
  isLoadingPrivacy.value = true;
  privacyError.value = null;
  try {
    const response = await $fetch<ApiResponse<string>>(
      "https://backend.wattani-sa.com/api/v1/privacy",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );

    if (response && response.key === "success" && response.data) {
      privacyContent.value = response.data;
      hasFetchedPrivacy.value = true;
    } else {
      throw new Error(response?.msg || "فشل في تحميل سياسة الخصوصية");
    }
  } catch (error) {
    console.error("Error fetching privacy content:", error);
    privacyError.value =
      (error as any)?.data?.msg ||
      (error as any)?.message ||
      "حدث خطأ أثناء تحميل سياسة الخصوصية. الرجاء المحاولة مرة أخرى.";
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: privacyError.value,
      life: 3000,
    });
  } finally {
    isLoadingPrivacy.value = false;
  }
};

watch(
  () => activeTab.value,
  (tab) => {
    if (tab === "about-us" && !hasFetchedAbout.value && !isLoadingAbout.value) {
      fetchAboutContent();
    }
    if (tab === "terms" && !hasFetchedTerms.value && !isLoadingTerms.value) {
      fetchTermsContent();
    }
    if (
      tab === "privacy" &&
      !hasFetchedPrivacy.value &&
      !isLoadingPrivacy.value
    ) {
      fetchPrivacyContent();
    }
  },
  { immediate: true }
);

watch(
  () => locale.value,
  async () => {
    // Force refetch so tab content switches language immediately
    hasFetchedAbout.value = false;
    hasFetchedTerms.value = false;
    hasFetchedPrivacy.value = false;

    if (activeTab.value === "about-us" && !isLoadingAbout.value) {
      await fetchAboutContent();
    } else if (activeTab.value === "terms" && !isLoadingTerms.value) {
      await fetchTermsContent();
    } else if (activeTab.value === "privacy" && !isLoadingPrivacy.value) {
      await fetchPrivacyContent();
    } else if (activeTab.value === "faq" && !isLoadingFaq.value) {
      await fetchFAQContent();
    }
  }
);

const handleCvFileChange = (file: File | undefined) => {
  if (!file) return;

  // Basic client-side validation to avoid submitting invalid files
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isUnder10Mb = file.size <= 10 * 1024 * 1024; // 10MB

  if (!isPdf) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "الرجاء رفع ملف بصيغة PDF فقط",
      life: 3000,
    });
    return;
  }

  if (!isUnder10Mb) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "حجم الملف يجب ألا يتجاوز 10 ميجابايت",
      life: 3000,
    });
    return;
  }

  cvFileName.value = file.name;
  cvFile.value = file;
};

const handleProofFileChange = (file: File | undefined) => {
  if (!file) return;

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isUnder10Mb = file.size <= 10 * 1024 * 1024;

  if (!isPdf) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "الرجاء رفع ملف بصيغة PDF فقط",
      life: 3000,
    });
    return;
  }

  if (!isUnder10Mb) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "حجم الملف يجب ألا يتجاوز 10 ميجابايت",
      life: 3000,
    });
    return;
  }

  proofFileName.value = file.name;
  proofFile.value = file;
};

const handleJoinConsultantSubmit = async () => {
  // Validate form with specific messages so the user knows what is missing
  if (!cvFile.value) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "الرجاء إرفاق ملف السيرة الذاتية (PDF)",
      life: 3000,
    });
    return;
  }

  if (!proofFile.value) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "الرجاء إرفاق ما يثبت أنك استشاري (PDF)",
      life: 3000,
    });
    return;
  }

  if (!joinConsultantForm.value.consultationCost.trim()) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "الرجاء إدخال تكلفة الاستشارة",
      life: 3000,
    });
    return;
  }

  isSubmittingConsultant.value = true;

  try {
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      toast.add({
        severity: "warn",
        summary: "تنبيه",
        detail: "يرجى تسجيل الدخول قبل إرسال الطلب.",
        life: 3000,
      });
      isSubmittingConsultant.value = false;
      return;
    }

    // Create FormData for file upload
    const formData = new FormData();
    formData.append("cv_pdf", cvFile.value);
    formData.append("proof_pdf", proofFile.value);
    formData.append(
      "consultation_fee_sar",
      joinConsultantForm.value.consultationCost.trim()
    );

    // Make API call
    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/consultants-application",
      {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      }
    );

    // Check if response indicates success
    if (response && response.key === "success") {
      // Reset form after successful submission
      cvFileName.value = "";
      proofFileName.value = "";
      cvFile.value = null;
      proofFile.value = null;
      joinConsultantForm.value.consultationCost = "";

      // Reset file inputs
      const cvInput = document.getElementById("cvFile") as HTMLInputElement;
      const proofInput = document.getElementById(
        "proofFile"
      ) as HTMLInputElement;
      if (cvInput) cvInput.value = "";
      if (proofInput) proofInput.value = "";

      // Show success message
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم إرسال الطلب بنجاح",
        life: 3000,
      });
    } else {
      throw new Error(response?.msg || "فشل في إرسال الطلب");
    }
  } catch (error: any) {
    console.error("Error submitting consultant application:", error);
    const errorMessage =
      error?.data?.message ||
      error?.data?.msg ||
      error?.message ||
      "حدث خطأ أثناء إرسال الطلب. الرجاء المحاولة مرة أخرى.";

    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: errorMessage,
      life: 3000,
    });
  } finally {
    isSubmittingConsultant.value = false;
  }
};

const openDeleteAccountModal = () => {
  isDeleteAccountModalOpen.value = true;
};

const isDeletingAccount = ref(false);

const confirmDeleteAccount = async () => {
  if (isDeletingAccount.value) return;
  isDeletingAccount.value = true;

  try {
    // Get token for authenticated request
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    if (!token) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "يرجى تسجيل الدخول أولاً",
        life: 3000,
      });
      isDeleteAccountModalOpen.value = false;
      isDeletingAccount.value = false;
      return;
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/delete-account",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم حذف الحساب بنجاح",
        life: 3000,
      });

      // Close modal
      isDeleteAccountModalOpen.value = false;

      // Logout user and clear all data
      const { logout } = useAuth();
      logout();
      userStore.logout();

      // Navigate to login page
      navigateTo("/login");
    } else {
      throw new Error(
        response?.msg || t("profile.errors.delete_account_failed")
      );
    }
  } catch (error: any) {
    console.error("Error deleting account:", error);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (error as any)?.data?.msg ||
        (error as any)?.data?.message ||
        (error as any)?.message ||
        t("profile.errors.delete_account_error"),
      life: 3000,
    });
  } finally {
    isDeletingAccount.value = false;
  }
};

const handleDeleteAccount = () => {
  openDeleteAccountModal();
};

const openLogoutModal = () => {
  isLogoutModalOpen.value = true;
};

const authStore = useAuthStore();

const confirmLogout = async () => {
  if (isLoggingOut.value) return;
  isLoggingOut.value = true;

  const deviceId = authStore.deviceId || "11111111111";

  try {
    // Prepare token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    if (!token && import.meta.client) {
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

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/sign-out",
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        query: {
          device_id: deviceId,
        },
      }
    );

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || "تم تسجيل الخروج بنجاح",
        life: 3000,
      });
    } else {
      throw new Error(response?.msg || t("profile.errors.logout_failed"));
    }
  } catch (error) {
    console.error("Error during logout:", error);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (error as any)?.data?.msg ||
        (error as any)?.message ||
        t("profile.errors.logout_error"),
      life: 3000,
    });
  } finally {
    userStore.logout();
    authStore.authUser = null;
    authStore.token = null;
    localStorage.removeItem("user");
    isLogoutModalOpen.value = false;
    navigateTo("/login");
    isLoggingOut.value = false;
  }
};

// Load wallet balance
const loadWalletBalance = async () => {
  isLoadingWallet.value = true;
  try {
    const data = await showWallet();

    // Handle different possible balance field names
    const balance =
      data.balance ||
      data.wallet_balance ||
      data.amount ||
      data.current_balance ||
      0;
    walletBalance.value =
      typeof balance === "number" ? balance : parseFloat(balance) || 0;
  } catch (err: any) {
    console.error("Error loading wallet balance:", err);
    const isUnauthenticated =
      err?.data?.key === "unauthenticated" ||
      err?.data?.msg?.includes("يرجى اعادة تسجيل الدخول") ||
      err?.message === "unauthenticated";

    // Don't redirect on wallet load - just show error or set balance to 0
    // User might be viewing profile without being fully authenticated
    if (isUnauthenticated) {
      walletBalance.value = 0;
    } else {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail:
          err?.data?.msg ||
          err?.message ||
          t("profile.errors.wallet_load_error"),
        life: 3000,
      });
    }
  } finally {
    isLoadingWallet.value = false;
  }
};

const openChargeModal = () => {
  isChargeModalOpen.value = true;
};

const handleCharge = async (amount: string) => {
  if (!amount || parseFloat(amount) <= 0) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى إدخال مبلغ صحيح",
      life: 3000,
    });
    return;
  }

  isChargingWallet.value = true;

  try {
    const response = await chargeWallet(amount);

    // Check if response contains a payment link/URL to redirect to
    const responseData = response?.data || {};
    const paymentLink =
      responseData.payment_url ||
      responseData.link ||
      responseData.url ||
      responseData.redirect_url ||
      responseData.payment_link;

    // If payment link exists, redirect to it
    if (paymentLink && typeof paymentLink === "string" && paymentLink.trim()) {
      isChargeModalOpen.value = false;
      chargeAmount.value = "";
      isChargingWallet.value = false;

      // Redirect to the payment link
      if (import.meta.client && typeof window !== "undefined") {
        window.location.href = paymentLink;
      }
      return;
    }

    // If no payment link, process as before (direct charge)
    // Check if response contains updated balance
    const newBalance =
      responseData.balance ||
      responseData.wallet_balance ||
      responseData.amount ||
      responseData.new_balance;

    if (newBalance !== undefined && newBalance !== null) {
      walletBalance.value = newBalance;
    } else {
      // Wait a bit for backend to update, then reload
      await new Promise((resolve) => setTimeout(resolve, 500));
      await loadWalletBalance();
    }

    toast.add({
      severity: "success",
      summary: t("profile.toast.success"),
      detail: response?.msg || t("profile.success.wallet_charged"),
      life: 3000,
    });

    isChargeModalOpen.value = false;
    chargeAmount.value = "";
  } catch (err: any) {
    console.error("Error charging wallet:", err);
    const isUnauthenticated =
      err?.data?.key === "unauthenticated" ||
      err?.data?.msg?.includes("يرجى اعادة تسجيل الدخول");

    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail: isUnauthenticated
        ? t("profile.errors.login_required_charge")
        : err?.data?.msg ||
          err?.message ||
          t("profile.errors.charge_wallet_error"),
      life: 3000,
    });

    // Don't auto-redirect - let user decide to login
    // if (isUnauthenticated) {
    //   setTimeout(() => {
    //     navigateTo("/login");
    //   }, 500);
    // }
  } finally {
    isChargingWallet.value = false;
  }
};

// Calculate fee when amount changes
const handleCommissionAmountChange = async () => {
  const amount = commissionAmount.value;

  // Reset previous calculation
  calculatedFee.value = null;
  feeCalculationError.value = null;

  // Only calculate if amount is valid
  if (!amount || parseFloat(amount) <= 0) {
    return;
  }

  await calculateFee(amount);
};

// Calculate fee API call
const calculateFee = async (amount: string) => {
  isCalculatingFee.value = true;
  feeCalculationError.value = null;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    const response = await $fetch<ApiResponse<any>>(
      "https://backend.wattani-sa.com/api/v1/calculate-fee",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          amount: amount,
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      // Store the calculated fee (total amount including fees)
      calculatedFee.value = +amount + (+response.data || 0) || 0;
    } else {
      throw new Error(
        response?.msg || t("profile.errors.calculate_fee_failed")
      );
    }
  } catch (err: any) {
    console.error("Error calculating fee:", err);
    feeCalculationError.value =
      err?.data?.msg ||
      err?.message ||
      err?.data?.message ||
      t("profile.errors.calculate_fee_error");
  } finally {
    isCalculatingFee.value = false;
  }
};

const openCommissionPaymentModal = async () => {
  const amount = commissionAmount.value || "60";
  if (!amount || parseFloat(amount) <= 0) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى إدخال مبلغ صحيح",
      life: 3000,
    });
    return;
  }

  // Calculate fee if not already calculated
  if (calculatedFee.value === null) {
    await calculateFee(amount);
  }

  // Load wallet balance to ensure it's up to date
  await loadWalletBalance();

  isCommissionPaymentModalOpen.value = true;
};

const handleCommissionPaymentConfirm = async (paymentMethod: PaymentMethod) => {
  const amount = commissionAmount.value || "60";
  const finalAmount = calculatedFee.value || parseFloat(amount);

  if (!amount || finalAmount <= 0) {
    toast.add({
      severity: "warn",
      summary: t("profile.toast.warning"),
      detail: "يرجى إدخال مبلغ صحيح",
      life: 3000,
    });
    return;
  }

  // Check wallet balance if payment method is wallet
  const paymentMethodStr = String(paymentMethod);
  if (paymentMethodStr === "wallet" || paymentMethodStr === "2") {
    if (walletBalance.value < finalAmount) {
      toast.add({
        severity: "error",
        summary: t("profile.toast.error"),
        detail: "لا يوجد رصيد كافٍ في المحفظة",
        life: 3000,
      });
      return;
    }
  }

  isPayingFee.value = true;
  selectedCommissionPaymentMethod.value =
    typeof paymentMethod === "string" ? paymentMethod : paymentMethod;

  try {
    // Get token from multiple sources
    let token =
      userStore.token || user.value?.token || user.value?.access_token;

    // If no token found, try to get from localStorage
    if (!token && import.meta.client) {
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

    // If still no token, try authStore
    if (!token) {
      const authStore = useAuthStore();
      if (
        authStore.authUser &&
        typeof authStore.authUser === "object" &&
        "token" in authStore.authUser
      ) {
        token = (authStore.authUser as any).token;
      } else if (authStore.token) {
        token = authStore.token as any;
      }
    }

    const response = await $fetch<ApiResponse>(
      "https://backend.wattani-sa.com/api/v1/pay-fee",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: {
          amount: finalAmount,
          payment_method: paymentMethod,
          lang: "ar",
          iso: "SA",
        },
      }
    );

    if (response && response.key === "success") {
      toast.add({
        severity: "success",
        summary: t("profile.toast.success"),
        detail: response.msg || t("profile.success.fee_paid"),
        life: 3000,
      });

      // Close commission modal
      isCommissionPaymentModalOpen.value = false;
      selectedCommissionPaymentMethod.value = "wallet";

      // Open success modal after a delay
      setTimeout(() => {
        isSuccessModalOpen.value = true;
      }, 200);

      // Reset form after showing success (delay for better UX)
      setTimeout(() => {
        commissionAmount.value = "";
        calculatedFee.value = null;
        feeCalculationError.value = null;
      }, 1500);
    } else {
      throw new Error(response?.msg || t("profile.errors.payment_failed"));
    }
  } catch (err) {
    console.error("Error paying fee:", err);
    toast.add({
      severity: "error",
      summary: t("profile.toast.error"),
      detail:
        (err as any)?.data?.msg ||
        (err as any)?.message ||
        (err as any)?.data?.message ||
        t("profile.errors.payment_error"),
      life: 3000,
    });
  } finally {
    isPayingFee.value = false;
  }
};

// Reset password visibility when switching away from change-password sub-tab
watch(
  () => settingsSubTab.value,
  (newTab) => {
    if (newTab !== "change-password") {
      showCurrentPassword.value = false;
      showNewPassword.value = false;
      showConfirmPassword.value = false;
    }
  }
);
</script>

<style scoped>
/* Custom select arrow styling */
select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: left 0.75rem center;
  background-size: 1.25rem;
  padding-left: 2.5rem;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}

/* Hide scrollbar but keep functionality */
.custom-scrollbar {
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE and Edge */
}

.custom-scrollbar::-webkit-scrollbar {
  display: none;
  /* Chrome, Safari, Opera */
}

/* RTL List dots positioning */
ul.list-disc {
  list-style-position: outside;
  direction: rtl;
  padding-right: 1.5rem;
}

ul.list-disc li {
  direction: rtl;
  text-align: right;
}
</style>
