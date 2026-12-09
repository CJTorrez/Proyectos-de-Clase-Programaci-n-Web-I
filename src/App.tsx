import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Archive, ArrowDownUp, History, Package, Pencil, Plus, Trash2, TriangleAlert, X } from 'lucide-react'
import { applyMovement, inventoryKey, isLowStock, type Product } from './inventory'

type Overlay =
  | { kind: 'product'; product?: Product }
  | { kind: 'movement' | 'history' | 'delete'; product: Product }

const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 py-2.5 font-semibold text-white hover:bg-teal-900'
const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium hover:bg-slate-100'
const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900'
const formatDate = (value?: string) => value ? new Date(value).toLocaleString('es-HN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Sin movimientos'
const currency = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })

function loadInventory(): { products: Product[]; error: string } {
  try {
    const products: unknown = JSON.parse(localStorage.getItem(inventoryKey) ?? '[]')
    if (!Array.isArray(products)) throw new Error()
    return { products, error: '' }
  } catch {
    return { products: [], error: 'No se pudo leer el inventario guardado en este navegador.' }
  }
}

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog ref={dialog} onCancel={close} aria-labelledby="dialog-title" className="m-auto max-h-[90dvh] w-[min(36rem,calc(100%-2rem))] overflow-auto rounded-2xl bg-white p-6 shadow-xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="dialog-title" className="text-xl font-bold">{title}</h2>
        <button className={secondary} onClick={close} aria-label="Cerrar"><X size={18} /></button>
      </div>
      {children}
    </dialog>
  )
}

