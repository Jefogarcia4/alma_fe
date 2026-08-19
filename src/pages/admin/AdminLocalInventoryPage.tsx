import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Boxes, Check, Package, Pencil, Plus, Shirt, Trash2, X } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { adminApi } from '@/api/endpoints'
import type { CounterCategory } from '@/api/types'
import { LocalTabs } from '@/components/admin/LocalTabs'
import { StatCard } from '@/components/admin/StatCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '@/components/ui/Feedback'

/** Qué está haciendo la fila: nada, sumando mercancía, corrigiendo la ficha o borrando. */
type RowMode = 'idle' | 'add' | 'edit' | 'delete'

function CategoryRow({ category }: { category: CounterCategory }) {
  const [mode, setMode] = useState<RowMode>('idle')
  const [name, setName] = useState(category.name)
  const [quantity, setQuantity] = useState(String(category.quantity))
  const [incoming, setIncoming] = useState('')
  const queryClient = useQueryClient()

  const refresh = () => {
    setMode('idle')
    setIncoming('')
    queryClient.invalidateQueries({ queryKey: ['admin'] })
  }

  const addStock = useMutation({
    mutationFn: () => adminApi.addCounterStock(category.id, Number(incoming)),
    onSuccess: refresh,
  })

  const update = useMutation({
    mutationFn: () =>
      adminApi.updateCounterCategory(category.id, { name: name.trim(), quantity: Number(quantity) }),
    onSuccess: refresh,
  })

  const remove = useMutation({
    mutationFn: () => adminApi.deleteCounterCategory(category.id),
    onSuccess: refresh,
  })

  const error = addStock.error ?? update.error ?? remove.error

  const startEditing = () => {
    setName(category.name)
    setQuantity(String(category.quantity))
    setMode('edit')
  }

  return (
    <li className="px-4 py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {mode === 'edit' ? (
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault()
              update.mutate()
            }}
            className="flex w-full flex-wrap items-end gap-3"
          >
            <div className="min-w-40 flex-1">
              <Input
                label="Nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
              />
            </div>
            <div className="w-32">
              <Input
                label="Existencias"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <Button type="submit" size="sm" isLoading={update.isPending}>
              Guardar
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setMode('idle')}>
              Cancelar
            </Button>
          </form>
        ) : (
          <>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink-800">{category.name}</p>
              <p className="text-xs text-ink-500">
                {category.saleCount === 0
                  ? 'Sin ventas todavía'
                  : `${category.saleCount} ${category.saleCount === 1 ? 'venta' : 'ventas'} registradas`}
              </p>
            </div>

            <p
              className={
                category.quantity === 0
                  ? 'w-32 text-right text-sm text-blush-700'
                  : 'w-32 text-right text-sm tabular-nums text-ink-900'
              }
            >
              {category.quantity === 0 ? 'Sin existencias' : `${category.quantity} prendas`}
            </p>

            {mode === 'add' ? (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault()
                  addStock.mutate()
                }}
                className="flex items-center gap-2"
              >
                <label htmlFor={`entrada-${category.id}`} className="sr-only">
                  Prendas que entran a {category.name}
                </label>
                <input
                  id={`entrada-${category.id}`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={incoming}
                  onChange={(e) => setIncoming(e.target.value)}
                  placeholder="Unidades"
                  autoFocus
                  required
                  className="h-9 w-28 rounded-[var(--radius-card)] border border-ink-800/15 bg-cream-100 px-3 text-sm focus:border-blush-400 focus:outline-none"
                />
                <Button type="submit" size="sm" isLoading={addStock.isPending}>
                  Sumar
                </Button>
                <button
                  type="button"
                  onClick={() => setMode('idle')}
                  aria-label="Cancelar la entrada"
                  className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </form>
            ) : mode === 'delete' ? (
              <div className="flex shrink-0 gap-1.5">
                <Button
                  size="sm"
                  variant="danger"
                  isLoading={remove.isPending}
                  onClick={() => remove.mutate()}
                >
                  Confirmar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setMode('idle')}>
                  No
                </Button>
              </div>
            ) : (
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setMode('add')}
                  aria-label={`Añadir prendas a ${category.name}`}
                  className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-sage-100 hover:text-sage-700"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={startEditing}
                  aria-label={`Corregir ${category.name}`}
                  className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setMode('delete')}
                  aria-label={`Eliminar ${category.name}`}
                  className="flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-blush-50 hover:text-blush-700"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {error && (
        <div className="mt-3">
          <InlineAlert>{getErrorMessage(error, 'No se pudo guardar el cambio.')}</InlineAlert>
        </div>
      )}
    </li>
  )
}

