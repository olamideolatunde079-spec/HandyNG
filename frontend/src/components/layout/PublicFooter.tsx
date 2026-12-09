import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';

export default function PublicFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand summary */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <BrandLogo href="/" variant="inverse" showTagline />
            <p className="text-sm text-gray-300 leading-relaxed pt-1">
              Local services and trusted artisan marketplace launching across Jalingo and Taraba
              State, Nigeria.
            </p>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Marketplace
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Browse Services
                </Link>
              </li>
              <li>
                <Link href="/artisans" className="hover:text-white transition-colors">
                  Find Artisans
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-white transition-colors">
                  Employment &amp; Jobs
                </Link>
              </li>
              <li>
                <Link href="/dashboard/hire" className="hover:text-white transition-colors">
                  Hire Workers
                </Link>
              </li>
              <li>
                <Link href="/dashboard/business" className="hover:text-white transition-colors">
                  Business &amp; Advertising
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-white transition-colors">
                  How HandyNG Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Accounts */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Company &amp; Accounts
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About HandyNG
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Create an Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Launch region & trust */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Taraba Launch Focus
            </h3>
            <p className="mt-3 text-sm text-gray-300 leading-relaxed">
              Launching in Jalingo and surrounding Taraba communities, built to connect local
              customers and artisans nationwide across Nigeria.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-400 sm:flex-row sm:items-center">
          <p>&copy; {year} HandyNG. Connecting You to Trusted Hands.</p>
          <p>Find. Trust. Get It Done. &middot; Jalingo, Taraba State, Nigeria</p>
        </div>
      </div>
    </footer>
  );
}
