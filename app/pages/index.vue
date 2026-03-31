<template>
  <div>
    <SwiperSection class="mt-10" />
    <AboutUs class="" />
    <Favorits />
    <MobileSection class="mb-15" />
    <ContactUs class="mb-15" />
  </div>
</template>

<script setup>
import SwiperSection from "~/components/swiperSection.vue";
import AboutUs from "~/components/aboutUs.vue";
import MobileSection from "~/components/mobileSection.vue";
import ContactUs from "~/components/ContactUs.vue";

// definePageMeta({
//   middleware: 'auth'
// });


</script>

<style scoped></style>
