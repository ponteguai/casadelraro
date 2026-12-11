import type { Metadata } from 'next';
import { LastOrder } from '@/components/last-order';

export const metadata: Metadata = {
  title: 'Acompanhar pedido',
  robots: { index: false, follow: false },
};

export default function OrderLookupPage() {
  return <LastOrder />;
}
