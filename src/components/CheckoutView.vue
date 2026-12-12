<template>
  <ShoppingCart :cart-items="cartItems" review>
    <p>This student demo collects no payment.</p>
    <button class="action" @click="$emit('submitOrder')">Place order</button>
  </ShoppingCart>
</template>
<script>
import ShoppingCart from './ShoppingCart'

export default {
  components: { ShoppingCart },
  props: ['cartItems'],
  emits: ['submitOrder']
}
</script>