function NewCategoryForm() {
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () =>
      adminApi.createCounterCategory({ name: name.trim(), quantity: Number(quantity || 0) }),
    onSuccess: () => {
      setName('')
      setQuantity('')
      setJustSaved(true)
      queryClient.invalidateQueries({ queryKey: ['admin'] })
    },
  })

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault()
        setJustSaved(false)
        mutation.mutate()
      }}
      className="space-y-4 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5"
    >
      <div>
        <h2 className="text-2xl">Nueva categoría</h2>
        <p className="mt-1 text-xs text-ink-500">
          Un montón de prendas del mismo tipo. Sin precio: ese lo pone cada venta.
        </p>
      </div>

      <Input
        label="Nombre"
        value={name}
        onChange={(e) => {
          setName(e.target.value)
          setJustSaved(false)
        }}
        placeholder="Blusas de dama"
        maxLength={80}
        required
      />

      <Input
        label="Existencias iniciales"
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        value={quantity}
        onChange={(e) => {
          setQuantity(e.target.value)
          setJustSaved(false)
        }}
        placeholder="0"
        hint="Las prendas que tienes ahora mismo en el local."
        required
      />

      {mutation.isError && (
        <InlineAlert>{getErrorMessage(mutation.error, 'No se pudo crear la categoría.')}</InlineAlert>
      )}

      {justSaved && !mutation.isError && <InlineAlert tone="success">Categoría creada.</InlineAlert>}

      <Button type="submit" isLoading={mutation.isPending} className="w-full">
        Añadir al inventario
      </Button>
    </form>
  )
}

export function AdminLocalInventoryPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'counter-inventory'],
    queryFn: adminApi.listCounterCategories,
  })

  const totalGarments = data?.reduce((sum, category) => sum + category.quantity, 0) ?? 0
  const emptyCategories = data?.filter((category) => category.quantity === 0).length ?? 0

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-blush-600">Local</p>
          <h1 className="text-4xl">Inventario</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-500">
            Lo que hay en el local, contado por categorías. Va aparte del catálogo web: aquí solo
            importa cuántas prendas quedan, y cada venta del mostrador las descuenta.
          </p>
        </div>

        <LocalTabs />
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-8">
          <NewCategoryForm />
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Prendas en el local"
              value={String(totalGarments)}
              icon={<Shirt className="size-4" aria-hidden />}
            />
            <StatCard
              label="Categorías"
              value={String(data?.length ?? 0)}
              icon={<Boxes className="size-4" aria-hidden />}
            />
            <StatCard
              label="Sin existencias"
              value={String(emptyCategories)}
              icon={<Package className="size-4" aria-hidden />}
              accent={emptyCategories > 0}
            />
          </div>

          {error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : data && data.length === 0 ? (
            <EmptyState
              title="El inventario está vacío"
              description="Crea la primera categoría con las prendas que tengas en el local; después podrás venderlas desde el mostrador."
              icon={<Boxes className="size-6" aria-hidden />}
            />
          ) : (
            <ul className="divide-y divide-ink-800/8 overflow-hidden rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50">
              {data?.map((category) => (
                <CategoryRow key={category.id} category={category} />
              ))}
            </ul>
          )}

          <p className="flex items-start gap-2 text-xs text-ink-500">
            <Check className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Corregir o eliminar una venta devuelve sus prendas a la categoría de la que salieron.
          </p>
        </div>
      </div>
    </div>
  )
}
