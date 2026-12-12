<template>
  <nav class="categories wrap" aria-label="Filter by category">
    <button v-for="name in ['', ...categories]" :key="name"
            :aria-pressed="($route.query.category || '') === name"
            @click="$router.push({ path: '/', query: { ...$route.query, category: name || undefined } })">
      {{ name || 'All' }}
    </button>
  </nav>
</template>
<script>
export default { props: ['categories'] }
</script>
