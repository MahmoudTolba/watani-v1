<template>
  <div>
    <main class="p-3 sm:p-6 md:p-10 mx-2 sm:mx-4 md:mx-15">
      <!-- Navigation Tabs -->
      <section class="mb-6">
        <!-- Loading State for Categories -->
        <div
          v-if="isLoadingCategories"
          class="flex items-center justify-center py-6"
        >
          <div class="text-center">
            <div
              class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#15C472] border-t-transparent"
            ></div>
          </div>
        </div>

        <!-- Tabs: Scrollable on small screens, normal flex on large screens -->
        <div v-else class="tabs-container">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="tab-button-item"
            :class="{ active: activeTab === tab.key }"
            type="button"
            @click="setActiveTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Secondary Tabs -->
        <div class="flex items-center gap-2 sm:gap-3 flex-wrap mt-2 sm:mt-3">
          <div
            v-if="isLoadingSubCategories"
            class="flex items-center gap-2 text-gray-500 text-xs sm:text-sm"
          >
            <div
              class="inline-block animate-spin rounded-full h-4 w-4 border-2 border-[#15C472] border-t-transparent"
            ></div>
            <span>{{ t("services.loading") }}</span>
          </div>
          <template v-else>
            <button
              v-for="tab in secondaryTabs"
              :key="tab.key"
              class="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-colors pill-button whitespace-nowrap"
              :class="{ 'pill-active': activeSecondaryTab === tab.key }"
              type="button"
              @click="setActiveSecondaryTab(tab.key)"
            >
              {{ tab.label }}
            </button>
          </template>
        </div>
      </section>

      <!-- Filter Bar -->
      <section class="mb-6">
        <div class="flex items-center justify-start gap-4 flex-wrap">
          <!-- Right side: Region Selector -->
          <div class="flex items-center gap-4">
          
            <!-- Filter Button -->
            <button
              class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#15C472] hover:bg-gray-50 transition-colors"
              @click="openFilterModal"
            >
              <img
                src="/icons/filter-icon.svg"
                alt=""
                aria-hidden="true"
                class="w-4 h-4"
              />
              <span>{{ t("services.filter") }}</span>
            </button>
          </div>

          <!-- Left side: Map and Grid Icons -->
          <div class="flex items-center gap-3">
            <!-- Map Pin Icon -->
            <button
              class="p-2 text-gray-600 hover:text-[#15C472] transition-colors cursor-pointer"
              :aria-label="t('services.show_map')"
              @click="openMapModal"
            >
              <img src="/icons/map-icon.svg" alt="" aria-hidden="true" class="w-6 h-6" />
            </button>

            <!-- Grid/List Toggle Icon -->
            <button
              class="p-2 text-gray-600 hover:text-[#15C472] transition-colors"
              :aria-label="
                viewMode === 'grid'
                  ? t('services.show_list')
                  : t('services.show_grid')
              "
              @click="toggleViewMode"
            >
              <!-- Grid Icon (shown when in list view) -->
              <img
                v-if="viewMode === 'list'"
                src="/icons/layout-icon.svg"
                alt=""
                aria-hidden="true"
                class="w-5 h-5"
              />
              <!-- List Icon (shown when in grid view) -->
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <!-- Products Grid/List -->
      <section class="mb-4 sm:mb-6">
        <!-- Loading State -->
        <div
          v-if="isLoadingCategories"
          class="flex items-center justify-center py-12"
        >
          <div class="text-center">
            <div
              class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#15C472] border-t-transparent mb-4"
            ></div>
            <p class="text-gray-600 text-sm sm:text-base">
              {{ t("services.loading") }}
            </p>
          </div>
        </div>
        <div
          v-else-if="isLoadingProducts"
          :class="
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6'
          "
        >
          <div
            v-for="index in skeletonCards"
            :key="`skeleton-${index}`"
            class="rounded-xl border border-gray-200 bg-white overflow-hidden animate-pulse"
          >
            <div class="w-full h-48 sm:h-56 bg-gray-200"></div>
            <div class="p-4 space-y-3">
              <div class="h-4 bg-gray-200 rounded w-3/4"></div>
              <div class="h-4 bg-gray-200 rounded w-1/2"></div>
              <div class="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
        <div v-else-if="currentProducts.length === 0" class="flex items-center justify-center py-12">
          <p class="text-gray-600 text-sm sm:text-base">
            {{ t("services.no_items") }}
          </p>
        </div>

        <!-- Grid View -->
        <div
          v-if="
            viewMode === 'grid' &&
            !isLoadingCategories &&
            !isLoadingProducts &&
            currentProducts.length > 0
          "
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
        >
          <template v-for="product in paginatedProducts" :key="product.id">
            <!-- Expert Card (Special Design) -->
            <article
              v-if="isExpertsTab(activeTab) || product.type === 'expert'"
              class="card cursor-pointer rounded-xl border border-slate-300/20 bg-white overflow-hidden flex flex-row transition duration-200 hover:shadow-[0_20px_40px_rgba(15,146,114,0.12)] min-h-[120px]"
              @click="goToProduct(product)"
            >
              <!-- Expert Image -->
              <div class="relative w-32 sm:w-40 h-full shrink-0">
                <img
                  :src="product.image"
                  :alt="product.title"
                  class="w-full h-full object-cover block"
                />
              </div>

              <!-- Expert Content -->
              <div class="flex-1 px-4 py-3 flex flex-col justify-between">
                <!-- Top: Name and Rating -->
                <div class="flex items-center justify-between gap-2 mb-2">
                  <h3 class="m-0 text-base sm:text-lg font-bold text-[#161616] flex-1">
                    {{ product.title }}
                  </h3>
                  <div class="flex items-center gap-1 shrink-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4 text-amber-400 fill-current"
                      viewBox="0 0 20 20"
                    >
                      <path
                        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                      />
                    </svg>
                    <span class="text-sm font-semibold text-gray-700">
                      {{ product.rating }}
                    </span>
                  </div>
                </div>

                <!-- Address -->
                <div class="flex items-center gap-1 mb-2">
                  <img
                    src="/icons/location.svg"
                    alt=""
                    aria-hidden="true"
                    class="w-4 h-4 text-[#15c472] shrink-0"
                  />
                  <span class="text-sm text-[#161616] font-medium line-clamp-1">{{
                    product.location
                  }}</span>
                </div>

                <!-- Bottom: Price and Follow Button -->
                <div class="flex items-center justify-between gap-2 mt-auto">
                  <!-- Consultation Price -->
                  <div class="flex items-center gap-1">
                    <span class="text-xs text-gray-600">سعر الاستشارة</span>
                    <span class="text-sm font-bold text-[#15c472]">{{ product.price }}</span>
                    <img
                      src="/icons/green-currency.svg"
                      alt=""
                      aria-hidden="true"
                      class="w-3 h-3"
                    />
                  </div>

                  <!-- Follow Button -->
                  <button
                    type="button"
                    class="flex items-center gap-1 px-3 py-1.5 bg-[#F0FDF4] text-[#15c472] rounded-lg text-sm font-medium hover:bg-[#DCFCE7] transition-colors shrink-0"
                    @click.stop="goToProduct(product)"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                    <span>متابعة</span>
                  </button>
                </div>
              </div>
            </article>

            <!-- Regular Product Card -->
            <article
              v-else
              class="card cursor-pointer rounded-xl border border-slate-300/20 bg-[#F8F9FA] overflow-hidden flex flex-col min-h-[380px] transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(15,146,114,0.12)]"
              @click="goToProduct(product)"
            >
            <!-- Product Image -->
            <div class="relative">
              <img
                :src="product.image"
                :alt="product.title"
                class="w-full h-[280px] object-cover block"
              />
              <!-- Favorite Icon -->
              <button
                v-if="shouldShowFavoriteButton(product)"
                type="button"
                :aria-pressed="product.isFav"
                :disabled="isFavoriteToggling(product.id)"
                @click.stop="toggleFav(product)"
                :class="[
                  'card__fav absolute top-3 right-3 w-[42px] h-[42px] rounded-xl bg-white inline-flex items-center justify-center border-0 shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition active:scale-95',
                  product.isFav ? 'text-[#00a859]' : 'text-gray-400',
                  isFavoriteToggling(product.id)
                    ? 'opacity-60 cursor-not-allowed'
                    : 'cursor-pointer',
                ]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="heart-icon w-[22px] h-[22px]"
                  :class="product.isFav ? 'fill-current' : ''"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54Z"
                  />
                </svg>
              </button>
            </div>

            <!-- Product Content -->
            <div class="px-5 pt-4 pb-6 flex flex-col gap-2 flex-1">
              <div
                class="flex items-center justify-between gap-2 text-sm text-amber-500"
              >
                <h3 class="m-0 text-[20px] font-bold text-[#161616]">
                  {{ product.title }}
                </h3>

                <div class="flex items-center gap-1">
                  <span class="text-base">★</span>
                  <span class="font-semibold text-gray-500">
                    {{ product.rating }}
                  </span>
                </div>
              </div>

              <div
                class="text-lg font-bold text-[#15c472] flex items-center gap-1"
              >
                <span>{{ product.price }}</span>
                <img
                  src="/icons/green-currency.svg"
                  alt=""
                  aria-hidden="true"
                  class="w-4 h-4"
                />
              </div>

              <div class="flex items-start gap-4 text-sm text-gray-500 mt-1">
                <div class="flex items-center gap-1">
                  <img
                    src="/icons/location.svg"
                    alt=""
                    aria-hidden="true"
                    class="w-4 h-4"
                  />
                  <span class="text-[#161616] text-[16px] font-medium">{{
                    product.location
                  }}</span>
                </div>
                <div class="flex items-center gap-1">
                  <img src="/icons/clock.svg" alt="" aria-hidden="true" class="w-4 h-4" />
                  <!-- <span class="text-[#161616] text-[16px] font-medium">{{
                    product.timeAgo
                  }}</span> -->
                  <span>{{ product?.timeAgo || t("services.time_ago.default") }}</span>

                </div>
              </div>

              <div
                class="mt-3 flex items-center gap-2 font-semibold text-gray-800"
              >
                <img
                  v-if="product.owner && product.owner.avatar"
                  :src="product.owner.avatar"
                  :alt="product.owner.name"
                  class="w-9 h-9 rounded-full object-cover"
                />
                <span class="text-[#161616] text-[16px] font-medium">{{
                  product.owner.name
                }}</span>
              </div>
            </div>
          </article>
          </template>
        </div>

        <!-- List View -->
        <div
          v-if="
            viewMode === 'list' &&
            !isLoadingCategories &&
            !isLoadingProducts &&
            currentProducts.length > 0
          "
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6"
        >
          <template v-for="product in paginatedProducts" :key="product.id">
            <!-- Expert Card (Special Design) -->
            <article
              v-if="isExpertsTab(activeTab) || product.type === 'expert'"
              class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow flex flex-row min-h-[120px]"
              @click="goToProduct(product)"
            >
              <!-- Expert Image -->
              <div class="relative w-32 sm:w-40 h-full shrink-0">
                <img
                  :src="product.image"
                  :alt="product.title"
                  class="w-full h-full object-cover block"
                />
              </div>

              <!-- Expert Content -->
              <div class="flex-1 px-4 py-3 flex flex-col justify-between">
                <!-- Top: Name and Rating -->
                <div class="flex items-center justify-between gap-2 mb-2">
                  <h3 class="m-0 text-base sm:text-lg font-bold text-[#161616] flex-1">
                    {{ product.title }}
                  </h3>
                  <div class="flex items-center gap-1 shrink-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4 text-amber-400 fill-current"
                      viewBox="0 0 20 20"
                    >
                      <path
                        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                      />
                    </svg>
                    <span class="text-sm font-semibold text-gray-700">
                      {{ product.rating }}
                    </span>
                  </div>
                </div>

                <!-- Address -->
                <div class="flex items-center gap-1 mb-2">
                  <img
                    src="/icons/location.svg"
                    alt=""
                    aria-hidden="true"
                    class="w-4 h-4 text-[#15c472] shrink-0"
                  />
                  <span class="text-sm text-[#161616] font-medium line-clamp-1">{{
                    product.location
                  }}</span>
                </div>

                <!-- Bottom: Price and Follow Button -->
                <div class="flex items-center justify-between gap-2 mt-auto">
                  <!-- Consultation Price -->
                  <div class="flex items-center gap-1">
                    <span class="text-xs text-gray-600">سعر الاستشارة</span>
                    <span class="text-sm font-bold text-[#15c472]">{{ product.price }}</span>
                    <img
                      src="/icons/green-currency.svg"
                      alt=""
                      aria-hidden="true"
                      class="w-3 h-3"
                    />
                  </div>

                  <!-- Follow Button -->
                  <button
                    type="button"
                    class="flex items-center gap-1 px-3 py-1.5 bg-[#F0FDF4] text-[#15c472] rounded-lg text-sm font-medium hover:bg-[#DCFCE7] transition-colors shrink-0"
                    @click.stop="goToProduct(product)"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                    <span>متابعة</span>
                  </button>
                </div>
              </div>
            </article>

            <!-- Regular Product Card -->
            <article
              v-else
              class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow flex flex-col sm:flex-row"
              @click="goToProduct(product)"
            >
            <!-- Product Image -->
            <div
              class="relative w-full sm:w-48 md:w-56 h-48 sm:h-auto sm:shrink-0 rounded-lg sm:rounded-none overflow-hidden"
            >
              <img
                :src="product.image"
                :alt="product.title"
                class="w-full h-full object-cover"
              />
              <!-- Favorite Icon -->
              <button
                v-if="shouldShowFavoriteButton(product)"
                type="button"
                :aria-pressed="product.isFav"
                :disabled="isFavoriteToggling(product.id)"
                @click.stop="toggleFav(product)"
                :class="[
                  'absolute top-2 right-2 p-2 rounded-lg shadow-sm transition-colors z-10',
                  product.isFav
                    ? 'bg-white text-[#15C472]'
                    : 'bg-white text-gray-400',
                  isFavoriteToggling(product.id)
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-gray-50',
                ]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="w-5 h-5"
                  :class="
                    product.isFav
                      ? 'text-[#15C472] fill-current'
                      : 'text-gray-400'
                  "
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54Z"
                  />
                </svg>
              </button>
            </div>
            <!-- Product Content -->
            <div
              class="flex-1 p-3 sm:p-4 flex flex-col justify-between min-w-0"
            >
              <!-- Top Section: Price and Title -->
              <div class="mb-2 sm:mb-0">
                <!-- Price -->
                <div
                  class="text-base sm:text-lg font-bold text-[#15C472] mb-2 flex items-center gap-1"
                >
                  <span>{{ product.price }}</span>
                  <img
                    src="/icons/green-currency.svg"
                    alt=""
                    aria-hidden="true"
                    class="w-3 h-3 sm:w-4 sm:h-4"
                  />
                </div>
                <!-- Product Title -->
                <h3
                  class="text-sm sm:text-base font-bold text-gray-900 mb-2 sm:mb-3 line-clamp-2"
                >
                  {{ product.title }}
                </h3>
              </div>

              <!-- Middle Section: Location and Time -->
              <div
                class="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3 flex-wrap"
              >
                <img
                  src="/icons/location.svg"
                  alt=""
                  aria-hidden="true"
                  class="w-3 h-3 sm:w-4 sm:h-4 text-[#15C472] shrink-0"
                />
                <span class="truncate">{{ product.location }}</span>
                <img
                  src="/icons/clock.svg"
                  alt=""
                  aria-hidden="true"
                  class="w-3 h-3 sm:w-4 sm:h-4 text-[#15C472] ml-1 sm:ml-2 shrink-0"
                />
                <span>{{ product?.timeAgo || t("services.time_ago.default") }}</span>


              </div>

              <!-- Bottom Section: Seller Info with Rating -->
              <div class="flex items-center gap-1.5 sm:gap-2 pt-2 sm:pt-3">
                <!-- Rating -->
                <div class="flex items-center gap-1 shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-3 w-3 sm:h-4 sm:w-4 text-amber-400 fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path
                      d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                    />
                  </svg>
                  <span class="text-xs sm:text-sm font-bold text-gray-600">{{
                    product.rating
                  }}</span>
                </div>
                <!-- Seller Avatar and Name -->
                <div class="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                  <img
                    v-if="product.owner && product.owner.avatar"
                    :src="product.owner.avatar"
                    :alt="product.owner.name"
                    class="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover shrink-0"
                  />
                  <span class="text-xs sm:text-sm text-gray-700 truncate">{{
                    product.owner.name
                  }}</span>
                </div>
              </div>
            </div>
          </article>
          </template>
        </div>
      </section>

      <!-- Pagination -->
      <section
        v-if="!isLoadingCategories && !isLoadingProducts && currentProducts.length > 15"
        class="mb-4 sm:mb-6 flex justify-center"
      >
        <Paginator
          :rows="rows"
          :total-records="totalProducts"
          :first="first"
          @page="onPageChange"
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
          class="p-paginator"
        />
      </section>
    </main>

    <!-- Map Modal -->
    <LocationModal 
      v-model="isMapModalOpen" 
      :products="currentProducts"
      @confirm="handleLocationConfirm"
      @showNearestProduct="handleShowNearestProduct"
    />

    <!-- Regions Filter Modal -->
    <Teleport to="body">
      <div
        v-if="isRegionsModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="regions-modal-title"
        @click.self="closeRegionsModal"
      >
        <div
          class="w-full max-w-lg bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-modal-fade"
        >
          <!-- Title -->
          <div class="px-6 py-4 border-b border-gray-200">
            <h2
              id="regions-modal-title"
              class="text-xl font-bold text-black text-right"
            >
              {{ t("services.regions") }}
            </h2>
          </div>

          <!-- Regions List -->
          <div class="px-6 py-4 max-h-96 overflow-y-auto">
            <div
              v-for="(region, index) in regions"
              :key="index"
              class="flex items-center justify-start gap-3 py-3 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors"
              @click="toggleRegion(index)"
            >
              <div
                class="w-5 h-5 border-2 rounded transition-all"
                :class="
                  region.selected
                    ? 'bg-[#15C472] border-[#15C472]'
                    : 'border-[#15C472] bg-white'
                "
              >
                <svg
                  v-if="region.selected"
                  xmlns="http://www.w3.org/2000/svg"
                  class="w-full h-full text-white"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
              <span class="text-base text-gray-900 font-medium">{{
                region.name
              }}</span>
            </div>
          </div>

          <!-- Filter Button -->
          <div class="px-6 pb-6 pt-4">
            <button
              type="button"
              class="w-full bg-linear-to-r from-[#0A717E] to-[#15C472] text-white font-semibold py-3 rounded-lg shadow-sm hover:opacity-90 transition-all duration-200"
              @click="applyRegionFilter"
            >
              {{ t("services.filter") }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Filter Modal -->
    <Teleport to="body">
      <div
        v-if="isFilterModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-modal-title"
        @click.self="closeFilterModal"
      >
        <div
          class="w-full max-w-xl bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-modal-fade"
        >
          <!-- Form Content -->
          <div class="px-6 py-6">
            <!-- Price Section -->
            <div class="mb-5">
              <label class="block text-right mb-2 font-bold text-black">
                {{ t("services.price") }} <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <select
                  v-model="filterForm.price"
                  class="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg text-right text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#15C472] focus:border-transparent appearance-none bg-white"
                >
                  <option value="">{{ t("services.highest_price") }}</option>
                  <option value="high">
                    {{ t("services.highest_price") }}
                  </option>
                  <option value="low">{{ t("services.lowest_price") }}</option>
                </select>
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-4 h-4 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Rating Section -->
            <div class="mb-5">
              <label class="block text-right mb-2 font-bold text-black">
                {{ t("services.rating") }} <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <select
                  v-model="filterForm.rating"
                  class="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg text-right text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#15C472] focus:border-transparent appearance-none bg-white"
                >
                  <option value="">{{ t("services.highest_rating") }}</option>
                  <option value="high">
                    {{ t("services.highest_rating") }}
                  </option>
                  <option value="low">{{ t("services.lowest_rating") }}</option>
                </select>
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-4 h-4 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <!-- City Section -->
            <div class="mb-5">
              <label class="block text-right mb-2 font-bold text-black">
                {{ t("services.city") }} <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <select
                  v-model="filterForm.city"
                  class="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg text-right text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#15C472] focus:border-transparent appearance-none bg-white"
                  :disabled="isLoadingCities"
                >
                  <option value="">
                    {{
                      isLoadingCities
                        ? t("services.loading")
                        : t("services.select_city")
                    }}
                  </option>
                  <option
                    v-for="city in cities"
                    :key="city.id"
                    :value="city.id"
                  >
                    {{ city.name }}
                  </option>
                </select>
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                >
                  <svg
                    v-if="!isLoadingCities"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-4 h-4 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                  <div
                    v-else
                    class="inline-block animate-spin rounded-full h-4 w-4 border-2 border-[#15C472] border-t-transparent"
                  ></div>
                </div>
              </div>
            </div>

            <!-- Nearest Section -->
            <div class="mb-5">
              <label class="block text-right mb-2 font-bold text-black">
                {{ t("services.nearest") }} <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  v-model="filterForm.nearest"
                  type="text"
                  :placeholder="t('services.select_location')"
                  readonly
                  class="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg text-right text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#15C472] focus:border-transparent bg-white cursor-pointer"
                  @click="openMapModal"
                />
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Latest Section -->
            <div class="mb-6">
              <label
                class="flex items-center justify-start gap-3 cursor-pointer"
              >
                <div
                  class="w-5 h-5 border-2 rounded transition-all"
                  :class="
                    filterForm.latest
                      ? 'bg-[#15C472] border-[#15C472]'
                      : 'border-gray-300 bg-white'
                  "
                  @click="filterForm.latest = !filterForm.latest"
                >
                  <svg
                    v-if="filterForm.latest"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-full h-full text-white"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </div>
                <span class="text-base font-bold text-black">{{
                  t("services.latest")
                }}</span>
              </label>
            </div>

            <!-- Filter Button -->
            <button
              type="button"
              class="w-full bg-linear-to-r from-[#0A717E] to-[#15C472] text-white font-semibold py-3 rounded-lg shadow-sm hover:opacity-90 transition-all duration-200"
              @click="applyFilter"
            >
              {{ t("services.filter") }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Login Prompt Modal for visitors -->
    <Dialog
      v-model:visible="isLoginPromptVisible"
      modal
      :dismissableMask="true"
      :showHeader="false"
      :closable="false"
      class="bg-white rounded-2xl w-full text-center max-w-2xl shadow-lg"
    >
      <div class="px-6 py-6 flex justify-center">
        <div
          class="bg-white rounded-xl p-10 w-full max-w-2xl text-center font-ge"
          dir="rtl"
        >
          <h3 class="text-gray-700 text-3xl font-bold mb-8 leading-tight">
            {{ t("services.login_required") }}
          </h3>
          <button
            class="w-full py-4 rounded-xl text-white text-xl font-medium bg-linear-to-r from-[#0b7381] to-[#22c55e] hover:opacity-90 transition-opacity"
            type="button"
            @click="handleLoginRedirect"
          >
            {{ t("services.login") }}
          </button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch, reactive, onMounted, onBeforeMount } from "vue";
import { useRoute, useRouter } from "#imports";
import LocationModal from "~/components/modals/LocationModal.vue";
import { useAuth } from "~/composables/useAuth";
import Paginator from "primevue/paginator";
import Dialog from "primevue/dialog";
import { useUserStore } from "~/stores/user";
import { useAuthStore } from "~/stores/authUserStore";
import { useToast } from "primevue/usetoast";
import { useFavorites } from "~/composables/useFavorites";

const route = useRoute();
const router = useRouter();
const { user, isAuthenticated } = useAuth();
const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");
const toast = useToast();
const { toggleFavorite } = useFavorites();
const togglingFavoriteIds = ref([]);

const normalizeId = (id) => {
  if (id === undefined || id === null) return "";
  return String(id);
};

const addTogglingFavorite = (id) => {
  const normalized = normalizeId(id);
  if (!normalized) return;
  if (!togglingFavoriteIds.value.includes(normalized)) {
    togglingFavoriteIds.value = [...togglingFavoriteIds.value, normalized];
  }
};

const removeTogglingFavorite = (id) => {
  const normalized = normalizeId(id);
  if (!normalized) return;
  togglingFavoriteIds.value = togglingFavoriteIds.value.filter(
    (currentId) => currentId !== normalized
  );
};

const isFavoriteToggling = (id) => {
  const normalized = normalizeId(id);
  if (!normalized) return false;
  return togglingFavoriteIds.value.includes(normalized);
};

// Hide favorites (heart) on experts cards and courses
const shouldShowFavoriteButton = (product) => {
  // Hide for experts
  if (isExpertsTab(activeTab.value) || product?.type === "expert") {
    return false;
  }
  // Hide for courses
  if (isCoursesTab(activeTab.value) || product?.type === "course") {
    return false;
  }
  return true;
};

// Navigation Tabs
const tabs = ref([]);
const categories = ref([]);
const isLoadingCategories = ref(true);

// Secondary Tabs (API-driven)
const secondaryTabs = ref([]);
const activeSecondaryTab = ref(null);
const isLoadingSubCategories = ref(false);
const productRequestsInFlight = ref(0);
const isLoadingProducts = computed(() => productRequestsInFlight.value > 0);
const skeletonCards = Array.from({ length: 8 }, (_, index) => index + 1);

const startProductsLoading = () => {
  productRequestsInFlight.value += 1;
};

const stopProductsLoading = () => {
  productRequestsInFlight.value = Math.max(0, productRequestsInFlight.value - 1);
};

// Active Tab
const activeTab = ref(null);

// View Mode (grid or list)
const viewMode = ref("grid");

// Watch for route changes
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab && tabs.value.find((t) => t.key === newTab)) {
      activeTab.value = newTab;
    } else if (tabs.value.length > 0) {
      activeTab.value = tabs.value[0].key;
    }
  }
);

