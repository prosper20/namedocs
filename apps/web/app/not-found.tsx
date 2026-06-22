import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="font-mono text-sm text-fd-muted-foreground">404</p>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="max-w-md text-fd-muted-foreground">
        We couldn’t find that page. It may have moved, or the name hasn’t been documented yet.
      </p>
      <Link href="/" className={cn(buttonVariants({ variant: 'default' }))}>
        Back to home
      </Link>
    </main>
  );
}
