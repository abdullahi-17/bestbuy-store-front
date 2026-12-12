<template>
  <article class="product-card">
    <router-link :to="{ path: '/product/' + product.id, query: $route.query }">
      <ProductImage :product="product" lazy />
      <component :is="heading">{{ product.name }}</component>
    </router-link>
    <p>{{ product.description }}</p>
    <strong>{{ price(product.price) }}</strong>
    <button :aria-label="'Add to cart, ' + product.name"
            @click="$emit('addToCart', { productId: product.id, quantity: 1 })">Add to cart</button>
  </article>
</template>
<script>
import ProductImage from './ProductImage'
import { price } from '../catalogue'
export default {
  components: { ProductImage },
  props: ['product', 'heading'],
  emits: ['addToCart'],
  methods: { price }
}
</script>
