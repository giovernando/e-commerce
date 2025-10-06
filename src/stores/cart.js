import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'
import { useAuthStore } from './auth'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const loading = ref(false)

  const cartCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const cartTotal = computed(() => {
    return items.value.reduce((sum, item) => {
      return sum + (item.products.price * item.quantity)
    }, 0)
  })

  const fetchCart = async () => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) {
      items.value = []
      return
    }

    loading.value = true
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        *,
        products (*)
      `)
      .eq('user_id', authStore.user.id)

    if (error) {
      console.error('Error fetching cart:', error)
    } else {
      items.value = data || []
    }
    loading.value = false
  }

  const addToCart = async (productId, quantity = 1) => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) {
      throw new Error('Please login first')
    }

    const existingItem = items.value.find(item => item.product_id === productId)

    if (existingItem) {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: existingItem.quantity + quantity })
        .eq('id', existingItem.id)

      if (error) throw error
    } else {
      const { error } = await supabase
        .from('cart_items')
        .insert({
          user_id: authStore.user.id,
          product_id: productId,
          quantity,
        })

      if (error) throw error
    }

    await fetchCart()
  }

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(itemId)
      return
    }

    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', itemId)

    if (error) throw error
    await fetchCart()
  }

  const removeFromCart = async (itemId) => {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId)

    if (error) throw error
    await fetchCart()
  }

  const clearCart = async () => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) return

    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', authStore.user.id)

    if (error) throw error
    items.value = []
  }

  return {
    items,
    loading,
    cartCount,
    cartTotal,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  }
})
