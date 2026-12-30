import Link from 'next/link'
import { Bus, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react'

// lucide-react no longer ships brand icons, so these two are drawn inline in
// the same 24px/stroke style as the rest of the footer icons.
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-2.96-1.8-2.96-1.8 0-2.08 1.4-2.08 2.86V21H9V9z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke="none" />
    </svg>
  )
}

const footerLinks = {
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Careers', href: '/careers' },
    { label: 'Blog', href: '/blog' },
    { label: 'Press', href: '/press' },
  ],
  support: [
    { label: 'Help Centre', href: '/help' },
    { label: 'Live Bus Tracking', href: '/track' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Cancellation Policy', href: '/cancellation' },
    { label: 'Refund Policy', href: '/refund' },
    { label: 'Safety Guidelines', href: '/safety' },
  ],
  routes: [
    { label: 'Delhi to Varanasi', href: '/search?source=Delhi&destination=Varanasi' },
    { label: 'Delhi to Mumbai', href: '/search?source=Delhi&destination=Mumbai' },
    { label: 'Mumbai to Pune', href: '/search?source=Mumbai&destination=Pune' },
    { label: 'Bangalore to Chennai', href: '/search?source=Bangalore&destination=Chennai' },
    { label: 'Delhi to Jaipur', href: '/search?source=Delhi&destination=Jaipur' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'Grievance Redressal', href: '/grievance' },
  ],
}

const paymentMethods = [
  'Visa', 'Mastercard', 'UPI', 'NetBanking', 'Paytm', 'Google Pay', 'PhonePe', 'Razorpay',
]

// Real profiles only — the previous entries pointed at placeholder brand
// accounts (facebook.com/gosafe, x.com/gosafe, …) that don't exist.
const socialLinks = [
  { icon: LinkedInIcon, href: 'https://linkedin.com/in/pankaj-q', label: 'LinkedIn' },
  { icon: InstagramIcon, href: 'https://bpankaj.online', label: 'Instagram' },
  { icon: YouTubeIcon, href: 'https://youtu.be/kEvOV3E7wF4?si=LD9NdnddpApLr4by', label: 'YouTube' },
]

export default function Footer() {
  return (
    <footer className="bg-gray-950 dark:bg-gray-950 text-gray-400">
      {/* Main Footer */}
      <div className="gosafe-container py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-white">Go<span className="text-accent">Safe</span></span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              India&apos;s fastest growing bus booking platform. Safe, reliable & affordable bus travel across 80+ cities with real-time tracking, instant e-tickets & 24/7 support.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-accent" />
                <a href="mailto:support@gosafe.in" className="hover:text-white transition-colors">support@gosafe.in</a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-accent" />
                <a href="tel:+918000123456" className="hover:text-white transition-colors">+91 8449309324</a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-accent" />
                <span>New Delhi, India</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white text-sm mb-4">Company</h3>
            <ul className="space-y-2.5">
              {footerLinks.company.map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm hover:text-white transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white text-sm mb-4">Support</h3>
            <ul className="space-y-2.5">
              {footerLinks.support.map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm hover:text-white transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white text-sm mb-4">Popular Routes</h3>
            <ul className="space-y-2.5">
              {footerLinks.routes.map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white text-sm mb-4">Legal</h3>
            <ul className="space-y-2.5">
              {footerLinks.legal.map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm hover:text-white transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Payment Methods & Social */}
        <div className="mt-10 pt-8 border-t border-gray-800">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">We Accept</h4>
              <div className="flex flex-wrap gap-2">
                {paymentMethods.map(m => (
                  <span key={m} className="text-xs px-3 py-1.5 rounded-md bg-gray-800 text-gray-300 border border-gray-700">
                    {m}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {socialLinks.map(s => {
                const Icon = s.icon
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    aria-label={s.label}
                    className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-accent hover:text-white transition-all"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="gosafe-container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span>© {new Date().getFullYear()} GoSafe. All rights reserved.</span>
          <span className="text-gray-600">Made in India 🇮🇳</span>
        </div>
      </div>
    </footer>
  )
}