// Watch for route path changes to detect when user returns to page
watch(
  () => route.path,
  (newPath, oldPath) => {
    // If navigating to services page, clear cache to force refetch
    if (newPath === '/services' && oldPath && oldPath !== '/services') {
      Object.keys(productsByTab).forEach(key => {
        productsByTab[key] = [];
      });
    }
  }
);

// Fetch Categories
const getLocalizedLabel = (item) => {
  if (!item || typeof item !== "object") return "";

  if (locale.value === "ar") {
    return (
      item.name_ar ||
      item.title_ar ||
      item.name ||
      item.title ||
      item.name_en ||
      item.title_en ||
      ""
    );
  }

  return (
    item.name_en ||
    item.title_en ||
    item.name ||
    item.title ||
    item.name_ar ||
    item.title_ar ||
    ""
  );
};

const fetchCategories = async () => {
  try {
    isLoadingCategories.value = true;
    const previousActiveTab = activeTab.value;
    const response = await fetch(
      "https://backend.wattani-sa.com/api/v1/categories",
      {
        headers: {
          Accept: "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );
    const result = await response.json();

    if (result.key === "success" && result.data) {
      categories.value = result.data;

      // Map categories to tabs
      tabs.value = result.data.map((category) => ({
        key: category.id.toString(),
        label: getLocalizedLabel(category),
        image: category.image,
        type: category.type,
      }));

      // Set active tab from route query or first tab
      const queryTab = route.query.tab;
      if (queryTab && tabs.value.find((t) => t.key === queryTab)) {
        activeTab.value = queryTab;
      } else if (
        previousActiveTab &&
        tabs.value.find((t) => t.key === previousActiveTab)
      ) {
        activeTab.value = previousActiveTab;
      } else if (tabs.value.length > 0) {
        activeTab.value = tabs.value[0].key;
      }
    }
  } catch (error) {
    console.error("Error fetching categories:", error);
    // Fallback to default tabs
    tabs.value = [
      { key: "home", label: t("services.fallback_tabs.home") },
      { key: "benefits", label: t("services.fallback_tabs.benefits") },
      { key: "experts", label: t("services.fallback_tabs.experts") },
      { key: "courses", label: t("services.fallback_tabs.courses") },
    ];
    activeTab.value = route.query.tab || tabs.value[0].key;
  } finally {
    isLoadingCategories.value = false;
  }
};

// Helper function to get auth token
const getAuthToken = () => {
  if (typeof window === "undefined") return null;

  try {
    const userStore = useUserStore();
    const authStore = useAuthStore();

    let token = userStore.token || authStore.authUser?.token || authStore.token;

    if (!token) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        token = parsedUser?.token || parsedUser?.access_token;
      }
    }

    return token;
  } catch (e) {
    console.error("Error getting token:", e);
    return null;
  }
};

// Helper function to check if a tab is the experts tab
const isExpertsTab = (tabKey) => {
  if (tabKey === "experts") return true;
  const tab = tabs.value.find((t) => t.key === tabKey);
  const type = (tab?.type || "").toString().toLowerCase();
  const label = (tab?.label || "").toString().toLowerCase();

  return (
    // API type variants
    type === "experts" ||
    type === "expert" ||
    type === "consultants" ||
    type === "consultant" ||
    // English labels
    label.includes("expert") ||
    label.includes("consultant") ||
    // Arabic labels (singular + plural)
    label.includes("خبير") ||
    label.includes("خبراء")
  );
};

// Helper function to check if a tab is the courses tab
const isCoursesTab = (tabKey) => {
  if (tabKey === "courses") return true;
  const tab = tabs.value.find((t) => t.key === tabKey);
  return (
    tab?.type === "courses" ||
    tab?.label?.toLowerCase().includes("course") ||
    tab?.label?.toLowerCase().includes("دورة") ||
    tab?.label?.toLowerCase().includes("دورات")
  );
};

// Fetch Consultants for experts tab
const fetchConsultants = async (filters = {}, tabKey = null) => {
  startProductsLoading();
  try {
    // Use provided tabKey or current activeTab
    const key = tabKey || activeTab.value || "experts";

    // Build query parameters
    const params = new URLSearchParams();

    // Only use nearest filtering when user explicitly selects a location in filters
    if (filters?.location?.lat && filters?.location?.lng) {
      params.append("nearest", "1");
      params.append("lat", filters.location.lat);
      params.append("lng", filters.location.lng);
    }

    const qs = params.toString();
    const url = `https://backend.wattani-sa.com/api/v1/consultants${
      qs ? `?${qs}` : ""
    }`;

    const token = getAuthToken();
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "lang": locale.value,
      "Accept-Language": locale.value,
    };

    const response = await fetch(url, { headers });
    const result = await response.json();

    // If API requires auth and the token is missing/expired, don't wipe existing data
    // (otherwise the UI looks like "data disappeared")
    if (result?.key === "unauthenticated" || response.status === 401) {
      toast.add({
        severity: "warn",
        summary: t("services.login_required"),
        detail: result?.msg || t("services.login_required"),
        life: 3500,
      });
      paginationInfo.value = null;
      return;
    }

    // API can return either:
    // - { data: [...] }
    // - { data: { pagination: {...}, data: [...] } }
    const consultantsData = Array.isArray(result?.data?.data)
      ? result.data.data
      : Array.isArray(result?.data)
      ? result.data
      : [];

    if (result?.key === "success" && Array.isArray(consultantsData)) {
      // Map consultants to products format
      productsByTab[key] = consultantsData.map((consultant) => {
        const fee =
          consultant.consultation_cost ??
          consultant.consultation_fee ??
          consultant.consultation_price ??
          consultant.price ??
          0;

        return {
          id: consultant.id,
        title: consultant.name || consultant.full_name || t("services.expert"),
        price: `${fee}`,
        rating: consultant.average_rating || consultant.rating || "0",
        image:
          consultant.avatar ||
          consultant.profile_image ||
          consultant.image || consultant.image_url || "",
        location: consultant.city?.name || consultant.country?.name || "",
        timeAgo: consultant.created_at ? getTimeAgo(consultant.created_at) : "",
        owner: {
          name: consultant.name || consultant.full_name || "",
          // only use real avatar if it exists; no placeholder
          avatar:
            consultant.avatar ||
            consultant.profile_image ||
            consultant.avatar_url ||
            "",
        },
        isFav: consultant.favorite || false,
        isSpecial: false,
        description: consultant.description || consultant.bio || "",
        lat: consultant.lat,
        lng: consultant.lng,
        user_id: consultant.user_id || consultant.id,
        ratings_count: consultant.ratings_count || 0,
        type: "expert",
        };
      });

      paginationInfo.value = result?.data?.pagination || null;
    } else {
      // Only clear if we don't already have data cached for this tab
      if (!Array.isArray(productsByTab[key]) || productsByTab[key].length === 0) {
        productsByTab[key] = [];
      }
      paginationInfo.value = null;
    }
  } catch (error) {
    console.error("Error fetching consultants:", error);
    const key = tabKey || activeTab.value || "experts";
    // Don't wipe cached data on transient errors
    if (!Array.isArray(productsByTab[key]) || productsByTab[key].length === 0) {
      productsByTab[key] = [];
    }
    paginationInfo.value = null;
  } finally {
    stopProductsLoading();
  }
};

