import type { Metadata } from 'next';
import { OrderView } from '@/components/order-view';

export const metadata: Metadata = {
  title: 'Meu pedido',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OrderPage({ params, searchParams }: Props) {
  const { token } = await params;
  const query = await searchParams;
  const issue = query.pagamento;
  return (
    <OrderView
      token={token}
      justPlaced={query.novo === '1'}
      paymentIssue={issue === 'not_available' || issue === 'gateway_error' ? issue : null}
    />
  );
}
