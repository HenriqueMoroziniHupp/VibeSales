import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Product } from '@/types'
import { load, save } from '@/services/storage'
import { newId } from '@/utils/id'

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>(load('products', []))

  watch(products, (value) => save('products', value), { deep: true })

  function add(data: Omit<Product, 'id' | 'createdAt'>): Product {
    const product: Product = { ...data, id: newId(), createdAt: Date.now() }
    products.value.unshift(product)
    return product
  }

  function update(id: string, patch: Partial<Omit<Product, 'id' | 'createdAt'>>): void {
    const product = products.value.find((p) => p.id === id)
    if (product) Object.assign(product, patch)
  }

  function remove(id: string): void {
    products.value = products.value.filter((p) => p.id !== id)
  }

  function byId(id: string): Product | undefined {
    return products.value.find((p) => p.id === id)
  }

  return { products, add, update, remove, byId }
})