export default function App() {
  const [initial] = useState(loadInventory)
  const [products, setProducts] = useState(initial.products)
  const [category, setCategory] = useState('')
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const categories = [...new Set(products.map(product => product.category))].sort((a, b) => a.localeCompare(b, 'es'))
  const activeCategory = categories.includes(category) ? category : ''
  const visible = products.filter(product => !activeCategory || product.category === activeCategory)

  function open(next: Overlay) {
    setError('')
    setOverlay(next)
  }

  function save(next: Product[], message: string) {
    try {
      localStorage.setItem(inventoryKey, JSON.stringify(next))
    } catch {
      setError('No se pudo guardar el cambio. Comprueba el almacenamiento del navegador.')
      return
    }
    setProducts(next)
    if (!next.some(product => product.category === category)) setCategory('')
    setNotice(message)
    setOverlay(null)
  }

  function submitProduct(event: FormEvent<HTMLFormElement>, existing?: Product) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    const rawCategory = String(data.get('category')).trim()
    const category = categories.find(value => value.toLocaleLowerCase('es') === rawCategory.toLocaleLowerCase('es')) ?? rawCategory
    const minimum = Number(data.get('minimum'))
    const price = Number(data.get('price'))
    const stock = existing?.stock ?? Number(data.get('stock'))
    if (!name || !category || !Number.isSafeInteger(stock) || stock < 0 || !Number.isSafeInteger(minimum) || minimum < 0 || !Number.isFinite(price) || price < 0) {
      setError('Revisa el nombre, la categoría y los valores numéricos.')
      return
    }
    const product: Product = {
      id: existing?.id ?? crypto.randomUUID(), name, category, minimum, price, stock,
      description: String(data.get('description')).trim(), movements: existing?.movements ?? [],
    }
    save(existing ? products.map(item => item.id === product.id ? product : item) : [...products, product],
      existing ? 'Producto actualizado.' : 'Producto agregado.')
  }

  function submitMovement(event: FormEvent<HTMLFormElement>, product: Product) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const type = data.get('type') === 'salida' ? 'salida' : 'entrada'
    try {
      const updated = applyMovement(product, {
        id: crypto.randomUUID(), type, quantity: Number(data.get('quantity')), date: new Date().toISOString(),
      })
      save(products.map(item => item.id === product.id ? updated : item), 'Movimiento registrado.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo registrar el movimiento.')
    }
  }

  const editing = overlay?.kind === 'product' ? overlay.product : undefined
  const actions = (label: string, icon: ReactNode, next: Overlay) => (
    <button className={secondary} type="button" aria-label={label} title={label} onClick={() => open(next)}>{icon}</button>
  )
  const formError = error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>
  const formActions = (label: string) => (
    <div className="mt-2 flex flex-wrap justify-end gap-2">
      <button className={secondary} type="button" onClick={() => setOverlay(null)}>Cancelar</button>
      <button className={primary} type="submit">{label}</button>
    </div>
  )

  return (
    <>
      <header className="bg-[#113536] text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-5 sm:px-8">
          <span className="rounded-xl bg-white/10 p-2.5"><Archive aria-hidden="true" size={22} /></span>
          <span className="font-semibold tracking-wide">Control de inventario</span>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Productos</h1>
            <p className="mt-2 text-slate-600">Administra tus existencias y registra entradas y salidas.</p>
          </div>
          <button className={primary} onClick={() => open({ kind: 'product' })}><Plus size={19} /> Nuevo producto</button>
        </div>

        {initial.error && <p role="alert" className="mb-4 rounded-lg bg-amber-100 p-3 text-amber-900">{initial.error}</p>}
        <p role="status" className="sr-only">{notice}</p>
        <div className="mb-7 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <Package className="mb-2 text-teal-800" aria-hidden="true" size={21} />
            <p className="text-sm font-medium text-slate-600">Productos registrados</p>
            <p className="mt-1 text-2xl font-bold">{products.length}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <TriangleAlert className="mb-2 text-amber-800" aria-hidden="true" size={21} />
            <p className="text-sm font-medium text-amber-900">Con stock bajo</p>
            <p className="mt-1 text-2xl font-bold text-amber-950">{products.filter(isLowStock).length}</p>
          </div>
        </div>

        <section aria-label="Lista de inventario" className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 p-4 sm:p-5">
            <p className="py-2 text-sm text-slate-600">{visible.length} de {products.length} productos</p>
            <label className="grid gap-1 text-sm font-medium">
              Categoría
              <select aria-label="Categoría" className={field} value={activeCategory} onChange={event => setCategory(event.target.value)}>
                <option value="">Todas las categorías</option>
                {categories.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
          </div>
          {visible.length === 0 ? (
            <div className="px-5 py-16 text-center text-slate-600">
              <Package className="mx-auto mb-3 text-teal-800" aria-hidden="true" size={28} />
              <p className="font-semibold text-slate-800">Aún no hay productos</p>
              <p className="mt-1">Agrega un producto para comenzar a registrar existencias.</p>
            </div>
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Tabla de productos" tabIndex={0}>
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>{['Producto', 'Categoría', 'Stock actual', 'Stock mínimo', 'Precio unitario', 'Último movimiento', 'Acciones'].map(label => (
                    <th key={label} scope="col" className="px-4 py-3 font-semibold">{label}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {visible.map(product => (
                    <tr key={product.id} className={isLowStock(product) ? 'border-t border-amber-100 bg-amber-50/70' : 'border-t border-slate-100'}>
                      <th scope="row" className="min-w-36 max-w-56 px-4 py-4 align-top font-semibold break-words">
                        {product.name}
                        {product.description && <p className="mt-1 font-normal text-slate-600">{product.description}</p>}
                      </th>
                      <td className="max-w-40 wrap-break-word px-4 py-4 align-top">{product.category}</td>
                      <td className="px-4 py-4 align-top">
                        <span className="block font-semibold tabular-nums">{product.stock}</span>
                        {isLowStock(product) && <span className="mt-1 inline-block whitespace-nowrap rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-950">Stock bajo</span>}
                      </td>
                      <td className="px-4 py-4 align-top tabular-nums">{product.minimum}</td>
                      <td className="whitespace-nowrap px-4 py-4 align-top tabular-nums">{currency.format(product.price)}</td>
                      <td className="px-4 py-4 align-top">{formatDate(product.movements[0]?.date)}</td>
                      <td className="px-4 py-4 align-top">
                        <div className="flex gap-1.5">
                          {actions('Registrar movimiento de ' + product.name, <ArrowDownUp size={16} />, { kind: 'movement', product })}
                          {actions('Ver historial de ' + product.name, <History size={16} />, { kind: 'history', product })}
                          {actions('Editar ' + product.name, <Pencil size={16} />, { kind: 'product', product })}
                          {actions('Eliminar ' + product.name, <Trash2 size={16} />, { kind: 'delete', product })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {overlay?.kind === 'product' && (
        <Modal title={editing ? 'Editar producto' : 'Nuevo producto'} close={() => setOverlay(null)}>
          <form className="grid gap-4" onSubmit={event => submitProduct(event, editing)}>
            <label className="grid gap-1">Nombre del producto<input className={field} name="name" defaultValue={editing?.name} maxLength={100} required /></label>
            <label className="grid gap-1">Categoría<input className={field} name="category" defaultValue={editing?.category} list="categories" maxLength={60} required /></label>
            <datalist id="categories">{categories.map(value => <option key={value} value={value} />)}</datalist>
            <div className="grid gap-3 sm:grid-cols-2">
              {!editing && <label className="grid gap-1">Stock inicial<input className={field} type="number" name="stock" min="0" step="1" defaultValue="0" required /></label>}
              <label className="grid gap-1">Stock mínimo<input className={field} type="number" name="minimum" min="0" step="1" defaultValue={editing?.minimum ?? 0} required /></label>
              <label className="grid gap-1">Precio unitario (L)<input className={field} type="number" name="price" min="0" step="0.01" defaultValue={editing?.price} required /></label>
            </div>
            <label className="grid gap-1">Descripción<textarea className={field} name="description" defaultValue={editing?.description} rows={3} maxLength={500} /></label>
            {formError}
            {formActions('Guardar producto')}
          </form>
        </Modal>
      )}

      {overlay?.kind === 'movement' && (
        <Modal title="Registrar movimiento" close={() => setOverlay(null)}>
          <p className="mb-4"><strong>{overlay.product.name}</strong> · {overlay.product.stock} unidades disponibles</p>
          <form className="grid gap-4" onSubmit={event => submitMovement(event, overlay.product)}>
            <label className="grid gap-1">Tipo<select className={field} name="type"><option value="entrada">Entrada</option><option value="salida">Salida</option></select></label>
            <label className="grid gap-1">Cantidad<input className={field} name="quantity" type="number" min="1" step="1" required /></label>
            {formError}
            {formActions('Registrar')}
          </form>
        </Modal>
      )}

      {overlay?.kind === 'history' && (
        <Modal title="Historial de movimientos" close={() => setOverlay(null)}>
          <p className="mb-4 font-semibold">{overlay.product.name}</p>
          {overlay.product.movements.length === 0 ? <p>Este producto todavía no tiene movimientos.</p> : (
            <ul className="divide-y divide-slate-200">
              {overlay.product.movements.map(movement => (
                <li key={movement.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="font-semibold capitalize">{movement.type} · {movement.quantity} unidades</span>
                  <time className="text-sm text-slate-600" dateTime={movement.date}>{formatDate(movement.date)}</time>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {overlay?.kind === 'delete' && (
        <Modal title="Eliminar producto" close={() => setOverlay(null)}>
          <form className="grid gap-4" onSubmit={event => {
            event.preventDefault()
            save(products.filter(product => product.id !== overlay.product.id), 'Producto eliminado.')
          }}>
            <p>¿Eliminar <strong>{overlay.product.name}</strong> y su historial de movimientos?</p>
            {formError}
            {formActions('Eliminar producto')}
          </form>
        </Modal>
      )}
    </>
  )
}
