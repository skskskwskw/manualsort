<script setup lang="ts">
import NavHeader from './components/NavHeader.vue';

</script>

<template>
  <NavHeader v-if="!$route.meta.hideHeader"></NavHeader>
  <main>
    <RouterView></RouterView>
  </main>
</template>

<style scoped>
  main {
    margin: 0 10px;
  }
</style>
