<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-container">
        <router-link to="/" class="nav-brand">
          E-Commerce Store
        </router-link>

        <div class="nav-links">
          <router-link to="/products" class="nav-link">Products</router-link>
          <router-link to="/cart" class="nav-link cart-link">
            Cart
            <span v-if="cartStore.cartCount > 0" class="cart-badge">
              {{ cartStore.cartCount }}
            </span>
          </router-link>
          <router-link v-if="authStore.isAuthenticated" to="/orders" class="nav-link">
            Orders
          </router-link>
          <router-link v-if="authStore.isAuthenticated" to="/admin" class="nav-link">
            Admin
          </router-link>

          <button v-if="authStore.isAuthenticated" @click="handleLogout" class="logout-btn">
            Logout
          </button>
          <button v-else @click="showAuthModal = true" class="login-btn">
            Login
          </button>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-view />
    </main>

    <AuthModal :show="showAuthModal" @close="showAuthModal = false" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import { useCartStore } from './stores/cart'
import AuthModal from './components/AuthModal.vue'

const authStore = useAuthStore()
const cartStore = useCartStore()
const showAuthModal = ref(false)

const handleLogout = async () => {
  if (confirm('Are you sure you want to logout?')) {
    await authStore.signOut()
    cartStore.items = []
  }
}

onMounted(async () => {
  await authStore.initialize()
  if (authStore.isAuthenticated) {
    await cartStore.fetchCart()
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #f5f5f5;
  color: #333;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-brand {
  font-size: 1.5rem;
  font-weight: 700;
  color: #007bff;
  text-decoration: none;
  transition: color 0.3s;
}

.nav-brand:hover {
  color: #0056b3;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav-link {
  color: #555;
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  transition: background 0.3s, color 0.3s;
  position: relative;
}

.nav-link:hover {
  background: #f8f9fa;
  color: #007bff;
}

.nav-link.router-link-active {
  color: #007bff;
  background: #e7f3ff;
}

.cart-link {
  position: relative;
}

.cart-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #dc3545;
  color: white;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.15rem 0.4rem;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
}

.login-btn,
.logout-btn {
  padding: 0.5rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.login-btn {
  background: #007bff;
  color: white;
}

.login-btn:hover {
  background: #0056b3;
}

.logout-btn {
  background: #6c757d;
  color: white;
}

.logout-btn:hover {
  background: #5a6268;
}

.main-content {
  flex: 1;
  padding: 2rem 0;
}

@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 1rem;
  }

  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
