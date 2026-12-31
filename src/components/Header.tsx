'use client';

import React, { useState } from 'react';

const SERVICE_LINKS = [
  { href: '/residential', label: 'Home cleaning' },
  { href: '/services/deep-cleaning', label: 'Deep cleaning' },
  { href: '/services/end-of-tenancy-cleaning', label: 'End-of-tenancy cleaning' },
  { href: '/services/carpet-cleaning', label: 'Carpet cleaning' },
  { href: '/services/office-cleaning', label: 'Office cleaning' },
  { href: '/commercial', label: 'Commercial cleaning' },
];

const PAGE_LINKS = [
  { href: '/property-professionals', label: 'Property professionals' },
  { href: '/areas', label: 'Areas' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

/**
 * Header Component
 * Sticky navigation bar with mobile menu
 * Fully accessible with keyboard navigation
 */
export const Header: React.FC<{ logoSrc?: string }> = ({ logoSrc }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape') {
      closeMenu();
    }
  };

  const link =
    'rounded px-2 py-2 font-semibold text-brand-navy hover:underline underline-offset-8 decoration-brand-gold decoration-2';

  return (
    <header className="sticky top-0 z-50 border-b-4 border-brand-gold bg-white text-brand-navy shadow-sm">
      <nav className="mx-auto flex max-w-container items-center justify-between gap-3 px-4 py-3">
        <a href="/" className="leading-none">
          {logoSrc ? (
            <img src={logoSrc} alt="Neatedge Cleaning" className="h-8 w-auto" />
          ) : (
            <>
              <span className="block font-cinzel text-2xl font-bold text-brand-main">Neatedge</span>
              <span className="block text-xs font-semibold text-brand-navy">Cleaning Ltd</span>
            </>
          )}
        </a>

        <div className="hidden items-center gap-2 lg:flex">
          <div className="group relative">
            <a href="/services" className={`${link} inline-block`}>Services</a>
            <ul className="invisible absolute left-0 top-full w-64 rounded-b-xl border-t-4 border-brand-navy bg-white py-2 shadow-xl group-focus-within:visible group-hover:visible">
              {SERVICE_LINKS.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className="block px-4 py-2 font-semibold hover:bg-grey-light">{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
          {PAGE_LINKS.map((l) => (
            <a key={l.href} href={l.href} className={link}>{l.label}</a>
          ))}
        </div>

        <div className="hidden items-center gap-4 whitespace-nowrap lg:flex">
          <a href="tel:07414451722" className={link}>07414 451722</a>
          <a href="/contact?enquiry=estimate" className="rounded bg-brand-gold px-5 py-3 font-semibold !text-brand-navy hover:brightness-90">
            Get a free quote
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a href="tel:07414451722" className="rounded bg-brand-gold px-4 py-2 font-semibold !text-brand-navy" aria-label="Call 07414 451722">
            Call
          </a>
          <button
            onClick={toggleMenu}
            onKeyDown={handleKeyDown}
            className="rounded border-2 border-brand-navy px-3 py-2 font-semibold text-brand-navy"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <div id="mobile-menu" className="max-h-[75vh] overflow-y-auto border-t border-grey-300 bg-white px-4 py-3 lg:hidden">
          {[...SERVICE_LINKS, ...PAGE_LINKS].map((l) => (
            <a key={l.href} href={l.href} onClick={closeMenu} className="block border-b border-grey-200 py-3 font-semibold text-brand-navy">
              {l.label}
            </a>
          ))}
          <a href="/contact?enquiry=estimate" onClick={closeMenu} className="mt-3 block rounded bg-brand-gold py-3 text-center font-semibold !text-brand-navy">
            Get a free quote
          </a>
        </div>
      )}
    </header>
  );
};

export default Header;
