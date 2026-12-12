<template>
  <aside class="summary" aria-label="Order summary">
    <h2>Order summary</h2>
    <dl aria-live="polite" aria-atomic="true">
      <div><dt>Subtotal</dt><dd>{{ price(subtotal / 100) }}</dd></div>
      <div><dt>Ontario HST (13%)</dt><dd>{{ price(tax / 100) }}</dd></div>
      <div><dt>Estimated total</dt><dd>{{ price((subtotal + tax) / 100) }}</dd></div>
    </dl>
    <slot />
  </aside>
</template>
<script>
import { price } from '../catalogue'

export default {
  props: ['cartItems'],
  methods: { price },
  computed: {
    // Sum in cents and round HST once for the whole order.
    subtotal() {
      return this.cartItems.reduce((sum, item) =>
        sum + Math.round(item.product.price * 100) * item.quantity, 0)
    },
    tax() { return Math.round(this.subtotal * 13 / 100) }
  }
}
</script>