const authStore = useAuthStore();

// Fetch Courses
const fetchCourses = async (filters = {}, tabKey = null) => {
  startProductsLoading();
  try {
    const key = tabKey || activeTab.value || "courses";

    // Build query parameters
    const params = new URLSearchParams();

    // Add category filter if provided (use the tab key as category_id if it's a number)
    // if (key && key !== "courses" && !isNaN(key)) {
    //   params.append("category_id", key);
    // }

    // Add subcategory filter if active secondary tab is selected
    if (
      activeSecondaryTab.value &&
      activeSecondaryTab.value !== "all" &&
      !isNaN(activeSecondaryTab.value)
    ) {
      params.append("category_id", activeSecondaryTab.value);
    }

    // Add price sorting (highest/lowest)
    if (filters.price === "high") {
      params.append("price", "highest");
    } else if (filters.price === "low") {
      params.append("price", "lowest");
    }

    // Add rating sorting (highest/lowest)
    if (filters.rating === "high") {
      params.append("rating", "highest");
    } else if (filters.rating === "low") {
      params.append("rating", "lowest");
    }

    // Add city filter
    if (filters.city) {
      params.append("city_id", filters.city);
    }

    // Add location filter (nearest)
    if (filters.location) {
      params.append("lat", filters.location.lat);
      params.append("lng", filters.location.lng);
    }

    // Add latest filter
    // if (filters.latest) {
    //   params.append("latest", "1");
    // } else {
    //   params.append("latest", "0");
    // }

    // const url = `https://backend.wattani-sa.com/api/v1/courses?user_id=${authStore.authUser?.id}`;
    const url = `https://backend.wattani-sa.com/api/v1/courses?${params.toString()}`;
    // const allCoursesUrl = `https://backend.wattani-sa.com/api/v1/courses`;

   

    const token = getAuthToken();
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "lang": locale.value,
      "Accept-Language": locale.value,
    };

    const response = await fetch(url ,{ headers });
    const result = await response.json();

    // Check the correct structure: result.data.data (array) and result.data.pagination
    if (result?.key === "success" && result.data) {
      // Handle both structures: result.data.data (with pagination) or result.data (direct array)
      const coursesData = Array.isArray(result.data.data)
        ? result.data.data
        : Array.isArray(result.data)
        ? result.data
        : [];

      if (coursesData.length > 0) {
        // Map courses to products format
        productsByTab[key] = coursesData.map((course) => ({
          id: course.id,
          title:
            course.name_ar ||
            course.name ||
            course.title ||
            t("services.course"),
          price: course.price ? `${course.price}` : "0",
          rating: course.average_rating || course.rating || "0",
          image:
            course.image ||
            course.attachment ||
            course.cover_image ||
            course.image_url || "",
          location:
            course.city?.name ||
            course.user?.city?.name ||
            course.map_desc ||
            "",
          timeAgo: getCourseCardTime(course),
          owner: {
            name:
              course.user?.name ||
              course.instructor?.name ||
              course.teacher?.name ||
              "",
            // only use real avatar if it exists; no placeholder
            avatar:
              course.user?.avatar ||
              course.instructor?.avatar ||
              course.teacher?.avatar ||
              course.avatar_url ||
              "",
          },
          isFav: course.favorite || false,
          isSpecial: course.isSpecial || false,
          description: course.description || course.description_ar || "",
          lat: course.lat,
          lng: course.lng,
          user_id: course.user_id || course.instructor_id || course.id,
          ratings_count: course.ratings_count || 0,
          type: "course",
        }));

        // Store pagination info
        paginationInfo.value = result.data.pagination || null;
      } else {
        console.warn("No courses found in response");
        productsByTab[key] = [];
        paginationInfo.value = null;
      }
    } else {
      console.warn("Courses API response structure unexpected:", result);
      productsByTab[key] = [];
      paginationInfo.value = null;
    }
  } catch (error) {
    console.error("Error fetching courses:", error);
    const key = tabKey || activeTab.value || "courses";
    productsByTab[key] = [];
    paginationInfo.value = null;
  } finally {
    stopProductsLoading();
  }
};
const fetchAllCourses = async (filters = {}, tabKey = null) => {
  startProductsLoading();
  try {
    const key = tabKey || activeTab.value || "courses";

    // Build query parameters
    const params = new URLSearchParams();

    // Add category filter if provided (use the tab key as category_id if it's a number)
    if (key && key !== "courses" && !isNaN(key)) {
      params.append("category_id", key);
    }

    // Add subcategory filter if active secondary tab is selected
    if (
      activeSecondaryTab.value &&
      activeSecondaryTab.value !== "all" &&
      !isNaN(activeSecondaryTab.value)
    ) {
      params.append("category_id", activeSecondaryTab.value);
    }

    // Add price sorting (highest/lowest)
    if (filters.price === "high") {
      params.append("price", "highest");
    } else if (filters.price === "low") {
      params.append("price", "lowest");
    }

    // Add rating sorting (highest/lowest)
    if (filters.rating === "high") {
      params.append("rating", "highest");
    } else if (filters.rating === "low") {
      params.append("rating", "lowest");
    }

    // Add city filter
    if (filters.city) {
      params.append("city_id", filters.city);
    }

    // Add location filter (nearest)
    if (filters.location) {
      params.append("lat", filters.location.lat);
      params.append("lng", filters.location.lng);
    }

    // Add latest filter
    // if (filters.latest) {
    //   params.append("latest", "1");
    // } else {
    //   params.append("latest", "0");
    // }

    // const url = `https://backend.wattani-sa.com/api/v1/courses?user_id=${authStore.authUser?.id}`;
    const url = `https://backend.wattani-sa.com/api/v1/courses?${params.toString()}`;
    // const allCoursesUrl = `https://backend.wattani-sa.com/api/v1/courses`;

   

    const token = getAuthToken();
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "lang": locale.value,
      "Accept-Language": locale.value,
    };

    const response = await fetch(url ,{ headers });
    const result = await response.json();

    // Check the correct structure: result.data.data (array) and result.data.pagination
    if (result?.key === "success" && result.data) {
      // Handle both structures: result.data.data (with pagination) or result.data (direct array)
      const coursesData = Array.isArray(result.data.data)
        ? result.data.data
        : Array.isArray(result.data)
        ? result.data
        : [];

      if (coursesData.length > 0) {
        // Map courses to products format
        productsByTab[key] = coursesData.map((course) => ({
          id: course.id,
          title:
            course.name_ar ||
            course.name ||
            course.title ||
            t("services.course"),
          price: course.price ? `${course.price}` : "0",
          rating: course.average_rating || course.rating || "0",
          image:
            course.image ||
            course.attachment ||
            course.cover_image ||
            course.image_url || "",
          location:
            course.city?.name ||
            course.user?.city?.name ||
            course.map_desc ||
            "",
          timeAgo: getCourseCardTime(course),
          owner: {
            name:
              course.user?.name ||
              course.instructor?.name ||
              course.teacher?.name ||
              "",
            avatar:
              course.user?.avatar ||
              course.instructor?.avatar ||
              course.teacher?.avatar ||
              course.avatar_url || "",
          },
          isFav: course.favorite || false,
          isSpecial: course.isSpecial || false,
          description: course.description || course.description_ar || "",
          lat: course.lat,
          lng: course.lng,
          user_id: course.user_id || course.instructor_id || course.id,
          ratings_count: course.ratings_count || 0,
          type: "course",
        }));

        // Store pagination info
        paginationInfo.value = result.data.pagination || null;
      } else {
        console.warn("No courses found in response");
        productsByTab[key] = [];
        paginationInfo.value = null;
      }
    } else {
      console.warn("Courses API response structure unexpected:", result);
      productsByTab[key] = [];
      paginationInfo.value = null;
    }
  } catch (error) {
    console.error("Error fetching courses:", error);
    const key = tabKey || activeTab.value || "courses";
    productsByTab[key] = [];
    paginationInfo.value = null;
  } finally {
    stopProductsLoading();
  }
};

