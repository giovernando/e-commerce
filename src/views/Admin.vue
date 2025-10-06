<template>
  <div class="admin-page">
    <div class="admin-header">
      <h1>Admin - Product Management</h1>
      <button @click="showAddModal = true" class="add-btn">
        + Add New Product
      </button>
    </div>

    <div v-if="loading" class="loading">Loading products...</div>

    <div v-else class="products-table">
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td>
              <img :src="product.image_url" :alt="product.name" class="product-thumb" />
            </td>
            <td>{{ product.name }}</td>
            <td>{{ product.category }}</td>
            <td>Rp {{ formatPrice(product.price) }}</td>
            <td>{{ product.stock }}</td>
            <td class="actions">
              <button @click="editProduct(product)" class="edit-btn">Edit</button>
              <button @click="deleteProduct(product.id)" class="delete-btn">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showAddModal || showEditModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ showEditModal ? 'Edit Product' : 'Add New Product' }}</h2>

        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>Product Name</label>
            <input type="text" v-model="formData.name" required />
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea v-model="formData.description" required rows="3"></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Price (Rp)</label>
              <input type="number" v-model.number="formData.price" required min="0" />
            </div>

            <div class="form-group">
              <label>Stock</label>
              <input type="number" v-model.number="formData.stock" required min="0" />
            </div>
          </div>

          <div class="form-group">
            <label>Category</label>
            <select v-model="formData.category" required>
              <option value="Electronics">Electronics</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>

          <div class="form-group">
            <label>Image URL</label>
            <input type="url" v-model="formData.image_url" required />
          </div>

          <div v-if="error" class="error-message">{{ error }}</div>

          <div class="modal-actions">
            <button type="button" @click="closeModal" class="cancel-btn">Cancel</button>
            <button type="submit" :disabled="submitting" class="submit-btn">
              {{ submitting ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../lib/supabase'

const products = ref([])
const loading = ref(true)
const showAddModal = ref(false)
const showEditModal = ref(false)
const submitting = ref(false)
const error = ref('')

const formData = ref({
  name: '',
  description: '',
  price: 0,
  stock: 0,
  category: 'Electronics',
  image_url: ''
})

const editingId = ref(null)

const fetchProducts = async () => {
  loading.value = true
  const { data, error: fetchError } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (fetchError) {
    console.error('Error fetching products:', fetchError)
  } else {
    products.value = data || []
  }
  loading.value = false
}

const editProduct = (product) => {
  editingId.value = product.id
  formData.value = {
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    category: product.category,
    image_url: product.image_url
  }
  showEditModal.value = true
}

const deleteProduct = async (id) => {
  if (!confirm('Are you sure you want to delete this product?')) return

  const { error: deleteError } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (deleteError) {
    alert('Failed to delete product: ' + deleteError.message)
  } else {
    alert('Product deleted successfully!')
    fetchProducts()
  }
}

const handleSubmit = async () => {
  submitting.value = true
  error.value = ''

  try {
    if (showEditModal.value) {
      const { error: updateError } = await supabase
        .from('products')
        .update({
          ...formData.value,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingId.value)

      if (updateError) throw updateError
      alert('Product updated successfully!')
    } else {
      const { error: insertError } = await supabase
        .from('products')
        .insert(formData.value)

      if (insertError) throw insertError
      alert('Product added successfully!')
    }

    closeModal()
    fetchProducts()
  } catch (err) {
    error.value = err.message || 'Failed to save product'
  } finally {
    submitting.value = false
  }
}

const closeModal = () => {
  showAddModal.value = false
  showEditModal.value = false
  editingId.value = null
  formData.value = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category: 'Electronics',
    image_url: ''
  }
  error.value = ''
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID').format(price)
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.admin-page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.admin-header h1 {
  margin: 0;
  color: #333;
}

.add-btn {
  padding: 0.75rem 1.5rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.add-btn:hover {
  background: #218838;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.2rem;
}

.products-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: #f8f9fa;
}

th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #dee2e6;
}

td {
  padding: 1rem;
  border-bottom: 1px solid #dee2e6;
  color: #555;
}

.product-thumb {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.edit-btn,
.delete-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: opacity 0.3s;
}

.edit-btn {
  background: #007bff;
  color: white;
}

.edit-btn:hover {
  opacity: 0.8;
}

.delete-btn {
  background: #dc3545;
  color: white;
}

.delete-btn:hover {
  opacity: 0.8;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #333;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  color: #555;
  font-weight: 500;
}

input,
textarea,
select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  box-sizing: border-box;
  font-family: inherit;
}

input:focus,
textarea:focus,
select:focus {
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

.modal-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.cancel-btn,
.submit-btn {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.3s;
}

.cancel-btn {
  background: #6c757d;
  color: white;
}

.cancel-btn:hover {
  opacity: 0.8;
}

.submit-btn {
  background: #007bff;
  color: white;
}

.submit-btn:hover:not(:disabled) {
  opacity: 0.8;
}

.submit-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}
</style>
