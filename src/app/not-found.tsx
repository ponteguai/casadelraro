import Link from 'next/link';
import { Ornament } from '@/components/ornament';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">404</p>
      <h1 className="mt-3 font-display text-5xl text-ink">Página não encontrada</h1>
      <Ornament className="mt-6" />
      <p className="mt-6 text-ink-soft">O que você procura pode ter mudado de lugar.</p>
      <Link
        href="/#perfumes"
        className="bg-gold-gradient mt-8 inline-flex h-12 items-center rounded-full px-8 text-xs font-semibold uppercase tracking-[0.25em] text-white"
      >
        Ver perfumes
      </Link>
    </div>
  );
}
