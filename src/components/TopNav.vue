<template>
  <header @keydown.esc="closeMenu">
    <nav class="wrap bar" aria-label="Main">
      <router-link class="brand" to="/" aria-label="Best Buy Canada home" @click="open = false">
        BEST BUY<img src="/tag.svg" alt="" width="32">
      </router-link>
      <form role="search" @submit.prevent="search">
        <input v-model="term" type="search" aria-label="Search products" placeholder="Search products">
        <button>Search</button>
      </form>
      <button ref="toggle" class="toggle" :aria-expanded="open" aria-controls="links"
              @click="open = !open">{{ open ? 'Close' : 'Menu' }}</button>
      <div id="links" :class="{ open }" @click="open = false">
        <router-link to="/">Shop electronics</router-link>
        <a v-if="$route.path === '/'" href="#catalogue">All products</a>
      </div>
      <router-link class="cart" to="/cart" @click="open = false">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M1 3h3l3 13h12l3-10H5"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>
        </svg>
        Cart <span aria-live="polite" aria-atomic="true" :aria-label="cartItemCount + ' items in cart'">{{ cartItemCount }}</span>
      </router-link>
    </nav>
  </header>
</template>
<script>
export default {
  props: ['cartItemCount'],
  data: () => ({ open: false, term: '' }),
  watch: {
    '$route.fullPath': {
      immediate: true,
      handler() {
        this.term = String(this.$route.query.q || '')
        this.open = false
      }
    }
  },
  methods: {
    search() {
      const query = this.$route.path === '/' ? { ...this.$route.query } : {}
      query.q = this.term.trim() || undefined
      this.$router.push({ path: '/', query })
    },
    closeMenu() {
      if (this.open) {
        this.open = false
        this.$refs.toggle.focus()
      }
    }
  }
}
</script>
