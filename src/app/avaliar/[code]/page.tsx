import type { Metadata } from 'next';
import { ReviewPage } from '@/components/review-page';

// The link is private to the buyer: no indexing, no referrer
export const metadata: Metadata = {
  title: 'Avaliar pedido',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type Props = { params: Promise<{ code: string }> };

export default async function ReviewRoute({ params }: Props) {
  const { code } = await params;
  return <ReviewPage code={code} />;
}
