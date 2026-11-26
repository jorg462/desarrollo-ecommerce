'use client';

import { useState } from 'react';
import { Product } from '@/types/ecommerce';
import { useCart } from '@/store/useCart';
import { ShoppingCart, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCart((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const priceFormatted = (product.price / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  }

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="mb-3.5 aspect-[4/3] overflow-hidden rounded-xl bg-neutral-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-neutral-400">
              Sin imagen
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold leading-snug text-neutral-900">
            {product.name}
          </h2>
          <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 text-sm font-bold text-neutral-900">
            {priceFormatted}
          </span>
        </div>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-neutral-600">
            {product.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
        <span
          className={`text-xs font-medium ${
            outOfStock ? 'text-red-600' : 'text-neutral-500'
          }`}
        >
          {outOfStock ? 'Agotado' : `Stock: ${product.stock}`}
        </span>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {added ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              Agregado
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? 'Sin stock' : 'Agregar'}
            </>
          )}
        </button>
      </div>
    </article>
  );
}