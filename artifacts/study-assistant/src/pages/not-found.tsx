import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return (
    <div className="grid min-h-[100dvh] place-items-center bg-[#F8F4EA] px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-7 grid h-14 w-14 place-items-center rounded-2xl bg-[#E8D3A6] text-[hsl(var(--primary))]">
          <Compass size={25} />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-[#B68127]">A page wandered off</p>
        <h1 className="mt-3 font-display text-[46px] leading-none tracking-[-.05em]">Nothing to study here.</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">The page you were looking for does not belong to this study space.</p>
        <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground" data-testid="link-not-found-home">
          <ArrowLeft size={15} /> Back to overview
        </Link>
      </div>
    </div>
  );
}