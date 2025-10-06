<template>
  <div class="products-page">
    <div class="header">
      <h1>Product Catalog</h1>
      <div class="filters">
        <select v-model="selectedCategory" @change="filterProducts">
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Accessories">Accessories</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="loading">Loading products...</div>

    <div v-else class="products-grid">
      <div v-for="product in filteredProducts" :key="product.id" class="product-card">
        <img :src="product.image_url" :alt="product.name" />
        <div class="product-info">
          <span class="category">{{ product.category }}</span>
          <h3>{{ product.name }}</h3>
          <p class="description">{{ product.description }}</p>
          <div class="product-footer">
            <div class="price-stock">
              <span class="price">Rp {{ formatPrice(product.price) }}</span>
              <span class="stock" :class="{ 'low-stock': product.stock < 10 }">
                Stock: {{ product.stock }}
              </span>
            </div>
            <button
              @click="handleAddToCart(product)"
              :disabled="product.stock === 0"
              class="add-to-cart-btn"
            >
              {{ product.stock === 0 ? 'Out of Stock' : 'Add to Cart' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading && filteredProducts.length === 0" class="no-products">
      No products found
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../lib/supabase'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'

const cartStore = useCartStore()
const authStore = useAuthStore()
const products = ref([])
const loading = ref(true)
const selectedCategory = ref('')

const filteredProducts = computed(() => {
  if (!selectedCategory.value) return products.value
  return products.value.filter(p => p.category === selectedCategory.value)
})

const fetchProducts = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching products:', error)
  } else {
    products.value = data || []
  }
  loading.value = false
}

const filterProducts = () => {
}

const handleAddToCart = async (product) => {
  if (!authStore.isAuthenticated) {
    alert('Please login first to add items to cart')
    return
  }

  try {
    await cartStore.addToCart(product.id)
    alert(`${product.name} added to cart!`)
  } catch (error) {
    alert('Failed to add to cart: ' + error.message)
  }
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID').format(price)
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.products-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

h1 {
  margin: 0;
  color: #333;
}

.filters select {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.2rem;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
}

.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.product-card img {
  width: 100%;
  height: 240px;
  object-fit: cover;
}

.product-info {
  padding: 1.5rem;
}

.category {
  display: inline-block;
  background: #e3f2fd;
  color: #1976d2;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.product-info h3 {
  margin: 0.5rem 0;
  color: #333;
  font-size: 1.25rem;
}

.description {
  color: #666;
  font-size: 0.9rem;
  margin: 0.5rem 0;
  line-height: 1.5;
}

.product-footer {
  margin-top: 1rem;
}

.price-stock {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #28a745;
}

.stock {
  color: #28a745;
  font-size: 0.9rem;
  font-weight: 500;
}

.stock.low-stock {
  color: #ffc107;
}

.add-to-cart-btn {
  width: 100%;
  padding: 0.75rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: #0056b3;
}

.add-to-cart-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.no-products {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.2rem;
}
</style>
