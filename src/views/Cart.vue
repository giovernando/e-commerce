<template>
  <div class="cart-page">
    <h1>Shopping Cart</h1>

    <div v-if="!authStore.isAuthenticated" class="empty-state">
      <p>Please login to view your cart</p>
    </div>

    <div v-else-if="cartStore.loading" class="loading">
      Loading cart...
    </div>

    <div v-else-if="cartStore.items.length === 0" class="empty-state">
      <p>Your cart is empty</p>
      <router-link to="/products" class="continue-shopping">
        Continue Shopping
      </router-link>
    </div>

    <div v-else class="cart-content">
      <div class="cart-items">
        <div v-for="item in cartStore.items" :key="item.id" class="cart-item">
          <img :src="item.products.image_url" :alt="item.products.name" />
          <div class="item-info">
            <h3>{{ item.products.name }}</h3>
            <p class="item-price">Rp {{ formatPrice(item.products.price) }}</p>
          </div>
          <div class="quantity-controls">
            <button @click="decreaseQuantity(item)" class="qty-btn">-</button>
            <span class="quantity">{{ item.quantity }}</span>
            <button @click="increaseQuantity(item)" class="qty-btn">+</button>
          </div>
          <div class="item-total">
            <p>Rp {{ formatPrice(item.products.price * item.quantity) }}</p>
          </div>
          <button @click="removeItem(item.id)" class="remove-btn">
            &times;
          </button>
        </div>
      </div>

      <div class="cart-summary">
        <h2>Order Summary</h2>
        <div class="summary-row">
          <span>Subtotal ({{ cartStore.cartCount }} items)</span>
          <span>Rp {{ formatPrice(cartStore.cartTotal) }}</span>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <span>Rp {{ formatPrice(50000) }}</span>
        </div>
        <div class="summary-row total">
          <span>Total</span>
          <span>Rp {{ formatPrice(cartStore.cartTotal + 50000) }}</span>
        </div>
        <router-link to="/checkout" class="checkout-btn">
          Proceed to Checkout
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'

const cartStore = useCartStore()
const authStore = useAuthStore()

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID').format(price)
}

const increaseQuantity = async (item) => {
  await cartStore.updateQuantity(item.id, item.quantity + 1)
}

const decreaseQuantity = async (item) => {
  await cartStore.updateQuantity(item.id, item.quantity - 1)
}

const removeItem = async (itemId) => {
  if (confirm('Remove this item from cart?')) {
    await cartStore.removeFromCart(itemId)
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) {
    cartStore.fetchCart()
  }
})
</script>

<style scoped>
.cart-page {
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

.continue-shopping {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: #007bff;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 500;
  transition: background 0.3s;
}

.continue-shopping:hover {
  background: #0056b3;
}

.cart-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-item {
  display: grid;
  grid-template-columns: 100px 1fr auto auto auto;
  gap: 1.5rem;
  align-items: center;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.cart-item img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
}

.item-info h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.1rem;
}

.item-price {
  color: #28a745;
  font-weight: 600;
  margin: 0;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.qty-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.qty-btn:hover {
  background: #f8f9fa;
  border-color: #007bff;
}

.quantity {
  font-weight: 600;
  min-width: 30px;
  text-align: center;
}

.item-total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #333;
  min-width: 120px;
  text-align: right;
}

.remove-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #dc3545;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
}

.remove-btn:hover {
  background: #c82333;
}

.cart-summary {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 2rem;
}

.cart-summary h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #333;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  color: #666;
}

.summary-row.total {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 2px solid #eee;
  font-size: 1.3rem;
  font-weight: 700;
  color: #333;
}

.checkout-btn {
  display: block;
  width: 100%;
  padding: 1rem;
  background: #28a745;
  color: white;
  text-align: center;
  text-decoration: none;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: 600;
  margin-top: 1.5rem;
  transition: background 0.3s;
}

.checkout-btn:hover {
  background: #218838;
}

@media (max-width: 768px) {
  .cart-content {
    grid-template-columns: 1fr;
  }

  .cart-item {
    grid-template-columns: 80px 1fr;
    gap: 1rem;
  }

  .quantity-controls,
  .item-total {
    grid-column: 2;
  }

  .remove-btn {
    grid-column: 2;
    justify-self: end;
  }
}
</style>
