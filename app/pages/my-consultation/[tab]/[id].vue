<template>
  <div>
    <main class="p-3 sm:p-6 md:p-10 mx-2 sm:mx-4 md:mx-15">
      <!-- Breadcrumb -->
      <div class="w-full flex items-center justify-start gap-2 mb-4 sm:mb-6">
        <div
          class="w-full bg-white border border-gray-200 rounded-xl px-3 sm:px-6 py-3 sm:py-4 flex items-center gap-2">
          <NuxtLink to="/my-consultation" class="font-medium text-gray-700 hover:text-[#15C472] text-sm sm:text-base">
            {{ $t("my-consultation.detail.breadcrumb_root") }}
          </NuxtLink>
          <img src="/icons/arrow-route.svg" alt="arrow-route" class="w-3 h-3 sm:w-4 sm:h-4" />
          <NuxtLink :to="`/my-consultation?tab=${tabParam}`"
            class="font-medium text-gray-700 hover:text-[#15C472] text-sm sm:text-base">
            {{ tabLabel }}
          </NuxtLink>
          <img src="/icons/arrow-route.svg" alt="arrow-route" class="w-3 h-3 sm:w-4 sm:h-4" />
          <span class="text-black font-semibold text-sm sm:text-base">{{ $t("my-consultation.detail.breadcrumb_order")
            }}</span>
        </div>
      </div>

      <!-- Order Detail Content -->
      <section v-if="!isLoadingOrder && orderData" class="mb-4 sm:mb-6">
        <div class="rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
          <!-- Content for New Tab (جديدة) -->
          <template v-if="tabParam === 'new'">
            <!-- Video Call Interface -->
            <div class="mb-6 rounded-xl p-4 sm:p-6">
              <div class="relative w-full rounded-lg overflow-hidden">
                <section class="bg-white rounded-2xl mt-4 sm:mt-8 mb-4 sm:mb-6 overflow-hidden">
                  <div class="relative w-full h-[200px] sm:h-[250px] md:h-[30vw] min-h-[200px] rounded-lg">
                    <img :src="orderData.image" alt="product-banner"
                      class="w-full h-full object-cover rounded-lg" />
                  </div>
                </section>
              </div>
            </div>

            <!-- Order Details Section -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-4 sm:mb-6">
              <div class="flex items-center justify-between">
                <!-- Right Column - Labels -->
                <div class="space-y-4">
                  <div class="flex flex-col gap-1">
                    <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.order_number")
                      }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.status") }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.department")
                      }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.course_name")
                      }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.location") }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.price") }}</span>
                  </div>
                </div>

                <!-- Left Column - Values -->
                <div class="space-y-4">
                  <div class="flex flex-col gap-1">
                    <span class="text-black text-sm font-semibold">#{{ orderData.order_no || orderData.orderNumber }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="inline-block px-3 py-1 rounded-full text-sm font-semibold w-fit"
                      :class="getStatusClass(orderData.status_text || orderData.statusKey)">
                      {{ orderData.status_text || orderData.statusLabel }}
                    </span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black text-sm font-semibold">{{
                      orderData.department
                    }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black text-sm font-semibold">{{
                      orderData.courseName || $t("my-consultation.detail.course_fallback")
                    }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black text-sm font-semibold">{{
                      orderData.location
                    }}</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-black text-sm font-semibold flex items-center gap-1">
                      {{ orderData.price }}
                      <img src="/icons/green-currency.svg" alt="currency" class="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Cancel Order / Pay Button -->
            <div class="w-full">
              <button v-if="orderData.canCancel == true" @click="openCancelOrderModal" :disabled="isCancellingOrder"
                class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {{
                  isCancellingOrder
                    ? $t("my-consultation.detail.cancel_processing")
                    : $t("my-consultation.detail.cancel_button")
                }}
              </button>
              <button v-if="orderData.canPay == true" @click="openPaymentModal"
                class="w-full bg-linear-to-r from-[#0A717E] to-[#15C472] hover:opacity-90 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200">
                {{ $t("my-consultation.detail.pay_button") }}
              </button>
              <!-- Message if can't cancel and already paid -->
              <!-- <div v-if="!orderData.canCancel" class="w-full text-center text-gray-600 py-3">
                <p class="text-sm">{{ $t("my-consultation.detail.cannot_cancel_msg") || "لا يمكن إلغاء هذا الطلب" }}</p>
              </div> -->
            </div>
          </template>

          <!-- Content for Current Tab (حالية) -->
          <template v-else-if="tabParam === 'current'">
            <div class="gap-4 sm:gap-6 mb-4 sm:mb-6">
              <div class="mb-6 rounded-xl p-4 sm:p-6">
                <div class="relative w-full rounded-lg overflow-hidden">
                  <section class="bg-white rounded-2xl mt-4 sm:mt-8 mb-4 sm:mb-6 overflow-hidden">
                    <div class="relative w-full h-[200px] sm:h-[250px] md:h-[30vw] min-h-[200px] rounded-lg">
                      <img :src="orderData.image" alt="product-banner"
                        class="w-full h-full object-cover rounded-lg" />
                    </div>
                  </section>
                </div>
              </div>

              <!-- Order Details Section -->
              <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-4 sm:mb-6">
                <div class="flex items-center justify-between">
                  <!-- Right Column - Labels -->
                  <div class="space-y-4">
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.order_number")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.status") }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.department")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.course_name")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.location")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.price") }}</span>
                    </div>
                  </div>

                  <!-- Left Column - Values -->
                  <div class="space-y-4">
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">#{{ orderData.order_no || orderData.orderNumber }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="inline-block px-3 py-1 rounded-full text-sm font-semibold w-fit"
                        :class="getStatusClass(orderData.status_text || orderData.statusKey)">
                        {{ orderData.status_text || orderData.statusLabel }}
                      </span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.department
                      }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.courseName || $t("my-consultation.detail.course_fallback")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.location
                      }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold flex items-center gap-1">
                        {{ orderData.price }}
                        <img src="/icons/green-currency.svg" alt="currency" class="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- Content for Finished Tab (منتهية) -->
          <template v-else-if="tabParam === 'finished'">
            <div class="gap-4 sm:gap-6 mb-4 sm:mb-6">
              <div class="mb-6 rounded-xl p-4 sm:p-6">
                <div class="relative w-full rounded-lg overflow-hidden">
                  <section class="bg-white rounded-2xl mt-4 sm:mt-8 mb-4 sm:mb-6 overflow-hidden">
                    <div class="relative w-full h-[200px] sm:h-[250px] md:h-[30vw] min-h-[200px] rounded-lg">
                      <img :src="orderData.image" alt="product-banner"
                        class="w-full h-full object-cover rounded-lg" />
                    </div>
                  </section>
                </div>
              </div>

              <!-- Order Details Section -->
              <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-4 sm:mb-6">
                <div class="flex items-center justify-between">
                  <!-- Right Column - Labels -->
                  <div class="space-y-4">
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.order_number")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.status") }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.department")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.course_name")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.location")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.price") }}</span>
                    </div>
                  </div>

                  <!-- Left Column - Values -->
                  <div class="space-y-4">
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">#{{ orderData.order_no || orderData.orderNumber }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="inline-block px-3 py-1 rounded-full text-sm font-semibold w-fit"
                        :class="getStatusClass(orderData.status_text || orderData.statusKey)">
                        {{ orderData.status_text || orderData.statusLabel }}
                      </span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.department
                      }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.courseName || $t("my-consultation.detail.course_fallback")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.location
                      }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold flex items-center gap-1">
                        {{ orderData.price }}
                        <img src="/icons/green-currency.svg" alt="currency" class="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Rating Section -->
              <div class="w-full mt-4 sm:mt-6">
                <!-- Rating Button (shown when not rated and order is completed) -->
                <button v-if="!hasRating && orderData.statusKey === 'completed'" @click="openRatingModal"
                  class="w-full bg-linear-to-r from-[#0A717E] to-[#15C472] hover:opacity-90 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200">
                  {{ $t("my-consultation.detail.rating_button") }}
                </button>

                <!-- Rating Display (shown when rated) -->
                <div v-else class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
                  <h2 class="text-lg font-bold text-black mb-4">
                    {{ $t("my-consultation.detail.rating_title") }}
                  </h2>
                  <div class="flex items-center gap-6 mb-4">
                    <span class="text-gray-600 text-sm mr-2">
                      {{ $t("my-consultation.detail.rating_username") }}: {{ orderData.user?.name || orderData.rawData?.user?.name || "" }}
                    </span>
                    <div class="flex items-center gap-1">
                      <span v-for="star in 5" :key="star" class="text-2xl" :class="star <= userRating.stars
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                        ">
                        ★
                      </span>

                    </div>
                    <span class="text-gray-600 text-sm">{{
                      $t("my-consultation.detail.rating_score", { score: userRating.stars })
                    }}</span>
                  </div>
                  <p class="text-gray-700 text-sm sm:text-base leading-relaxed">
                    {{ userRating.comment }}
                  </p>
                </div>
              </div>
            </div>
          </template>

          <!-- Content for Canceled Tab (ملغية) -->
          <template v-else-if="tabParam === 'canceled'">
            <div class=" gap-4 sm:gap-6 mb-4 sm:mb-6">

              <div class="mb-6 rounded-xl p-4 sm:p-6">
                <div class="relative w-full rounded-lg overflow-hidden">
                  <section class="bg-white rounded-2xl mt-4 sm:mt-8 mb-4 sm:mb-6 overflow-hidden">
                    <div class="relative w-full h-[200px] sm:h-[250px] md:h-[30vw] min-h-[200px] rounded-lg">
                      <img :src="orderData.image" alt="product-banner"
                        class="w-full h-full object-cover rounded-lg" />
                    </div>
                  </section>
                </div>
              </div>

              <!-- Order Details Section -->
              <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-4 sm:mb-6">
                <div class="flex items-center justify-between">
                  <!-- Right Column - Labels -->
                  <div class="space-y-4">
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.order_number")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.status") }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.department")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.course_name")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.location")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black-600 text-md font-medium">{{ $t("my-consultation.labels.price") }}</span>
                    </div>
                  </div>

                  <!-- Left Column - Values -->
                  <div class="space-y-4">
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">#{{ orderData.order_no || orderData.orderNumber }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="inline-block px-3 py-1 rounded-full text-sm font-semibold w-fit"
                        :class="getStatusClass(orderData.status_text || orderData.statusKey)">
                        {{ orderData.status_text || orderData.statusLabel }}
                      </span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.department
                      }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.courseName || $t("my-consultation.detail.course_fallback")
                        }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold">{{
                        orderData.location
                      }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-black text-sm font-semibold flex items-center gap-1">
                        {{ orderData.price }}
                        <img src="/icons/green-currency.svg" alt="currency" class="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>



            <!-- Order Description -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
              <h2 class="text-lg font-bold text-black mb-4">
                {{ $t("my-consultation.detail.description_title") }}
              </h2>
              <p class="text-gray-700 text-sm sm:text-base leading-relaxed">
                {{ orderData.description }}
              </p>
            </div>
          </template>
        </div>
      </section>

      <!-- Loading Skeleton -->
      <section v-else class="mb-4 sm:mb-6">
        <div class="rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 bg-white border border-gray-200 animate-pulse">
          <div class="h-6 w-32 bg-gray-200 rounded mb-4"></div>
          <div class="space-y-3">
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </section>
    </main>

    <!-- Payment Modal -->
    <Teleport to="body">
      <div v-if="isPaymentModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog" aria-modal="true" aria-labelledby="payment-modal-title" @click.self="closePaymentModal">
        <div class="w-full max-w-3xl rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden">
          <!-- Header -->
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 id="payment-modal-title" class="text-xl font-bold text-black text-right">
              {{ $t("my-consultation.detail.payment_title") }}
            </h2>
          </div>

          <!-- Content -->
          <div class="p-6">
            <!-- Payment Method Options -->
            <div class="space-y-4">
              <!-- Wallet Option -->
              <div @click="selectedPaymentMethod = 'wallet'"
                class="flex items-center gap-3 p-4 rounded-lg cursor-pointer transition-all" :class="selectedPaymentMethod === 'wallet'
                    ? 'bg-gray-50 border-2 border-[#15C472]'
                    : 'bg-gray-50 border-2 border-gray-200'
                  ">
                <label for="wallet" class="flex-1 flex items-center gap-2 justify-start cursor-pointer">
                  <img src="/icons/wallet-icon.svg" alt="wallet" class="w-8 h-8" />
                  <span class="text-black font-medium text-right">
                    {{ $t("my-consultation.detail.payment_wallet") }}
                  </span>
                </label>
                <input type="radio" id="wallet" v-model="selectedPaymentMethod" value="wallet"
                  class="w-5 h-5 cursor-pointer accent-[#15C472]" />
              </div>

              <!-- Electronic Payment Option -->
              <div @click="selectedPaymentMethod = 'electronic'"
                class="flex items-center gap-3 p-4 rounded-lg cursor-pointer transition-all" :class="selectedPaymentMethod === 'electronic'
                    ? 'bg-gray-50 border-2 border-[#15C472]'
                    : 'bg-gray-50 border-2 border-gray-200'
                  ">
                <label for="electronic" class="flex-1 flex items-center justify-start gap-2 cursor-pointer">
                  <img src="/icons/epay-icon.svg" alt="electronic payment" class="w-8 h-8" />
                  <span class="text-black font-medium text-right">
                    {{ $t("my-consultation.detail.payment_electronic") }}
                  </span>
                </label>
                <input type="radio" id="electronic" v-model="selectedPaymentMethod" value="electronic"
                  class="w-5 h-5 cursor-pointer accent-[#15C472]" />
              </div>
            </div>
          </div>

          <!-- Footer with confirm button -->
          <div class="px-6 pb-6">
            <button type="button"
              class="w-full bg-linear-to-r from-[#0A717E] to-[#15C472] text-white font-semibold py-3 rounded-lg shadow-sm hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="isProcessingPayment" @click="handlePayment">
              {{
                isProcessingPayment
                  ? $t("my-consultation.detail.payment_processing")
                  : $t("my-consultation.detail.payment_confirm")
              }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>




    <!-- Rating Modal -->
    <Teleport to="body">
      <div v-if="isRatingModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog" aria-modal="true" aria-labelledby="rating-modal-title" @click.self="closeRatingModal">
        <div class="w-full max-w-2xl rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden">


          <!-- Content -->
          <div class="p-6">
            <!-- Star Rating -->
            <div class="mb-6 flex items-center justify-center">

              <div class="flex items-center gap-2 justify-end">
                <button v-for="star in 5" :key="star" @click="selectedStars = star"
                  class="text-3xl hover:scale-110 transition-transform cursor-pointer" :class="star <= selectedStars
                      ? 'text-yellow-400'
                      : 'text-gray-300'
                    ">
                  ★
                </button>
                <!-- <span class="text-gray-600 text-sm mr-2"
                  >{{ selectedStars }}.0</span 
                 > -->
              </div>
            </div>

            <!-- Rating Comment -->
            <div class="mb-6">

              <input id="rating-comment" v-model="ratingComment"
                :placeholder="$t('my-consultation.detail.rating_placeholder')" rows="6"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg text-right resize-none focus:outline-none focus:ring-2 focus:ring-[#15C472] focus:border-transparent"></input>
            </div>
          </div>

          <!-- Footer with buttons -->
          <div class="px-6 pb-6 flex gap-3">
            <!-- <button
              type="button"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg transition-colors"
              @click="closeRatingModal"
            >
              إلغاء
            </button> -->
            <button type="button"
              class="flex-1 bg-linear-to-r from-[#0A717E] to-[#15C472] text-white font-semibold py-3 rounded-lg shadow-sm hover:opacity-90 transition-all duration-200"
              :disabled="isSubmittingRating" :class="isSubmittingRating ? 'opacity-75 cursor-not-allowed' : ''"
              @click="submitRating">
              {{
                isSubmittingRating
                  ? $t("my-consultation.detail.rating_submitting")
                  : $t("my-consultation.detail.rating_submit")
              }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Cancellation Modal -->
    <Teleport to="body">
      <div v-if="isCancellationModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog" aria-modal="true" aria-labelledby="cancellation-modal-title" @click.self="closeCancelOrderModal">
        <div class="w-full max-w-2xl rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden">
          <!-- Header -->
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 id="cancellation-modal-title" class="text-xl font-bold text-black text-right">
              {{ $t("my-consultation.detail.cancel_title") }}
            </h2>
          </div>

          <!-- Content -->
          <div class="p-6">
            <p class="text-gray-700 mb-4 text-right">
              {{ $t("my-consultation.detail.cancel_prompt") }}
            </p>
            <!-- Cancellation Reasons -->
            <div class="space-y-3">
              <div v-for="reason in cancellationReasons" :key="reason.id || reason.reason_id"
                @click="selectedCancellationReason = reason.id || reason.reason_id"
                class="flex items-center gap-3 p-4 rounded-lg cursor-pointer transition-all" :class="selectedCancellationReason === (reason.id || reason.reason_id)
                    ? 'bg-gray-50 border-2 border-[#15C472]'
                    : 'bg-gray-50 border-2 border-gray-200'
                  ">
                <label :for="`reason-${reason.id || reason.reason_id}`"
                  class="flex-1 flex items-center justify-start cursor-pointer">
                  <span class="text-black font-medium text-right">
                    {{ getReasonLabel(reason) }}
                  </span>
                </label>
                <input type="radio" :id="`reason-${reason.id || reason.reason_id}`"
                  :value="reason.id || reason.reason_id" v-model="selectedCancellationReason"
                  class="w-5 h-5 cursor-pointer accent-[#15C472]" />
              </div>
            </div>
          </div>

          <!-- Footer with buttons -->
          <div class="px-6 pb-6 flex gap-3">
            <button type="button"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg transition-colors"
              @click="closeCancelOrderModal">
              {{ $t("my-consultation.detail.cancel_close") }}
            </button>
            <button type="button"
              class="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="isCancellingOrder || !selectedCancellationReason" @click="cancelOrder">
              {{
                isCancellingOrder
                  ? $t("my-consultation.detail.cancel_processing")
                  : $t("my-consultation.detail.cancel_confirm")
              }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth'
});
import { computed, ref, watch, onBeforeUnmount, onMounted } from "vue";
import { useRoute } from "#imports";
import { useToast } from "primevue/usetoast";

const route = useRoute();
const toast = useToast();
const { t: $t, locale } = useI18n();
const isArabic = computed(() => locale.value === "ar");
const orderId = route.params.id;
const tabParam = route.params.tab || "new";

// Course ID for rating API - fallback to 2 if route param is not numeric
const courseId = computed(() => {
  const parsedId = Number(route.params.id);
  return Number.isFinite(parsedId) && parsedId > 0 ? parsedId : 2;
});

// Tab labels mapping (localized)
const tabLabels = computed(() => ({
  new: $t("my-consultation.tabs.new"),
  current: $t("my-consultation.tabs.current"),
  finished: $t("my-consultation.tabs.finished"),
  canceled: $t("my-consultation.tabs.canceled"),
}));

const tabLabel = computed(() => tabLabels.value[tabParam] || $t("my-consultation.tabs.new"));

// Get order data using composable
// TODO: When API is ready, make this async:
// const { getOrderById } = useOrders();
// const orderData = ref(await getOrderById(orderId, tabParam));
const { getOrderById } = useOrders();
const fallbackOrderData = getOrderById(orderId, tabParam);
const orderData = ref(null);
const isLoadingOrder = ref(false);
const orderError = ref(null);

const pickFirst = (...values) => values.find((val) => val !== undefined && val !== null && val !== "") || "";

const getStatusKey = (status) => {
  if (!status) return "unknown";
  const raw = status.toString().trim();
  const lower = raw.toLowerCase();
  const map = {
    new: "new",
    pending: "new",
    current: "current",
    accepted: "current",
    accepted_order: "current",
    completed: "completed",
    finished: "completed",
    done: "completed",
    cancelled: "canceled",
    canceled: "canceled",
    rejected: "canceled",
    "4": "completed", // Status code 4 = completed/finished
    "معلق": "new",
    "تم القبول": "current",
    "منتهي": "completed",
    "ملغي": "canceled",
  };

  return map[lower] || map[raw] || "unknown";
};

const getStatusLabel = (statusKey, fallback = "") => {
  const key = statusKey || "unknown";
  const translated = $t(`my-consultation.status.${key}`);
  return translated || fallback || $t("my-consultation.status.unknown");
};

const formatOrderData = (data = {}, fallback = {}) => {
  const statusKey = getStatusKey(data.status_text || data.status || data.state || fallback.status);
  const statusLabel = getStatusLabel(statusKey, data.status_text || data.status || data.state || fallback.status);

  const courseName = isArabic.value
    ? pickFirst(
      data.course?.title_ar,
      data.course?.name_ar,
      data.course_name_ar,
      data.course_name,
      data.course?.title,
      data.course?.name,
      fallback.courseName
    )
    : pickFirst(
      data.course?.title_en,
      data.course?.name_en,
      data.course_name_en,
      data.course_name,
      data.course?.title,
      data.course?.name,
      data.course?.title_ar,
      data.course?.name_ar,
      fallback.courseName
    );

  const department = isArabic.value
    ? pickFirst(
      data.department_name_ar,
      data.department_ar,
      data.department,
      data.department_name,
      fallback.department,
      $t("my-consultation.fallbacks.department")
    )
    : pickFirst(
      data.department_name_en,
      data.department_en,
      data.department,
      data.department_name,
      data.department_name_ar,
      fallback.department,
      $t("my-consultation.fallbacks.department")
    );

  const description = isArabic.value
    ? pickFirst(
      data.description_ar,
      data.course?.description_ar,
      data.description,
      fallback.description
    )
    : pickFirst(
      data.description_en,
      data.course?.description_en,
      data.description,
      data.course?.description_ar,
      fallback.description
    );

  // Get course image from API response
  const image = pickFirst(
    data.course?.image,
    data.image,
    data.course?.attachment,
    data.attachment,
    data.course?.cover_image,
    fallback.image,
    "/images/product-banner.png"
  );

  return {
    orderNumber: pickFirst(data.order_no, data.order_number, data.id, fallback.orderNumber, fallback.id, $t("my-consultation.fallbacks.order_number")),
    order_no: data.order_no || data.order_number || data.id?.toString(),
    statusLabel,
    status_text: data.status_text || statusLabel,
    statusKey,
    department,
    courseName,
    location: pickFirst(data.location, data.city, data.course?.location, fallback.location),
    price: pickFirst(data.price, data.cost, data.amount, data.total, fallback.price, "0"),
    description,
    image,
    orderId: pickFirst(data.id, data.order_id, fallback.orderId, Number(orderId)),
    courseId: pickFirst(data.course_id, data.course?.id, fallback.courseId, courseId.value),
    consultantId: pickFirst(data.consultant_id, data.consultant?.id, data.user_id, data.user?.id, fallback.consultantId),
    canCancel: data.can_cancel !== undefined ? data.can_cancel : true,
    canPay: data.can_pay !== undefined ? data.can_pay : false,
    canRate: data.can_rate !== undefined ? data.can_rate : false,
    rating: data.rating || null,
    user: data.user || null,
    rawData: data,
  };
};

const buildAuthHeaders = (includeContentType = true) => {
  const headers = {
    "X-API-KEY": "5f43766dcd92b8c3e7639d2a8791063c",
    lang: locale.value || "en",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };

  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }

  let token = null;
  try {
    const userStore = useState("auth.user");
    token = userStore?.value?.token || userStore?.value?.access_token || null;
  } catch (e) {
    // ignore if store not available
  }

  if (!token && process.client) {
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

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
};

const fetchCourseOrder = async () => {
  isLoadingOrder.value = true;
  orderError.value = null;

  try {
    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/course-orders/${orderId}`,
      {
        method: "GET",
        headers: buildAuthHeaders(),
      }
    );

    if (response?.key === "success" && response?.data) {
      const data = response.data;
      orderData.value = formatOrderData(data, fallbackOrderData);
      
      // Check if there's a rating in the data
      if (data.rating && data.rating.id) {
        hasRating.value = true;
        userRating.value = {
          stars: data.rating.rate || data.rating.stars || 0,
          comment: data.rating.comment || data.rating.comment_text || "",
        };
      } else {
        hasRating.value = false;
        userRating.value = {
          stars: 0,
          comment: "",
        };
      }
    } else {
      throw new Error(response?.msg || $t("my-consultation.detail.errors.fetch_order"));
    }
  } catch (err) {
    console.error("Error fetching course order:", err);
    orderError.value =
      err?.data?.message ||
      err?.message ||
      err?.data?.msg ||
      $t("my-consultation.detail.errors.load_order");
    toast.add({
      severity: "error",
      summary: $t("my-consultation.detail.toasts.error"),
      detail: orderError.value,
      life: 3000,
    });
    orderData.value = formatOrderData(fallbackOrderData, fallbackOrderData);
  } finally {
    isLoadingOrder.value = false;
  }
};

function getStatusClass(statusKeyOrText) {
  if (!statusKeyOrText) return "bg-gray-100 text-gray-800";
  
  const normalized = statusKeyOrText.toString().toLowerCase().trim();
  
  // Map status text to classes
  if (normalized.includes("جديدة") || normalized.includes("new") || normalized.includes("معلق") || normalized === "new") {
    return "bg-yellow-100 text-yellow-800";
  } else if (normalized.includes("حالية") || normalized.includes("current") || normalized.includes("تم القبول") || normalized === "current") {
    return "bg-green-100 text-green-800";
  } else if (normalized.includes("منتهي") || normalized.includes("completed") || normalized.includes("finished") || normalized.includes("مدفوع") || normalized === "completed") {
    return "bg-blue-100 text-blue-800";
  } else if (normalized.includes("ملغي") || normalized.includes("canceled") || normalized.includes("cancelled") || normalized.includes("مرفوض") || normalized === "canceled") {
    return "bg-red-100 text-red-800";
  }
  
  // Fallback to statusKey mapping
  const statusClasses = {
    new: "bg-yellow-100 text-yellow-800",
    current: "bg-green-100 text-green-800",
    completed: "bg-blue-100 text-blue-800",
    canceled: "bg-red-100 text-red-800",
  };
  return statusClasses[normalized] || "bg-gray-100 text-gray-800";
}

// Order cancellation state
const isOrderCancelled = ref(false);
const cancellationReasons = ref([]);
const selectedCancellationReason = ref(null);
const isCancellationModalOpen = ref(false);
const isCancellingOrder = ref(false);

// Payment modal state
const isPaymentModalOpen = ref(false);
const selectedPaymentMethod = ref("wallet");
const isProcessingPayment = ref(false);

// Rating modal state
const isRatingModalOpen = ref(false);
const selectedStars = ref(0);
const ratingComment = ref("");
const hasRating = ref(false);
const userRating = ref({
  stars: 0,
  comment: "",
});
const isSubmittingRating = ref(false);

// Fetch cancellation reasons
const fetchCancellationReasons = async () => {
  try {
    const response = await $fetch(
      "https://backend.wattani-sa.com/api/v1/course-order-cancellation-reasons",
      {
        method: "GET",
        headers: buildAuthHeaders(),
      }
    );

    if (response?.key === "success" && response?.data) {
      cancellationReasons.value = Array.isArray(response.data)
        ? response.data
        : response.data.reasons || [];
    }
  } catch (err) {
    console.error("Error fetching cancellation reasons:", err);
    // Set default reasons if API fails
    cancellationReasons.value = [
      { id: 1, reason_ar: "غير مناسب", reason_en: "Not suitable" },
      { id: 2, reason_ar: "غير متاح", reason_en: "Not available" },
      { id: 3, reason_ar: "أسباب أخرى", reason_en: "Other reasons" },
    ];
  }
};

const getReasonLabel = (reason) => {
  if (!reason) return "";
  return (
    (isArabic.value
      ? reason.reason_ar || reason.name_ar || reason.reason
      : reason.reason_en || reason.name_en || reason.reason) ||
    reason.name ||
    ""
  );
};

// Cancel order function
const openCancelOrderModal = async () => {
  if (cancellationReasons.value.length === 0) {
    await fetchCancellationReasons();
  }
  isCancellationModalOpen.value = true;
};

const closeCancelOrderModal = () => {
  isCancellationModalOpen.value = false;
  selectedCancellationReason.value = null;
};

const cancelOrder = async () => {
  if (!selectedCancellationReason.value) {
    toast.add({
      severity: "warn",
      summary: $t("my-consultation.detail.toasts.warning"),
      detail: $t("my-consultation.detail.warnings.select_reason"),
      life: 3000,
    });
    return;
  }

  isCancellingOrder.value = true;

  try {
    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/course-orders/${orderId}/cancel`,
      {
        method: "POST",
        headers: buildAuthHeaders(),
        body: {
          cancellation_reason_id: selectedCancellationReason.value,
        },
      }
    );

    if (response?.key === "success") {
      toast.add({
        severity: "success",
        summary: $t("my-consultation.detail.toasts.success"),
        detail: response?.msg || $t("my-consultation.detail.success.cancelled"),
        life: 3000,
      });
      isOrderCancelled.value = true;
      closeCancelOrderModal();
      // Refresh order data
      await fetchCourseOrder();
    } else if (response?.key === "fail") {
      // Handle fail response from API
      toast.add({
        severity: "warn",
        summary: $t("my-consultation.detail.toasts.warning"),
        detail: response?.msg || $t("my-consultation.detail.errors.cannot_cancel"),
        life: 4000,
      });
      closeCancelOrderModal();
    } else {
      throw new Error(response?.msg || $t("my-consultation.detail.errors.cancel"));
    }
  } catch (err) {
    console.error("Error cancelling order:", err);
    const errorMessage =
      err?.data?.msg ||
      err?.data?.message ||
      err?.message ||
      $t("my-consultation.detail.errors.cancel_generic");
    toast.add({
      severity: "error",
      summary: $t("my-consultation.detail.toasts.error"),
      detail: errorMessage,
      life: 3000,
    });
  } finally {
    isCancellingOrder.value = false;
  }
};

// Payment modal functions
const openPaymentModal = () => {
  isPaymentModalOpen.value = true;
};

const closePaymentModal = () => {
  isPaymentModalOpen.value = false;
  // Reset payment method selection when closing
  selectedPaymentMethod.value = "wallet";
};

const handlePayment = async () => {
  if (!selectedPaymentMethod.value) {
    toast.add({
      severity: "warn",
      summary: $t("my-consultation.detail.toasts.warning"),
      detail: $t("my-consultation.detail.warnings.select_payment"),
      life: 3000,
    });
    return;
  }

  isProcessingPayment.value = true;

  try {
    // Map payment method to backend numeric codes (aligned with other payment flows)
    // wallet = 2, electronic/online = 4
    const paymentMethodId =
      selectedPaymentMethod.value === "wallet" ? 2 : 4;

    // Use form-data as other payment endpoints expect
    const body = new FormData();
    body.append("payment_methods", String(paymentMethodId));
    body.append("lang", locale.value || "en");
    body.append("iso", "SA");

    const headers = buildAuthHeaders();
    // Let the browser set the correct multipart boundary
    if (headers && headers["Content-Type"]) {
      delete headers["Content-Type"];
    }

    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/course-orders/${orderId}/pay`,
      {
        method: "POST",
        headers,
        body,
      }
    );

    if (response?.key === "success") {
      toast.add({
        severity: "success",
        summary: $t("my-consultation.detail.toasts.success"),
        detail: response?.msg || $t("my-consultation.detail.success.paid"),
        life: 3000,
      });
      closePaymentModal();
      isOrderCancelled.value = false;
      // Refresh order data
      await fetchCourseOrder();
    } else {
      throw new Error(response?.msg || $t("my-consultation.detail.errors.pay"));
    }
  } catch (err) {
    console.error("Error processing payment:", err);
    const errorMessage =
      err?.data?.msg ||
      err?.data?.message ||
      err?.message ||
      $t("my-consultation.detail.errors.pay_generic");
    toast.add({
      severity: "error",
      summary: $t("my-consultation.detail.toasts.error"),
      detail: errorMessage,
      life: 3000,
    });
  } finally {
    isProcessingPayment.value = false;
  }
};

// Rating modal functions
const openRatingModal = () => {
  isRatingModalOpen.value = true;
  selectedStars.value = 0;
  ratingComment.value = "";
};

const closeRatingModal = () => {
  isRatingModalOpen.value = false;
  selectedStars.value = 0;
  ratingComment.value = "";
};

const submitRating = async () => {
  if (selectedStars.value === 0 || !ratingComment.value.trim()) {
    toast.add({
      severity: "warn",
      summary: $t("my-consultation.detail.toasts.warning"),
      detail: $t("my-consultation.detail.warnings.select_rating"),
      life: 3000,
    });
    return;
  }

  isSubmittingRating.value = true;

  try {
    const headers = buildAuthHeaders();

    // Determine rateable_type and rateable_id
    // Try "order" instead of "course_order" - API might expect this format
    let rateableType = "order";
    let rateableId = orderData.value?.orderId || orderData.value?.rawData?.id || Number(orderId) || courseId.value;

    // Ensure rateableId is a number
    rateableId = Number(rateableId);

    if (!rateableId || isNaN(rateableId)) {
      throw new Error($t("my-consultation.detail.errors.rating_invalid_id"));
    }

    // API expects form-data based on the image showing form-data format
    const formData = new FormData();
    formData.append('comment', ratingComment.value);
    formData.append('rateable_type', rateableType);
    formData.append('rateable_id', rateableId.toString());
    formData.append('rate', selectedStars.value.toString());

    // Remove Content-Type header to let browser set it with boundary for FormData
    const { 'Content-Type': _, ...formHeaders } = headers;

    // Use the course ID for rating endpoint
    const courseIdForRating = orderData.value?.courseId || courseId.value;

    const response = await $fetch(
      `https://backend.wattani-sa.com/api/v1/courses/${courseIdForRating}/rate`,
      {
        method: "POST",
        headers: formHeaders,
        body: formData,
      }
    );

    if (response?.key === "success") {
      userRating.value = {
        stars: selectedStars.value,
        comment: ratingComment.value,
      };
      hasRating.value = true;
      toast.add({
        severity: "success",
        summary: $t("my-consultation.detail.toasts.success"),
        detail: response?.msg || $t("my-consultation.detail.success.rated"),
        life: 3000,
      });
      closeRatingModal();
    } else {
      throw new Error(response?.msg || $t("my-consultation.detail.errors.rating_submit"));
    }
  } catch (err) {
    console.error("=== Error submitting rating ===", err);
    console.error("Error response:", JSON.stringify(err, null, 2));
    console.error("Error data:", err?.data);
    console.error("Error message:", err?.message);
    console.error("Error response data msg:", err?.data?.msg);

    const isUnauthenticated =
      err?.data?.key === "unauthenticated" ||
      err?.data?.msg?.includes("يرجى اعادة تسجيل الدخول");

    // Get the actual error message from API
    const errorMessage =
      err?.data?.msg ||
      err?.data?.message ||
      err?.message ||
      $t("my-consultation.detail.errors.rating_generic");

    console.error("Final error message:", errorMessage);

    toast.add({
      severity: "error",
      summary: $t("my-consultation.detail.toasts.error"),
      detail: isUnauthenticated
        ? $t("my-consultation.detail.errors.unauthenticated_rating")
        : errorMessage,
      life: 5000,
    });

    if (isUnauthenticated) {
      setTimeout(() => {
        navigateTo("/login");
      }, 500);
    }
  } finally {
    isSubmittingRating.value = false;
  }
};

