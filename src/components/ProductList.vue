<template>
  <CategoryNav v-if="products.length" :categories="categories" />
  <HeroSection v-if="showHero" :product="featured" />
  <section id="catalogue" class="wrap" tabindex="-1">
    <div class="tools">
      <component :is="showHero ? 'h2' : 'h1'">
        {{ $route.query.category || 'All products' }}
      </component>
      <label v-if="products.length">Sort by
        <select :value="$route.query.sort || ''" @change="sort($event.target.value)">
          <option value="">Featured</option>
          <option value="asc">Price, low to high</option>
          <option value="desc">Price, high to low</option>
        </select>
      </label>
    </div>
    <p role="status">
      {{ results.length }} {{ results.length === 1 ? 'product' : 'products' }}
      <span v-if="$route.query.q"> matching “{{ $route.query.q }}”</span>
    </p>
    <router-link v-if="$route.query.category || $route.query.q || $route.query.sort" to="/">Clear filters and search</router-link>
    <p v-if="!products.length">No products are available right now. Please check back later.</p>
    <p v-else-if="!results.length">Try a different search or select another category.</p>
    <div class="product-list">
      <ProductCard v-for="product in results" :key="product.id"
                   :heading="showHero ? 'h3' : 'h2'" :product="product" @addToCart="$emit('addToCart', $event)" />
    </div>
  </section>
</template>
<script>
import ProductCard from './ProductCard'
import CategoryNav from './CategoryNav'
import HeroSection from './HeroSection'
import { category, selectProducts } from '../catalogue'

export default {
  components: { ProductCard, CategoryNav, HeroSection },
  props: ['products'],
  emits: ['addToCart'],
  computed: {
    featured() { return this.products.find(product => product.id === 8) },
    showHero() {
      const { q, category, sort } = this.$route.query
      return this.featured && !q && !category && !sort
    },
    categories() { return [...new Set(this.products.map(category))] },
    results() { return selectProducts(this.products, this.$route.query) }
  },
  methods: {
    sort(value) {
      this.$router.push({ path: '/', query: { ...this.$route.query, sort: value || undefined } })
    }
  }
}
</script>
