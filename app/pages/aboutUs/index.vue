<template>
  <div>
    <aboutUs />
    <mobileSection />
    <ContactUs />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth'
});
</script>

<style scoped></style>
