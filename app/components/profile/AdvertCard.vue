<script setup>
import { defineProps } from 'vue';

const { t } = useI18n();
const props = defineProps({
    listing: {
        type: Object,
        required: true
    }
})

const emit = defineEmits([
    'goToDetails',
    'toggleFav'
])



</script>

<template>
    <article
        class="card cursor-pointer rounded-xl border border-slate-300/20 bg-[#F8F9FA] overflow-hidden flex flex-col min-h-[360px] sm:min-h-[380px] transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(15,146,114,0.12)]"
        @click="emit('goToDetails', listing)">
        <div class="relative">
            <img :src="listing.image" :alt="listing.title"
                class="w-full h-[220px] sm:h-[260px] lg:h-[280px] object-cover block" />

            <button v-if="listing.isFav"
                class="card__fav absolute top-3 right-3 w-[42px] h-[42px] rounded-xl bg-white inline-flex items-center justify-center text-[#00a859] border-0 shadow-[0_8px_20px_rgba(0,0,0,0.08)] cursor-pointer transition active:scale-95"
                type="button" :aria-label="t('favorites.save_ad')" @click.stop="emit('toggleFav', listing)">
                <svg xmlns="http://www.w3.org/2000/svg" class="heart-icon w-[22px] h-[22px]" viewBox="0 0 24 24"
                    fill="currentColor">
                    <path
                        d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54Z" />
                </svg>
            </button>
            <button v-else
                class="card__fav absolute top-3 right-3 w-[42px] h-[42px] rounded-xl bg-white inline-flex items-center justify-center text-[grey] border-0 shadow-[0_8px_20px_rgba(0,0,0,0.08)] cursor-pointer transition active:scale-95"
                type="button" :aria-label="t('favorites.save_ad')" @click.stop="emit('toggleFav', listing)">
                <svg xmlns="http://www.w3.org/2000/svg" class="heart-icon w-[22px] h-[22px]" viewBox="0 0 24 24"
                    fill="currentColor">
                    <path
                        d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54Z" />
                </svg>
            </button>


        </div>

        <div class="px-4 sm:px-5 pt-4 pb-5 sm:pb-6 flex flex-col gap-2 flex-1">
            <div class="flex items-center justify-between gap-2 text-sm text-amber-500">
                <h3 class="m-0 text-lg sm:text-xl font-bold text-[#161616]">
                    {{ listing.title }}
                </h3>

                <div class="flex items-center gap-1">
                    <span class="text-base">★</span>
                    <span class="font-semibold text-gray-500">
                        {{ listing.rating }}
                    </span>
                </div>
            </div>

            <div class="text-base sm:text-lg font-bold text-[#15c472] flex items-center gap-1">
                <span>{{ listing.price }}</span>
                <img src="/icons/green-currency.svg" alt="" aria-hidden="true" class="w-4 h-4" />
            </div>

            <div class="flex items-start gap-3 sm:gap-4 text-sm text-gray-500 mt-1 flex-wrap">
                <div class="flex items-center gap-1">
                    <img src="/icons/location.svg" alt="" aria-hidden="true" class="w-4 h-4" />
                    <span class="text-[#161616] text-sm sm:text-base font-medium">{{ listing.location }}</span>
                </div>
                <div class="flex items-center gap-1">
                    <img src="/icons/clock.svg" alt="" aria-hidden="true" class="w-4 h-4" />
                    <span class="text-[#161616] text-sm sm:text-base font-medium">{{ listing.timeAgo }}</span>
                </div>
            </div>

            <div class="mt-3 flex items-center gap-2 font-semibold text-gray-800">
                <img :src="listing.owner.avatar" :alt="listing.owner.name"
                    class="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover" />
                <span class="text-[#161616] text-sm sm:text-base font-medium">{{ listing.owner.name }}</span>
            </div>
        </div>
    </article>
</template>

<style scoped lang="scss"></style>