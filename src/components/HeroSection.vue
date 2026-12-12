<template>
  <section class="hero">
    <div class="wrap feature">
      <div class="copy">
        <h1>{{ product.name.split(' ')[0] }}<br>{{ product.name.split(' ').slice(1).join(' ') }}</h1>
        <p>{{ product.description }}</p>
        <strong>{{ price(product.price) }}</strong>
        <router-link class="action" :to="'/product/' + product.id">View product</router-link>
      </div>
      <ProductImage :product="product" />
    </div>
  </section>
</template>
<script>
import ProductImage from './ProductImage'
import { price } from '../catalogue'
export default {
  components: { ProductImage },
  props: ['product'],
  methods: { price }
}
</script>
