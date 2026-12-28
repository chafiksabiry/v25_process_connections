import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import {
  CONSENT_OPEN_EVENT,
  readConsent,
  saveConsent,
  type ConsentChoice,
} from '../lib/consent';
import { cookieBannerDir, cookiePolicyHref, COOKIE_BANNER_TEXTS, readCookieBannerLang } from '../lib/cookieBannerI18n';

const linkButton: React.CSSProperties = {
  padding: 0,
  border: 0,
  background: 'none',
  color: '#ffffff',
  font: 'inherit',
  textDecoration: 'underline',
  cursor: 'pointer',
};

/** Hauteur occupée en bas de l'écran par la barre : les pages s'en servent pour garder leurs boutons visibles au-dessus. */
const HEIGHT_VAR = '--harx-cookie-h';
/** Présent sur <html> tant que la barre est affichée : le bouton WhatsApp s'efface (il recouvrirait les boutons de la page). */
const OPEN_ATTR = 'data-cookie-bar';

const buttonBase: React.CSSProperties = {
  flex: '1 1 120px',
  padding: '9px 14px',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  border: '1px solid #ffffff',
  background: '#ffffff',
  color: '#111827',
};

/**
 * Barre fine en bas de l'écran (28/12/2026) : l'ancien panneau couvrait près de la moitié d'un écran de mobile et cachait le bouton du quiz
 * et de l'inscription. « Refuser » et « Accepter » ont la même taille et la même couleur ; le texte complet et les catégories sont dans
 * « Personnaliser ».
 * Rendu dans <body> via un portail : le #root de l'hôte est écrêté (clip) quand il ne contient
 * aucune page hôte, ce qui masquerait un élément fixe rendu à l'intérieur.
 */
export default function CookieBanner() {
  const { pathname } = useLocation();
  // Langue de la page : préfixe /fr, /en, /es, /ar, sinon langue mémorisée par le site (voir lib/cookieBannerI18n.ts).
  // Un changement de langue sans rechargement (sélecteur du site d'accueil) met à jour <html lang/dir> : on relit alors la langue.
  const [, setLangTick] = useState(0);
  useEffect(() => {
    const bump = () => setLangTick((n) => n + 1);
    const observer = new MutationObserver(bump);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    window.addEventListener('storage', bump);
    return () => {
      observer.disconnect();
      window.removeEventListener('storage', bump);
    };
  }, []);
  const lang = readCookieBannerLang(pathname);
  const t = COOKIE_BANNER_TEXTS[lang];
  const cookiesHref = cookiePolicyHref(lang);

  const [open, setOpen] = useState<boolean>(() => readConsent() === null);
  const [customizing, setCustomizing] = useState(false);
  const [draft, setDraft] = useState<ConsentChoice>(() => readConsent() ?? { analytics: false, marketing: false });

  useEffect(() => {
    const onOpen = () => {
      setDraft(readConsent() ?? { analytics: false, marketing: false });
      setCustomizing(true);
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = barRef.current;
    // Panneau « Personnaliser » ouvert : la page n'a pas à remonter ses boutons.
    if (!open || customizing || !el) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty(HEIGHT_VAR, `${Math.ceil(el.getBoundingClientRect().height)}px`);
    measure();
    root.setAttribute(OPEN_ATTR, '');
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    const padding = document.body.style.paddingBottom;
    document.body.style.paddingBottom = `var(${HEIGHT_VAR})`;
    return () => {
      observer?.disconnect();
      root.style.removeProperty(HEIGHT_VAR);
      root.removeAttribute(OPEN_ATTR);
      document.body.style.paddingBottom = padding;
    };
  }, [open, customizing]);

  const choose = (choice: ConsentChoice) => {
    setOpen(false);
    setCustomizing(false);
    saveConsent(choice);
  };

  // Plus de bouton flottant : le panneau se rouvre depuis le lien « Gérer mes cookies » du pied de page.
  if (!open) return null;

  return createPortal(
    <div
      ref={barRef}
      role="dialog"
      aria-modal="false"
      aria-label={t.title}
      lang={lang}
      dir={cookieBannerDir(lang)}
      data-testid="cookie-banner"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2147483000,
        boxSizing: 'border-box',
        maxHeight: '80vh',
        overflowY: 'auto',
        padding: '10px 14px calc(10px + env(safe-area-inset-bottom, 0px))',
        background: '#111827',
        color: '#ffffff',
        boxShadow: '0 -6px 20px rgba(0,0,0,0.3)',
        fontFamily: 'system-ui, sans-serif',
        fontSize: 14,
        lineHeight: 1.4,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 20px', maxWidth: 1100, margin: '0 auto' }}>
        {customizing ? (
          <div style={{ flex: '1 1 100%' }}>
            <strong style={{ display: 'block', fontSize: 16, marginBottom: 6 }}>{t.title}</strong>
            <p style={{ margin: '0 0 12px' }}>
              {t.body}{' '}
              <a href={cookiesHref} style={{ color: '#ffffff', textDecoration: 'underline' }}>{t.more}</a>
            </p>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
              <input type="checkbox" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} />
              <span>{t.analytics}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <input type="checkbox" checked={draft.marketing} onChange={(e) => setDraft({ ...draft, marketing: e.target.checked })} />
              <span>{t.marketing}</span>
            </label>
          </div>
        ) : (
          <p style={{ flex: '1 1 300px', margin: 0 }}>
            {t.short}{' '}
            <button type="button" style={linkButton} onClick={() => setCustomizing(true)}>{t.customize}</button>
            {' · '}
            <a href={cookiesHref} style={{ color: '#ffffff', textDecoration: 'underline', whiteSpace: 'nowrap' }}>{t.more}</a>
          </p>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: '1 1 300px' }}>
          <button type="button" style={buttonBase} onClick={() => choose({ analytics: false, marketing: false })}>{t.refuse}</button>
          {customizing && (
            <button type="button" style={buttonBase} onClick={() => choose(draft)}>{t.save}</button>
          )}
          <button type="button" style={buttonBase} onClick={() => choose({ analytics: true, marketing: true })}>{t.accept}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
