# E-Commerce Full-Stack (MVP)

Aplicación web de comercio electrónico construida con Next.js (App Router), Supabase y Stripe. Actualmente funciona como un MVP operativo con catálogo dinámico, carrito persistente y pasarela de pagos en modo prueba, mientras continúa en desarrollo para incorporar procesamiento asíncrono de órdenes.

## Stack Tecnológico
- **Frontend:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4
- **Base de datos:** Supabase (PostgreSQL)
- **Pagos:** Stripe Checkout (Test Mode)
- **Estado:** Zustand (con persistencia en `localStorage`)

## Funcionalidades Implementadas
- Listado dinámico de productos con control de stock desde Supabase.
- Carrito de compras persistente con cálculo automático de cantidades y subtotales.
- Endpoint `/api/checkout` con validación de disponibilidad y precios en servidor antes de generar la sesión de pago en Stripe.
- Limpieza automática del carrito al completar el flujo de compra.

## Roadmap (En desarrollo)
- [ ] Webhook de Stripe (`/api/webhooks/stripe`) para confirmar pagos de forma asíncrona.
- [ ] Descuento atómico de stock en PostgreSQL tras la confirmación del pago.
- [ ] Historial y registro de órdenes en base de datos.
- [ ] Autenticación de usuarios y panel básico de administración.
