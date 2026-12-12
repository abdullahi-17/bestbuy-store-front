<template>
  <section class="wrap basket">
    <h1>{{ review ? 'Review your order' : 'Shopping cart' }}</h1>
    <p v-if="!cartItems.length">Your cart is empty.</p>
    <div v-else class="basket-layout">
      <ul>
        <li v-for="{ product, quantity } in cartItems" :key="product.id">
          <ProductImage :product="product" />
          <div>
            <h2>{{ product.name }}</h2>
            <p>{{ price(product.price) }} each</p>
            <p v-if="review">Quantity {{ quantity }}</p>
            <div v-else class="quantity">
              <button :disabled="quantity === 1" :aria-label="'Decrease quantity of ' + product.name"
                      @click="$emit('changeQuantity', product.id, quantity - 1)">−</button>
              <span>{{ quantity }}</span>
              <button :aria-label="'Increase quantity of ' + product.name"
                      @click="$emit('changeQuantity', product.id, quantity + 1)">+</button>
              <button :aria-label="'Remove ' + product.name"
                      @click="$emit('changeQuantity', product.id, 0)">Remove</button>
            </div>
          </div>
          <strong>{{ price(product.price * quantity) }}</strong>
        </li>
      </ul>
      <OrderSummary :cartItems="cartItems">
        <slot><router-link class="action" to="/checkout">Proceed to checkout</router-link></slot>
      </OrderSummary>
    </div>
    <router-link v-if="review && cartItems.length" to="/cart">Edit cart</router-link>
    <router-link v-else to="/">Continue shopping</router-link>
  </section>
</template>
<script>
import ProductImage from './ProductImage'
import OrderSummary from './OrderSummary'
import { price } from '../catalogue'

export default {
  components: { ProductImage, OrderSummary },
  props: { cartItems: Array, review: Boolean },
  emits: ['changeQuantity'],
  methods: { price }
}
</script>
