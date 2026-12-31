<template>
  <a class="skip" href="#main">Skip to content</a>
  <TopNav :cartItemCount="cartItemCount"/>
  <main id="main" tabindex="-1">
  <p v-if="loading" class="wrap notice" role="status">Loading products…</p>
  <div v-else-if="failed" class="wrap notice" role="alert">
    <p>We couldn’t load the catalogue. Check your connection and try again.</p>
    <button @click="getProducts">Try again</button>
  </div>
  <p v-else-if="sending" class="wrap notice" role="status">Submitting your order…</p>
  <div v-else>
    <p v-if="storageWarning" class="wrap" role="status">{{ storageWarning }}</p>
    <p v-if="message" class="wrap notice" :role="confirmed ? 'status' : 'alert'">{{ message }}</p>
    <router-view v-if="!confirmed || $route.path !== '/checkout'"
    :products="products"
    :cartItems="cartItems"
    @addToCart="addToCart"
    @changeQuantity="changeQuantity"
    @submitOrder="submitOrder"
    />
    <section v-else class="wrap notice">
      <h1>Order submitted</h1>
      <router-link to="/">Continue shopping</router-link>
    </section>
  </div>
  </main>
  <SiteFooter />
</template>

<script>
import './assets/styles.css'
import SiteFooter from './components/SiteFooter.vue'
import TopNav from './components/TopNav.vue'

const attemptKey = 'retailops.checkout'
const cartKey = 'retailops.cart'
export default {
  name: 'App',
  components: {
    TopNav, SiteFooter
  },
  data() {
    return {
      attempt: null,
      cartItems: [],
      products: [],
      loading: true,
      failed: false,
      storageWarning: '',
      sending: false,
      confirmed: false,
      message: '',
    }
  },
  computed: {
    cartItemCount() {
      return this.cartItems.reduce((total, item) => {
        return total + item.quantity
      }, 0)
    }
  },
  watch: {
    '$route.path'() {
      this.message = ''
      this.confirmed = false
    }
  },
  mounted() {
    this.getProducts()
  },
  methods: {
    async getProducts() {
      this.loading = true
      this.failed = false
      // The development proxy can leave a request pending if Rust is offline.
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 10000)
      try {
        const response = await fetch('/products', { signal: controller.signal })
        if (!response.ok) throw new Error('Catalogue unavailable')
        const products = await response.json()
        if (!Array.isArray(products) || !products.every(item =>
          item && item.id != null && typeof item.name === 'string' && Number.isFinite(item.price)
        )) throw new Error('Invalid product data')
        this.products = products
        this.restoreCart()
      } catch {
        this.failed = true
      } finally {
        clearTimeout(timeout)
        this.loading = false
      }
    },
    restoreCart() {
      try {
        const saved = JSON.parse(localStorage.getItem(cartKey) || '[]')
        if (!Array.isArray(saved)) throw new Error('Invalid cart')
        for (const row of saved) {
          const product = this.products.find(item => item.id === row?.productId)
          if (product && Number.isSafeInteger(row.quantity) && row.quantity > 0 &&
              !this.cartItems.some(item => item.product.id === product.id)) {
            this.cartItems.push({ product, quantity: row.quantity })
          }
        }
        if (saved.length !== this.cartItems.length) {
          this.storageWarning = 'Some saved items are unavailable and were left out.'
        }
      } catch {
        this.storageWarning = 'Your saved cart could not be loaded.'
      }
    },
    saveCart() {
      try {
        const rows = this.cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity }))
        if (rows.length) localStorage.setItem(cartKey, JSON.stringify(rows))
        else localStorage.removeItem(cartKey)
        this.storageWarning = ''
      } catch {
        this.storageWarning = 'Cart changes could not be saved on this device.'
      }
    },
    addToCart({ productId, quantity }) {
      const current = this.cartItems.find(item => item.product.id === productId)
      this.changeQuantity(productId, (current?.quantity || 0) + quantity)
    },
    changeQuantity(id, quantity) {
      if (this.sending || !Number.isSafeInteger(quantity) || quantity < 0) return
      const product = this.products.find(item => item.id === id)
      if (!product) return
      const index = this.cartItems.findIndex(item => item.product.id === id)
      if (quantity === 0) {
        if (index >= 0) this.cartItems.splice(index, 1)
      } else if (index >= 0) {
        this.cartItems[index].quantity = quantity
      } else {
        this.cartItems.push({ product, quantity })
      }
      this.confirmed = false
      this.message = ''
      this.attempt = null
      try { localStorage.removeItem(attemptKey) } catch { /* Storage may be disabled. */ }
      this.saveCart()
    },
    async submitOrder() {
      if (this.sending || !this.cartItems.length) return
      this.sending = true
      this.message = ''
      const items = this.cartItems.map(({ product, quantity }) => ({
        productId: product.id, quantity, price: product.price
      }))
      // Keep the same identity after a timeout, including across a page reload.
      try { this.attempt = JSON.parse(localStorage.getItem(attemptKey)) || this.attempt } catch { /* Use memory. */ }
      if (!this.attempt || JSON.stringify(this.attempt.items) !== JSON.stringify(items)) {
        const bytes = crypto.getRandomValues(new Uint8Array(15))
        const key = Array.from(bytes, byte => String(byte % 100).padStart(2, '0')).join('')
        this.attempt = { key, customerId: key.slice(-10), items }
        try { localStorage.setItem(attemptKey, JSON.stringify(this.attempt)) } catch { /* Use memory. */ }
      }
      const { key, customerId } = this.attempt
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 30000)
      try {
        const response = await fetch('/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
          body: JSON.stringify({ customerId, items }),
          signal: controller.signal
        })
        if ([400, 409].includes(response.status)) {
          this.message = 'Refresh the page and check prices and quantities before placing the order again.'
          return
        }
        if (response.status !== 201) throw new Error('Order unconfirmed')
        this.attempt = null
        try { localStorage.removeItem(attemptKey) } catch { /* Storage may be disabled. */ }
        this.cartItems = []
        this.saveCart()
        this.confirmed = true
        this.message = 'Order #' + key + ' was accepted for processing.'
      } catch {
        this.message = 'We couldn’t confirm order #' + key + '. Your cart is saved. Check the order before changing your cart.'
      } finally {
        clearTimeout(timeout)
        this.sending = false
      }
    }
  }
}
</script>
