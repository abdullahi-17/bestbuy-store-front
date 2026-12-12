<template>
  <section class="wrap notice">
    <router-link :to="{ path: '/', query: $route.query }">Back to products</router-link>
    <div v-if="product" class="detail">
      <ProductImage :product="product" />
      <div>
        <p>{{ category(product) }}</p>
        <h1>{{ product.name }}</h1>
        <p>{{ product.description }}</p>
        <strong>{{ price(product.price) }}</strong>
        <form @submit.prevent="add">
          <label>Quantity
            <input v-model.number="quantity" type="number" min="1" step="1" required>
          </label>
          <button>Add to cart</button>
        </form>
      </div>
    </div>
    <h1 v-else>Product not found</h1>
  </section>
</template>
<script>
import ProductImage from './ProductImage'
import { price, category } from '../catalogue'
export default {
  components: { ProductImage },
  props: ['products'],
  emits: ['addToCart'],
  data: () => ({ quantity: 1 }),
  computed: {
    product() { return this.products.find(item => String(item.id) === this.$route.params.id) }
  },
  methods: {
    category, price,
    add() {
      if (Number.isSafeInteger(this.quantity) && this.quantity > 0) {
        this.$emit('addToCart', { productId: this.product.id, quantity: this.quantity })
      }
    }
  }
}
</script>
