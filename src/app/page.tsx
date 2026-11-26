import { supabase } from '@/lib/supabase';
import { Product } from '@/types/ecommerce';
import { ProductCard } from '@/components/ProductCard';
import { CartDrawer } from '@/components/CartDrawer';


export default async function HomePage() {
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <p className="text-red-600">Error al cargar productos: {error.message}</p>
      </main>
    );
  }

  const list = (products ?? []) as Product[];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
          Tienda Tech
        </h1>
        <p className="mt-1 text-neutral-600">
          Catálogo en tiempo real con Supabase y pagos de prueba con Stripe.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {list.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>

        <CartDrawer />
      </div>
    </main>
  );
}