// Fetch Adverts with filters
const fetchAdverts = async (categoryId, filters = {}) => {
  startProductsLoading();
  try {
    // Build query parameters
    const params = new URLSearchParams();

    // Add search query from route if present
    const rawSearch = route.query.search && route.query.search.toString();
    const trimmedSearch = rawSearch ? rawSearch.trim() : "";
    const hasSearch = Boolean(trimmedSearch);

    if (hasSearch) {
      // When searching, prioritize search over category filter
      // Search across all categories unless category is explicitly needed
      params.append("search", trimmedSearch);
      // Optionally include category if you want to search within a specific category
      // For now, we'll search across all categories when searching
    } else {
      // Add category filter if provided and no search
      if (categoryId) {
        params.append("category_id", categoryId);
      }
    }

    // Add price sorting
    if (filters.price === "high") {
      params.append("price_sort", "1"); // Highest price first
    } else if (filters.price === "low") {
      params.append("price_sort", "0"); // Lowest price first
    }

    // Add rating sorting
    if (filters.rating === "high") {
      params.append("rating_sort", "1"); // Highest rating first
    } else if (filters.rating === "low") {
      params.append("rating_sort", "0"); // Lowest rating first
    }

    // Add subcategory filter if active secondary tab is selected
    if (
      activeSecondaryTab.value &&
      activeSecondaryTab.value !== "all" &&
      !isNaN(activeSecondaryTab.value)
    ) {
      params.append("sub_category_id", activeSecondaryTab.value);
    }

    // Add city filter
    if (filters.city) {
      params.append("city_id", filters.city);
    }

    // Add location filter (nearest)
    if (filters.location) {
      params.append("lat", filters.location.lat);
      params.append("lng", filters.location.lng);
      params.append("nearest", "1");
    }

    // Add latest filter
    if (filters.latest) {
      params.append("latest", "1");
    }

    // Add pagination
    // params.append("per_page", "15");

    const url = `https://backend.wattani-sa.com/api/v1/adverts/search?${params.toString()}`;
    
    const token = getAuthToken();
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "lang": locale.value,
      "Accept-Language": locale.value,
    };
    
    const response = await fetch(url, { headers });
    const result = await response.json();

    if (result.key === "success" && result.data) {
      const adverts = result.data.data || [];
      const filteredAdverts =
        hasSearch && trimmedSearch
          ? adverts.filter((advert) => {
              const searchTerm = trimmedSearch.toLowerCase();
              const fieldsToCheck = [
                advert.name,
                advert.name_ar,
                advert.name_en,
                advert.title,
              ];
              return fieldsToCheck.some((field) =>
                field
                  ? field.toString().toLowerCase().includes(searchTerm)
                  : false
              );
            })
          : adverts;

      // Map adverts to products format
      productsByTab[categoryId] = filteredAdverts.map((advert) => ({
        id: advert.id,
        title: advert.name,
        price: advert.price ? `${advert.price}` : "0",
        rating: advert.average_rating,
        image: advert.attachment,
        location: advert?.city?.name,
        timeAgo: advert.date,
        owner: {
          name: advert.user?.name || t("services.user"),
          avatar: advert.user?.avatar,
        },
        isFav: advert.favorite || false,
        isSpecial: advert.isSpecial || false,
        description: advert.description || "",
        lat: advert.lat,
        lng: advert.lng,
        user_id: advert.user_id,
        ratings_count: advert.ratings_count,
      }));

      // Store pagination info
      paginationInfo.value = result.data.pagination || null;
    } else {
      productsByTab[categoryId] = [];
      paginationInfo.value = null;
    }
  } catch (error) {
    console.error("Error fetching adverts:", error);
    productsByTab[categoryId] = [];
    paginationInfo.value = null;
  } finally {
    stopProductsLoading();
  }
};