// Prevent body scroll when modal is open (client-side only)
const updateBodyOverflow = (isOpen) => {
  if (process.client && typeof document !== "undefined") {
    document.body.style.overflow = isOpen ? "hidden" : "";
  }
};

// Watch for payment modal
watch(
  () => isPaymentModalOpen.value,
  (isOpen) => {
    updateBodyOverflow(isOpen || isRatingModalOpen.value);
  },
  { immediate: true }
);

// Watch for rating modal
watch(
  () => isRatingModalOpen.value,
  (isOpen) => {
    updateBodyOverflow(isOpen || isPaymentModalOpen.value || isCancellationModalOpen.value);
  },
  { immediate: true }
);

// Watch for cancellation modal
watch(
  () => isCancellationModalOpen.value,
  (isOpen) => {
    updateBodyOverflow(isOpen || isPaymentModalOpen.value || isRatingModalOpen.value);
  },
  { immediate: true }
);

// Re-localize order data when language changes
watch(
  () => locale.value,
  () => {
    if (orderData.value) {
      orderData.value = formatOrderData(orderData.value.rawData || fallbackOrderData, fallbackOrderData);
    }
  }
);

onMounted(async () => {
  await fetchCourseOrder();
  if (isPaymentModalOpen.value || isRatingModalOpen.value) {
    updateBodyOverflow(true);
  }
});

onBeforeUnmount(() => {
  updateBodyOverflow(false);
});
</script>

<style scoped>
main {
  min-height: 60vh;
  background: transparent;
}

/* Custom radio button styling */
input[type="radio"] {
  accent-color: #15c472;
}

input[type="radio"]:checked {
  background-color: #15c472;
  border-color: #15c472;
}
</style>
