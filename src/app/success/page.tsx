'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/store/useCart';
import { CheckCircle2 } from 'lucide-react';

export default function SuccessPage() {
  const clearCart = useCart((state) => state.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
      <h1 className="mt-4 text-2xl font-bold text-neutral-900">
        ¡Pago completado con éxito!
      </h1>
      <p className="mt-2 text-sm text-neutral-600">
        Stripe confirmó la transacción y el webhook registrará la orden en Supabase.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
      >
        Volver a la tienda
      </Link>
    </main>
  );
}