// Fetch sub-categories for active tab
const fetchSubCategories = async (categoryId) => {
  if (!categoryId) {
    secondaryTabs.value = [];
    activeSecondaryTab.value = null;
    return;
  }

  try {
    isLoadingSubCategories.value = true;
    const previousActiveSecondaryTab = activeSecondaryTab.value;
    const response = await fetch(
      `https://backend.wattani-sa.com/api/v1/sub-categories/${categoryId}`,
      {
        headers: {
          Accept: "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );
    const result = await response.json();

    if (result.key === "success" && Array.isArray(result.data)) {
      const mapped = result.data.map((item) => ({
        key: item.id?.toString(),
        label: getLocalizedLabel(item),
      }));

      secondaryTabs.value = [
        { key: "all", label: t("services.all") },
        ...mapped,
      ];
      if (
        previousActiveSecondaryTab &&
        secondaryTabs.value.some((tab) => tab.key === previousActiveSecondaryTab)
      ) {
        activeSecondaryTab.value = previousActiveSecondaryTab;
      } else {
        activeSecondaryTab.value = secondaryTabs.value[0]?.key || null;
      }
    } else {
      secondaryTabs.value = [{ key: "all", label: t("services.all") }];
      activeSecondaryTab.value = "all";
    }
  } catch (error) {
    console.error("Error fetching sub categories:", error);
    secondaryTabs.value = [{ key: "all", label: t("services.all") }];
    activeSecondaryTab.value = "all";
  } finally {
    isLoadingSubCategories.value = false;
  }
};

// Get user's geolocation
const getUserLocation = () => {
  return new Promise((resolve) => {
    if (!process.client || !navigator.geolocation) {
      // Use default location if geolocation is not available
      resolve({ lat: 26.2372, lng: 50.1321 });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // Use default location on error
        resolve({ lat: 26.2372, lng: 50.1321 });
      },
      { timeout: 5000 }
    );
  });
};

// Helper function to calculate time ago
const getTimeAgo = (dateString) => {
  if (!dateString) return t("services.time_ago.default");
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return t("services.time_ago.less_than_hour");
    if (diffInHours < 24)
      return t("services.time_ago.hours", { count: diffInHours });
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7)
      return t("services.time_ago.days", { count: diffInDays });
    const diffInWeeks = Math.floor(diffInDays / 7);
    return t("services.time_ago.weeks", { count: diffInWeeks });
  } catch (e) {
    return t("services.time_ago.default");
  }
};

