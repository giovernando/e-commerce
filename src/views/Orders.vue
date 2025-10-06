<template>
  <div class="orders-page">
    <h1>Order History</h1>

    <div v-if="!authStore.isAuthenticated" class="empty-state">
      <p>Please login to view your orders</p>
    </div>

    <div v-else-if="loading" class="loading">
      Loading orders...
    </div>

    <div v-else-if="orders.length === 0" class="empty-state">
      <p>You don't have any orders yet</p>
      <router-link to="/products" class="btn-primary">
        Start Shopping
      </router-link>
    </div>

    <div v-else class="orders-list">
      <div v-for="order in orders" :key="order.id" class="order-card">
        <div class="order-header">
          <div>
            <h3>Order #{{ order.id.substring(0, 8) }}</h3>
            <p class="order-date">{{ formatDate(order.created_at) }}</p>
          </div>
          <span class="order-status" :class="order.status">
            {{ order.status.toUpperCase() }}
          </span>
        </div>

        <div class="order-details">
          <div class="detail-row">
            <span class="label">Shipping Address:</span>
            <span>{{ order.shipping_address }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Phone:</span>
            <span>{{ order.phone }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Total Amount:</span>
            <span class="amount">Rp {{ formatPrice(order.total_amount) }}</span>
          </div>
        </div>

        <div class="order-items">
          <h4>Items:</h4>
          <div v-for="item in order.order_items" :key="item.id" class="order-item">
            <img :src="item.products.image_url" :alt="item.products.name" />
            <div class="item-info">
              <p class="item-name">{{ item.products.name }}</p>
              <p class="item-details">
                {{ item.quantity }} x Rp {{ formatPrice(item.price) }}
              </p>
            </div>
            <div class="item-total">
              Rp {{ formatPrice(item.price * item.quantity) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const orders = ref([])
const loading = ref(true)

const fetchOrders = async () => {
  if (!authStore.isAuthenticated) {
    loading.value = false
    return
  }

  loading.value = true
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        products (*)
      )
    `)
    .eq('user_id', authStore.user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching orders:', error)
  } else {
    orders.value = data || []
  }
  loading.value = false
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID').format(price)
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.orders-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

h1 {
  margin-bottom: 2rem;
  color: #333;
}

.loading,
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.empty-state p {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.btn-primary {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: #007bff;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 500;
  transition: background 0.3s;
}

.btn-primary:hover {
  background: #0056b3;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.order-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid #f0f0f0;
}

.order-header h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.3rem;
}

.order-date {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.order-status {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.9rem;
}

.order-status.pending {
  background: #fff3cd;
  color: #856404;
}

.order-status.processing {
  background: #cce5ff;
  color: #004085;
}

.order-status.completed {
  background: #d4edda;
  color: #155724;
}

.order-status.cancelled {
  background: #f8d7da;
  color: #721c24;
}

.order-details {
  margin-bottom: 1.5rem;
}

.detail-row {
  display: flex;
  margin-bottom: 0.75rem;
}

.detail-row .label {
  font-weight: 600;
  color: #555;
  min-width: 150px;
}

.detail-row .amount {
  color: #28a745;
  font-weight: 700;
  font-size: 1.2rem;
}

.order-items {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 2px solid #f0f0f0;
}

.order-items h4 {
  margin: 0 0 1rem 0;
  color: #333;
}

.order-item {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 0.75rem;
}

.order-item:last-child {
  margin-bottom: 0;
}

.order-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-name {
  margin: 0;
  color: #333;
  font-weight: 600;
  font-size: 1rem;
}

.item-details {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.item-total {
  font-weight: 700;
  color: #333;
  font-size: 1.1rem;
  text-align: right;
}

@media (max-width: 768px) {
  .order-header {
    flex-direction: column;
    gap: 1rem;
  }

  .order-item {
    grid-template-columns: 60px 1fr;
  }

  .item-total {
    grid-column: 2;
  }
}
</style>
