import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Falta firma de Stripe' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Firma inválida';
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const supabaseAdmin = getSupabaseAdmin();

    let cartItems: { id: string; quantity: number }[] = [];
    try {
      cartItems = JSON.parse(session.metadata?.cart || '[]');
    } catch {
      cartItems = [];
    }

    const { error: orderError } = await supabaseAdmin.from('orders').insert({
      stripe_session_id: session.id,
      customer_email: session.customer_details?.email || 'sin-email',
      total_amount: session.amount_total ?? 0,
      status: 'paid',
      items: cartItems,
    });

    if (orderError) {
      console.error('Error guardando orden:', orderError);
      return NextResponse.json({ error: 'Error al guardar orden' }, { status: 500 });
    }

    for (const item of cartItems) {
      const { data: prod } = await supabaseAdmin
        .from('products')
        .select('stock')
        .eq('id', item.id)
        .single();

      if (prod) {
        await supabaseAdmin
          .from('products')
          .update({ stock: Math.max(0, prod.stock - item.quantity) })
          .eq('id', item.id);
      }
    }
  }

  return NextResponse.json({ received: true });
}