// Prefer explicit course date/time (returned by courses details API), fallback to relative time.
const getCourseCardTime = (course) => {
  const date = course?.date;
  const time = course?.time;
  if (date && time) return `${date} - ${time}`;
  if (date) return `${date}`;
  if (course?.created_at) return getTimeAgo(course.created_at);
  return t("services.time_ago.default");
};

// Set active tab method
const setActiveTab = async (key) => {
  activeTab.value = key;
  // Reset pagination when switching tabs
  first.value = 0;
  // Update URL without navigation
 
};

// Set active secondary tab (UI only for now)
const setActiveSecondaryTab = async (key) => {
  activeSecondaryTab.value = key;
  // Reset pagination when switching subcategories
  first.value = 0;

  // If courses tab is active, refetch courses with new subcategory filter
  if (isCoursesTab(activeTab.value)) {
    productsByTab[activeTab.value] = [];
    await fetchCourses({}, activeTab.value);
  } else if (activeTab.value && !isExpertsTab(activeTab.value)) {
    // For other tabs (adverts), refetch with new subcategory
    productsByTab[activeTab.value] = [];
    await fetchAdverts(activeTab.value);
  }
};

// Pagination State
const rows = ref(12); // Items per page
const first = ref(0); // First item index

// Login prompt modal for visitors
const isLoginPromptVisible = ref(false);

