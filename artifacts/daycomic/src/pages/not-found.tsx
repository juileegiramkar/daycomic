import { Link } from 'wouter';

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4">
      <div className="ink-box ink-shadow w-full max-w-md overflow-hidden rounded-md bg-[var(--paper)] text-center">
        <div className="halftone border-b-[2.5px] border-[var(--ink)] bg-[#9fd3f0] p-6">
          <p className="font-comic text-[72px] leading-none">404</p>
        </div>
        <div className="p-6">
          <p className="font-comic text-[26px]">This page got cut in editing.</p>
          <p className="mt-1 text-[14px] opacity-75">Nothing printed here. Let's head back to the front page.</p>
          <Link href="/" className="press mt-5 inline-block rounded-md border-[2.5px] border-[var(--ink)] bg-[#ffd449] px-4 py-2 font-comic text-[18px] ink-shadow-sm" data-testid="link-home">
            Front page
          </Link>
        </div>
      </div>
    </div>
  );
}
