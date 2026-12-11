import Link from 'next/link';
import { MapPin, MessageCircle, Truck } from 'lucide-react';
import { BRAND, whatsappLink } from '@/lib/brand';
import { InstagramIcon as Instagram } from './icons';
import { Ornament } from './ornament';

export function Footer() {
  return (
    <footer id="contato" className="mt-24 bg-ink text-sand">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl uppercase tracking-[0.18em] text-gold-gradient">{BRAND.name}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-sand/80">{BRAND.description}</p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-light">Fale com a gente</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold-light">
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp {BRAND.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold-light">
                <Instagram className="h-4 w-4" aria-hidden="true" /> @{BRAND.instagram}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-light">Loja física</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <address className="not-italic">
                {BRAND.address}
                <br />
                {BRAND.city} – {BRAND.region}
                <br />
                {BRAND.country}
              </address>
            </li>
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4" aria-hidden="true" /> Enviamos para todo o Brasil
            </li>
            <li>
              <Link href="/pedido" className="underline decoration-gold/50 underline-offset-4 hover:text-gold-light">
                Acompanhar meu pedido
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <Ornament className="pb-6" />
      <p className="pb-8 text-center text-[11px] uppercase tracking-[0.25em] text-sand/50">
        © {new Date().getFullYear()} {BRAND.name} · casadelraro.com.br
      </p>
      <p className="-mt-5 pb-8 text-center text-[11px] tracking-[0.1em] text-sand/40">
        Loja com tecnologia{' '}
        <a href="https://ponteguai.com.br" target="_blank" rel="noopener" className="font-semibold text-sand/60 hover:text-gold-light">
          Ponteguai
        </a>
      </p>
    </footer>
  );
}
