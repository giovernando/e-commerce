<template>
  <div class="checkout-page">
    <h1>Checkout</h1>

    <div v-if="!authStore.isAuthenticated" class="empty-state">
      <p>Please login to checkout</p>
    </div>

    <div v-else-if="cartStore.items.length === 0" class="empty-state">
      <p>Your cart is empty</p>
      <router-link to="/products" class="btn-primary">
        Continue Shopping
      </router-link>
    </div>

    <div v-else class="checkout-content">
      <div class="checkout-form">
        <h2>Shipping Information</h2>
        <form @submit.prevent="handleCheckout">
          <div class="form-group">
            <label>Full Name</label>
            <input
              type="text"
              v-model="form.name"
              required
              placeholder="Enter your full name"
            />
          </div>

          <div class="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              v-model="form.phone"
              required
              placeholder="08XX-XXXX-XXXX"
            />
          </div>

          <div class="form-group">
            <label>Shipping Address</label>
            <textarea
              v-model="form.address"
              required
              rows="4"
              placeholder="Enter your complete address"
            ></textarea>
          </div>

          <div class="form-group">
            <label>City</label>
            <input
              type="text"
              v-model="form.city"
              required
              placeholder="City"
            />
          </div>

          <div class="form-group">
            <label>Postal Code</label>
            <input
              type="text"
              v-model="form.postalCode"
              required
              placeholder="12345"
            />
          </div>

          <div v-if="error" class="error-message">{{ error }}</div>

          <button type="submit" class="submit-btn" :disabled="loading">
            {{ loading ? 'Processing...' : 'Place Order' }}
          </button>
        </form>
      </div>

      <div class="order-summary">
        <h2>Order Summary</h2>

        <div class="order-items">
          <div v-for="item in cartStore.items" :key="item.id" class="order-item">
            <img :src="item.products.image_url" :alt="item.products.name" />
            <div class="order-item-info">
              <h4>{{ item.products.name }}</h4>
              <p>Qty: {{ item.quantity }} x Rp {{ formatPrice(item.products.price) }}</p>
            </div>
            <div class="order-item-total">
              Rp {{ formatPrice(item.products.price * item.quantity) }}
            </div>
          </div>
        </div>

        <div class="summary-details">
          <div class="summary-row">
            <span>Subtotal ({{ cartStore.cartCount }} items)</span>
            <span>Rp {{ formatPrice(cartStore.cartTotal) }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>Rp {{ formatPrice(shippingCost) }}</span>
          </div>
          <div class="summary-row total">
            <span>Total</span>
            <span>Rp {{ formatPrice(cartStore.cartTotal + shippingCost) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { supabase } from '../lib/supabase'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()

const shippingCost = 50000

const form = ref({
  name: '',
  phone: '',
  address: '',
  city: '',
  postalCode: ''
})

const loading = ref(false)
const error = ref('')

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID').format(price)
}

const handleCheckout = async () => {
  loading.value = true
  error.value = ''

  try {
    const shippingAddress = `${form.value.address}, ${form.value.city}, ${form.value.postalCode}`
    const totalAmount = cartStore.cartTotal + shippingCost

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: authStore.user.id,
        total_amount: totalAmount,
        status: 'pending',
        shipping_address: shippingAddress,
        phone: form.value.phone
      })
      .select()
      .single()

    if (orderError) throw orderError

    const orderItems = cartStore.items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.products.price
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) throw itemsError

    for (const item of cartStore.items) {
      const newStock = item.products.stock - item.quantity
      await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', item.product_id)
    }

    await cartStore.clearCart()

    alert('Order placed successfully!')
    router.push('/orders')
  } catch (err) {
    error.value = err.message || 'Failed to place order'
    console.error('Checkout error:', err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.checkout-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

h1 {
  margin-bottom: 2rem;
  color: #333;
}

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

.checkout-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
}

.checkout-form,
.order-summary {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.checkout-form h2,
.order-summary h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #333;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #555;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  box-sizing: border-box;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #007bff;
}

.error-message {
  color: #dc3545;
  background: #f8d7da;
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
}

.submit-btn {
  width: 100%;
  padding: 1rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.submit-btn:hover:not(:disabled) {
  background: #218838;
}

.submit-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.order-summary {
  height: fit-content;
  position: sticky;
  top: 2rem;
}

.order-items {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 1.5rem;
}

.order-item {
  display: grid;
  grid-template-columns: 60px 1fr auto;
  gap: 1rem;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid #eee;
}

.order-item:last-child {
  border-bottom: none;
}

.order-item img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
}

.order-item-info h4 {
  margin: 0 0 0.25rem 0;
  color: #333;
  font-size: 0.95rem;
}

.order-item-info p {
  margin: 0;
  color: #666;
  font-size: 0.85rem;
}

.order-item-total {
  font-weight: 600;
  color: #333;
}

.summary-details {
  padding-top: 1rem;
  border-top: 2px solid #eee;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  color: #666;
}

.summary-row.total {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #eee;
  font-size: 1.3rem;
  font-weight: 700;
  color: #333;
}

@media (max-width: 768px) {
  .checkout-content {
    grid-template-columns: 1fr;
  }
}
</style>
