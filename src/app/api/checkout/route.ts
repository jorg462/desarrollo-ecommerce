import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';

interface CheckoutInputItem {
  id: string;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const items: CheckoutInputItem[] = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío' }, { status: 400 });
    }

    const productIds = items.map((i) => i.id);
    const { data: dbProducts, error } = await supabase
      .from('products')
      .select('id, name, price, stock, image_url')
      .in('id', productIds);

    if (error || !dbProducts) {
      return NextResponse.json(
        { error: 'No se pudieron consultar los productos' },
        { status: 500 }
      );
    }

    const line_items = items.map((item) => {
      const qty = Math.floor(Number(item.quantity));
      if (!Number.isFinite(qty) || qty <= 0) {
        throw new Error('Cantidad inválida');
      }

      const product = dbProducts.find((p) => p.id === item.id);
      if (!product) {
        throw new Error('Producto inexistente');
      }
      if (product.stock < qty) {
        throw new Error(`Stock insuficiente para ${product.name}`);
      }

      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
            images: product.image_url ? [product.image_url] : [],
          },
          unit_amount: product.price,
        },
        quantity: qty,
      };
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/`,
      metadata: {
        cart: JSON.stringify(items),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error en checkout';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}