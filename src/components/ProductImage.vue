<template>
  <img v-if="product.image && !failed" :src="product.image" :alt="product.name"
       :loading="lazy ? 'lazy' : 'eager'" @error="failed = true">
  <img v-else-if="product.id === 8" src="../assets/headphones.svg" alt="Illustration of over-ear headphones">
  <span v-else class="missing">Photo unavailable</span>
</template>
<script>
export default {
  props: { product: Object, lazy: Boolean },
  data: () => ({ failed: false }),
  watch: {
    'product.image'() { this.failed = false }
  }
}
</script>