// Products Data (mock data function - may not be used in production)
const createProducts = (title, price, image = "") => {
  return Array.from({ length: 20 }).map((_, index) => ({
    id: `${title.replace(/\s+/g, "-")}-${index}`,
    title,
    price,
    rating: "4.5",
    image,
    location: t("profile.cities.riyadh"),
    timeAgo:
      index === 1
        ? t("services.time_ago.hours", { count: 7 })
        : t("services.time_ago.default"),
    owner: {
      name: "عبد العزيز الجبيري",
      avatar: "",
    },
    isFav: false,
  }));
};

const productsByTab = reactive({});

// Loading states
const userLocation = ref({ lat: 26.2372, lng: 50.1321 }); // Default location (Dammam, Saudi Arabia)
const paginationInfo = ref(null); // Store API pagination info

const currentProducts = computed(() => {
  return productsByTab[activeTab.value] || [];
});

// Total products count
const totalProducts = computed(() => {
  return currentProducts.value.length;
});

// Paginated products
const paginatedProducts = computed(() => {
  const start = first.value;
  const end = start + rows.value;
  return currentProducts.value.slice(start, end);
});

// Pagination handler
const onPageChange = (event) => {
  first.value = event.first;
  rows.value = event.rows;
  // Scroll to top of products section
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Methods
const goToProduct = (product) => {
  if (!isAuthenticated.value) {
    isLoginPromptVisible.value = true;
    return;
  }

  // For experts, navigate to merchant page
    if (isExpertsTab(activeTab.value) || product.type === "expert") {
    // Merchant page expects the USER id (used for follow/rate/etc), not the consultant record id
    const merchantId = product?.user_id || product?.owner?.id || product?.id;
    navigateTo({
      path: `/merchant/${merchantId}`,
      query: {
        from: "services",
          price: product.price,
      },
    });
  } else if (isCoursesTab(activeTab.value) || product.type === "course") {
    // For courses, navigate to course page
    navigateTo({
      path: `/product/${product.id}`,
      query: {
        from: "courses",
        tab: activeTab.value, // Pass the tab ID so breadcrumb can return to correct tab
      },
    });
  } else {
    navigateTo({
      path: `/product/${product.id}`,
      query: {
        from: activeTab.value,
        tab: activeTab.value, // Pass the tab ID so breadcrumb can return to correct tab
      },
    });
  }
};

const handleLoginRedirect = () => {
  isLoginPromptVisible.value = false;
  navigateTo("/login");
};

const toggleFav = async (product) => {
  if (!isAuthenticated.value) {
    isLoginPromptVisible.value = true;
    return;
  }

  const productId = product?.id || product?.advert_id;

  if (!productId) {
    toast.add({
      severity: "error",
      summary: t("favorites.toast.error"),
      detail: t("favorites.errors.ad_id_missing"),
      life: 3000,
    });
    return;
  }

  if (isFavoriteToggling(productId)) return;

  const previousState = !!product.isFav;
  addTogglingFavorite(productId);

  try {
    // Determine if this is a course or advert based on product type or active tab
    const isCourse = product.type === 'course' || isCoursesTab(activeTab.value);
    const favoriteType = isCourse ? 'course' : 'advert';
    
    await toggleFavorite(productId, favoriteType);
    product.isFav = !previousState;
    toast.add({
      severity: "success",
      summary: t("favorites.toast.success"),
      detail: product.isFav
        ? t("favorites.success.added")
        : t("favorites.success.removed"),
      life: 2000,
    });
  } catch (error) {
    product.isFav = previousState;
    const errorMessage =
      error?.data?.msg || error?.message || t("favorites.errors.update_error");
    toast.add({
      severity: "error",
      summary: t("favorites.toast.error"),
      detail: errorMessage,
      life: 3000,
    });
  } finally {
    removeTogglingFavorite(productId);
  }
};

// Regions Modal State
const isRegionsModalOpen = ref(false);

// Regions Data
const regions = ref([
  { name: "المنطقة الاولي", selected: false },
  { name: "المنطقة الثانية", selected: false },
  { name: "المنطقة الثالثة", selected: false },
  { name: "المنطقة الرابعة", selected: false },
  { name: "المنطقة الخامسة", selected: false },
  { name: "المنطقة السادسة", selected: false },
  { name: "المنطقة السابعة", selected: false },
]);

// Modal Methods
const openRegionsModal = () => {
  isRegionsModalOpen.value = true;
  // Prevent body scroll
  if (process.client) {
    document.body.style.overflow = "hidden";
  }
};

const closeRegionsModal = () => {
  isRegionsModalOpen.value = false;
  // Restore body scroll
  if (process.client) {
    document.body.style.overflow = "";
  }
};

const toggleRegion = (index) => {
  regions.value[index].selected = !regions.value[index].selected;
};

const applyRegionFilter = () => {
  // Here you can add logic to filter products by selected regions
  const selectedRegions = regions.value.filter((r) => r.selected);
  closeRegionsModal();
};

// Filter Modal State
const isFilterModalOpen = ref(false);

// Cities State
const cities = ref([]);
const isLoadingCities = ref(false);

// Filter Form Data
const filterForm = ref({
  price: "",
  rating: "",
  city: "",
  nearest: "",
  latest: false,
});

// Fetch Cities
const fetchCities = async () => {
  try {
    isLoadingCities.value = true;
    const response = await fetch(
      "https://backend.wattani-sa.com/api/v1/cities",
      {
        headers: {
          Accept: "application/json",
          lang: locale.value,
          "Accept-Language": locale.value,
        },
      }
    );
    const result = await response.json();

    if (result.key === "success" && result.data) {
      cities.value = result.data;
    }
  } catch (error) {
    console.error("Error fetching cities:", error);
  } finally {
    isLoadingCities.value = false;
  }
};

// Filter Modal Methods
const openFilterModal = () => {
  isFilterModalOpen.value = true;
  // Fetch cities when modal opens if not already loaded
  if (cities.value.length === 0) {
    fetchCities();
  }
  // Prevent body scroll
  if (process.client) {
    document.body.style.overflow = "hidden";
  }
};

const closeFilterModal = () => {
  isFilterModalOpen.value = false;
  // Restore body scroll
  if (process.client) {
    document.body.style.overflow = "";
  }
};

const applyFilter = async () => {
  // Prepare filters object
  const filters = {
    price: filterForm.value.price,
    rating: filterForm.value.rating,
    city: filterForm.value.city,
    location: filterForm.value.nearest ? userLocation.value : null,
    latest: filterForm.value.latest,
  };

  // Reset pagination
  first.value = 0;

  // Check if experts tab is active
  if (isExpertsTab(activeTab.value)) {
    await fetchConsultants(filters, activeTab.value);
  } else if (isCoursesTab(activeTab.value)) {
    // Fetch courses with filters
    await fetchCourses(filters, activeTab.value);
  } else {
    // Fetch adverts with filters
    await fetchAdverts(activeTab.value, filters);
  }

  closeFilterModal();
};

// Toggle view mode between grid and list
const toggleViewMode = () => {
  viewMode.value = viewMode.value === "grid" ? "list" : "grid";
};

// Map Modal State
const isMapModalOpen = ref(false);

// Map Modal Methods
const openMapModal = () => {
  isMapModalOpen.value = true;
  // Prevent body scroll
  if (process.client) {
    document.body.style.overflow = "hidden";
  }
};

const closeMapModal = () => {
  isMapModalOpen.value = false;
  // Restore body scroll
  if (process.client) {
    document.body.style.overflow = "";
  }
};

const handleLocationConfirm = async (location) => {
  userLocation.value = {
    lat: location.lat,
    lng: location.lng,
  };
  // Update the nearest field with coordinates or address if available
  filterForm.value.nearest =
    location.address ||
    `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
  closeMapModal();
};

const handleShowNearestProduct = (product) => {
  // Navigate to the nearest product
  goToProduct(product);
};

// Watch for activeTab changes
watch(
  () => activeTab.value,
  async (newTab) => {
    if (!newTab) return;

    // Check if experts tab is active
    if (isExpertsTab(newTab)) {
      // For experts tab, fetch consultants
      if (!productsByTab[newTab] || productsByTab[newTab].length === 0) {
        await fetchConsultants({}, newTab);
      }
      // Don't fetch sub-categories for experts tab
      secondaryTabs.value = [];
      activeSecondaryTab.value = null;
    } else if (isCoursesTab(newTab)) {
      // For courses tab, fetch sub-categories first
      await fetchSubCategories(newTab);
      // Then fetch courses
      if (!productsByTab[newTab] || productsByTab[newTab].length === 0) {
        await fetchCourses({}, newTab);
      }
    } else {
      await fetchSubCategories(newTab);
      // Always refetch if there's a search query, otherwise only if no data exists
      if (route.query.search && route.query.search.trim()) {
        // Clear cached data when searching to force refetch
        productsByTab[newTab] = [];
        await fetchAdverts(newTab);
      } else if (!productsByTab[newTab] || productsByTab[newTab].length === 0) {
        await fetchAdverts(newTab);
      }
    }
  }
);

// Watch for search query changes
watch(
  () => route.query.search,
  async (newSearch, oldSearch) => {
    if (activeTab.value) {
      // Clear cached data and refetch when search query changes
      if (isExpertsTab(activeTab.value)) {
        productsByTab[activeTab.value] = [];
        await fetchConsultants({}, activeTab.value);
      } else if (isCoursesTab(activeTab.value)) {
        productsByTab[activeTab.value] = [];
        await fetchCourses({}, activeTab.value);
      } else {
        productsByTab[activeTab.value] = [];
        await fetchAdverts(activeTab.value);
      }
    }
  },
  { immediate: false }
);

// Refetch tabs in current language when locale changes
watch(
  () => locale.value,
  async () => {
    await fetchCategories();

    if (!activeTab.value || isExpertsTab(activeTab.value)) {
      secondaryTabs.value = [];
      activeSecondaryTab.value = null;
      return;
    }

    await fetchSubCategories(activeTab.value);
  }
);

// Clear cache when user returns to page to force refetch with updated favorites
onBeforeMount(() => {
  // Clear all cached products to force refetch with updated favorite states
  Object.keys(productsByTab).forEach(key => {
    productsByTab[key] = [];
  });
});

// Fetch categories on mount
onMounted(async () => {
  await fetchCategories();
  // If there's a search query on initial load, fetch adverts with search
  if (route.query.search && route.query.search.trim() && activeTab.value) {
    if (isExpertsTab(activeTab.value)) {
      productsByTab[activeTab.value] = [];
      await fetchConsultants({}, activeTab.value);
    } else if (isCoursesTab(activeTab.value)) {
      productsByTab[activeTab.value] = [];
      await fetchCourses({}, activeTab.value);
    } else {
      productsByTab[activeTab.value] = [];
      await fetchAdverts(activeTab.value);
    }
  } else if (activeTab.value && isExpertsTab(activeTab.value)) {
    // If experts tab is active on mount, fetch consultants
    await fetchConsultants({}, activeTab.value);
  } else if (activeTab.value && isCoursesTab(activeTab.value)) {
    // If courses tab is active on mount, fetch courses
    await fetchCourses({}, activeTab.value);
  }
});

</script>

<style scoped>
main {
  min-height: 60vh;
  background: transparent;
}

/* Tabs Container - Different behavior for small vs large screens */
.tabs-container {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  margin-bottom: 1rem;
}

/* Small screens: Horizontal scrolling */
@media (max-width: 767px) {
  .tabs-container {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE and Edge */
    gap: 0.75rem;
    margin-left: -0.75rem;
    margin-right: -0.75rem;
    padding-left: 0.75rem;
    padding-right: 0.75rem;
    margin-bottom: 1rem;
  }

  .tabs-container::-webkit-scrollbar {
    display: none; /* Chrome, Safari and Opera */
  }

  .tab-button-item {
    flex-shrink: 0;
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem;
    padding-bottom: 0.5rem;
  }
}

/* Tablet / medium desktop: keep tabs compact and scrollable */
@media (min-width: 768px) and (max-width: 1280px) {
  .tabs-container {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    flex-wrap: nowrap;
    gap: 0.85rem;
    margin-bottom: 1.25rem;
    padding-bottom: 0.2rem;
  }

  .tabs-container::-webkit-scrollbar {
    display: none;
  }

  .tab-button-item {
    flex: 0 0 auto;
    padding: 0.65rem 0.9rem;
    font-size: 0.95rem;
    padding-bottom: 0.65rem;
  }

  .secondary-tabs-container {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    flex-wrap: nowrap;
    padding-bottom: 0.2rem;
  }

  .secondary-tabs-container::-webkit-scrollbar {
    display: none;
  }
}

/* Large screens: wrapped and balanced spacing */
@media (min-width: 1281px) {
  .tabs-container {
    flex-wrap: wrap;
    gap: 0.9rem 1.4rem;
    margin-bottom: 1.25rem;
  }

  .tab-button-item {
    padding: 0.7rem 1rem;
    font-size: 1rem;
    padding-bottom: 0.7rem;
  }
}

/* Tab Button Styles */
.tab-button-item {
  font-weight: 600;
  border: none;
  background: none;
  color: #6b7280;
  position: relative;
  cursor: pointer;
  transition: color 0.2s ease;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}

.tab-button-item::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  border-radius: 100px;
  background: transparent;
  transition: background 0.2s ease;
}

.tab-button-item.active {
  color: #15c472;
}

.tab-button-item.active::after {
  background: #15c472;
}

.tab-button-item:hover {
  color: #15c472;
}

/* Secondary pill tabs */
.pill-button {
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #6b7280;
  min-height: 36px; /* Minimum touch target size for mobile */
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 640px) {
  .pill-button {
    min-height: 40px;
  }
}

.pill-button.pill-active {
  background: linear-gradient(90deg, #0a717e 0%, #15c472 100%);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 10px 20px rgba(21, 196, 114, 0.18);
}

.pill-button:hover {
  border-color: #15c472;
  color: #15c472;
}

.pill-button.pill-active:hover {
  border-color: transparent;
  color: #ffffff;
}

/* PrimeVue Paginator Custom Styles */
:deep(.p-paginator) {
  background: transparent;
  border: none;
  padding: 1rem 0;
}

:deep(.p-paginator .p-paginator-pages .p-paginator-page) {
  min-width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  margin: 0 0.25rem;
  color: #6b7280;
  background: white;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
}

:deep(.p-paginator .p-paginator-pages .p-paginator-page:hover) {
  background: #f3f4f6;
  border-color: #15c472;
  color: #15c472;
}

:deep(.p-paginator .p-paginator-pages .p-paginator-page.p-highlight) {
  background: #15c472;
  border-color: #15c472;
  color: white;
}

:deep(.p-paginator .p-paginator-prev, .p-paginator .p-paginator-next) {
  min-width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  margin: 0 0.25rem;
  color: #6b7280;
  background: white;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
}

:deep(
    .p-paginator .p-paginator-prev:hover,
    .p-paginator .p-paginator-next:hover
  ) {
  background: #f3f4f6;
  border-color: #15c472;
  color: #15c472;
}

:deep(
    .p-paginator .p-paginator-prev:disabled,
    .p-paginator .p-paginator-next:disabled
  ) {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Modal Animation */
@keyframes modal-fade {
  from {
    transform: scale(0.95);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

.animate-modal-fade {
  animation: modal-fade 0.3s ease-out;
}

/* Line clamp utility for text truncation */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  overflow: hidden;
}
</style>
