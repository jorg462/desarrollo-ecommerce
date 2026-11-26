'use client';

import { useState } from 'react';
import { useCart } from '@/store/useCart';
import { Trash2, Plus, Minus, CreditCard, Loader2 } from 'lucide-react';

export function CartDrawer() {
  const { items, updateQuantity, removeItem, getTotalCents } = useCart();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalFormatted = (getTotalCents() / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  async function handleCheckout() {
    setErrorMsg(null);
    setLoading(true);

    try {
      const payload = items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      }));

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payload }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo iniciar el pago');
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error inesperado');
      setLoading(false);
    }
  }

  return (
    <aside className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm h-fit sticky top-6">
      <h2 className="text-lg font-bold text-neutral-900 mb-4">Tu Carrito</h2>

      {items.length === 0 ? (
        <p className="text-sm text-neutral-500 py-8 text-center">
          Todavía no agregaste productos.
        </p>
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-neutral-100">
            {items.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-neutral-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    ${((item.price * item.quantity) / 100).toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Restar cantidad"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="rounded border p-1 hover:bg-neutral-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Sumar cantidad"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="rounded border p-1 hover:bg-neutral-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Eliminar producto"
                    onClick={() => removeItem(item.id)}
                    className="ml-1 rounded p-1 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-neutral-200 pt-4 flex items-center justify-between font-bold text-neutral-900">
            <span>Total</span>
            <span>{totalFormatted}</span>
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleCheckout}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redirigiendo a Stripe...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Pagar con Stripe
              </>
            )}
          </button>
        </div>
      )}
    </aside>
  );
}