export type Movement = {
  id: string
  type: 'entrada' | 'salida'
  quantity: number
  date: string
}

export type Product = {
  id: string
  name: string
  category: string
  stock: number
  minimum: number
  price: number
  description: string
  movements: Movement[]
}

export const inventoryKey = 'programacion-web-inventory-v1'

export function isLowStock(product: Product) {
  return product.stock <= product.minimum
}

export function applyMovement(product: Product, movement: Movement): Product {
  if (!Number.isSafeInteger(movement.quantity) || movement.quantity <= 0) {
    throw new Error('Introduce una cantidad entera mayor que cero.')
  }
  const stock = product.stock + (movement.type === 'entrada' ? movement.quantity : -movement.quantity)
  if (stock < 0) throw new Error('La salida supera las existencias disponibles.')
  if (!Number.isSafeInteger(stock)) throw new Error('La cantidad excede el límite permitido.')
  return { ...product, stock, movements: [movement, ...product.movements] }
}
