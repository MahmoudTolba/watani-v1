<template>
  <div>
    <ContactUs />
  </div>
</template>

<script setup>
import ContactUs from "~/components/ContactUs.vue";
definePageMeta({
  middleware: 'auth'
});
</script>

<style scoped></style>
