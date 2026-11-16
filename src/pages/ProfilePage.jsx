import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import RotatingRow from '../components/RotatingRow.jsx';
import SideAdRail from '../components/SideAds.jsx';
import LoadingOverlay from '../components/LoadingOverlay.jsx';
import LikeActions from '../components/LikeActions.jsx';
import QrShare from '../components/QrShare.jsx';
import profileService from '../services/profileService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { paletteFor } from '../utils/categories.js';
import { formatAddress } from '../utils/geo.js';
import { callLink, waLink, mapsLink } from '../utils/contact.js';
import { assetUrl, errMsg } from '../services/api.js';
import Seo from '../seo/Seo.jsx';
import { missingProfileSeo, privateScreenSeo, profilePendingSeo, profileSeo } from '../seo/pages.js';
import { ROBOTS, absoluteUrl, profilePath } from '../seo/site.js';

const OWNER_PRIVATE = privateScreenSeo('/profile');

// The owner view shows the same business plus private context, so it is never indexed and
// it points Google at the public /:slug URL as the single canonical version.
function ownerSeo(profile) {
  if (!profile) return OWNER_PRIVATE;
  return { ...profileSeo(profile), robots: ROBOTS.hidden, canonical: absoluteUrl(profilePath(profile.pageSlug)), jsonLd: [] };
}

export default function ProfilePage({ ownerMode = false }) {
  const { slug } = useParams();
  const { user } = useAuth();
  const { t } = useLang();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    setLoading(true);
    const req = ownerMode ? profileService.mine() : profileService.bySlug(slug);
    req
      .then((d) => setProfile(d.profile))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [slug, ownerMode]);

  if (loading)
    return (
      <div className="flex min-h-screen flex-col">
        <Seo {...(ownerMode ? ownerSeo(null) : profilePendingSeo(slug))} />
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6">
          <div className="card h-[70vh] animate-pulse bg-slate-100" />
        </main>
        <Footer />
        <LoadingOverlay />
      </div>
    );

  if (!profile)
    return (
      <div className="min-h-screen">
        <Seo {...(ownerMode ? ownerSeo(null) : missingProfileSeo(slug))} />
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-xl font-bold text-slate-800">{ownerMode ? t('You have no profile yet') : t('Profile not found')}</h1>
          <p className="mt-2 text-sm text-slate-500">{error || t('This business page does not exist.')}</p>
          {ownerMode && user?.role !== 'admin' && (
            <Link to="/create-profile" className="btn-primary mt-6">
              {t('Create your profile')}
            </Link>
          )}
        </div>
      </div>
    );

  const p = paletteFor(profile.category || profile.shopName);
  const isOwner = user && String(profile.user?._id || profile.user) === String(user._id);
  const banner = assetUrl(profile.shopImage, 640);
  const wa = waLink(profile);
  const tel = callLink(profile);
  const maps = mapsLink(profile);
  const products = profile.products || [];
  const gallery = (profile.gallery || []).slice(0, 5);

  return (
    <div className="flex min-h-screen flex-col">
      <Seo {...(ownerMode ? ownerSeo(profile) : profileSeo(profile))} />
      <Navbar />
      <div className="flex flex-1 items-stretch">
        <SideAdRail side="left" />
        <div className="min-w-0 flex-1">
          <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
            <div className="mb-4">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
              >
                <ChevronLeftIcon />
                {t('Back to home')}
              </Link>
            </div>
            {isOwner && !profile.verified && (
              <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-gyellow/50 bg-gyellow/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-slate-700">
                  {t('Your profile is not verified yet. To verify your profile, WhatsApp us and our team will activate it.')}
                </p>
                <a
                  href={`https://wa.me/919305035828?text=${encodeURIComponent(
                    t('Hi Call2Now, please verify my business profile: {url}', { url: window.location.href })
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-ggreen px-4 py-2.5 text-sm font-bold text-white shadow-card transition hover:brightness-110"
                >
                  <WhatsAppIcon />
                  {t('WhatsApp us')}
                </a>
              </div>
            )}
            <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white shadow-card">
              {/* gallery */}
              {gallery.length > 0 && (
                <div className="p-6 sm:p-10">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="section-title">{t('Gallery ({count})', { count: gallery.length })}</h2>
                    <button onClick={() => setModal('gallery')} className="text-sm font-semibold text-primary hover:underline">
                      {t('See all')}
                    </button>
                  </div>
                  <RotatingRow
                    items={gallery}
                    target={4}
                    stepMs={3000}
                    aspect="aspect-[3/4]"
                    render={(g, i) => (
                      <img src={assetUrl(g, 640)} alt={`${profile.shopName} ${i + 1}`} className="h-full w-full rounded-xl object-cover" />
                    )}
                  />
                </div>
              )}

          {/* profile picture, name, contact actions, about and full info */}
          <div className="grid gap-8 p-6 sm:p-10 xl:grid-cols-[320px_1fr] xl:gap-10">
            <div className="mx-auto w-64 sm:mx-0 sm:w-80">
              {banner ? (
                <img src={banner} alt={profile.shopName} className="aspect-[3/4] w-full rounded-2xl object-cover shadow-card" />
              ) : (
                <div className={`grid aspect-[3/4] w-full place-items-center rounded-2xl px-6 text-center ${p.avatar}`}>
                  <span className="text-3xl font-extrabold leading-tight text-white sm:text-4xl">{profile.shopName}</span>
                </div>
              )}
              {/* xl is where the photo column gains the empty space below it. */}
              <div className="mt-6 hidden flex-wrap gap-2 text-sm font-semibold xl:flex">
                <DeliveryBadges profile={profile} />
              </div>
            </div>

            <div>
              <h1 className="flex flex-wrap items-center gap-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                {profile.shopName}
                {profile.verified && (
                  <span
                    title={t('Verified by Call2Now')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ggreen/10 px-3 py-1 text-xs font-bold text-ggreen"
                  >
                    <VerifiedTick />
                    {t('Verified')}
                  </span>
                )}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                <span className={`chip ${p.chip}`}>{t(profile.category === 'Other' ? profile.customCategory : profile.category)}</span>
                <span className="ml-2">{formatAddress(profile)}</span>
              </p>

              <LikeActions slug={profile.pageSlug} likes={profile.likes} shopName={profile.shopName} />

              <div className="mt-6 flex flex-wrap gap-3">
                {tel && (
                  <a
                    href={tel}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold text-white shadow-card transition hover:bg-primary/90"
                  >
                    <PhoneIcon />
                    {t('Call now')}
                  </a>
                )}
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-ggreen/30 bg-ggreen/5 px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold text-ggreen transition hover:bg-ggreen/10"
                  >
                    <WhatsAppIcon />
                    {t('WhatsApp')}
                  </a>
                )}
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
                >
                  <MailIcon />
                  {t('Email')}
                </a>
                {maps && (
                  <a
                    href={maps}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
                  >
                    <DirectionsIcon />
                    {t('Get directions')}
                  </a>
                )}
                {SOCIAL_BUTTONS.filter((s) => profile[s.key]).map((s) => (
                  <a
                    key={s.key}
                    href={profile[s.key]}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
                  >
                    <s.Icon />
                    {t(s.label)}
                  </a>
                ))}
              </div>

              {isOwner && (
                <div className="mt-4">
                  <Link to="/create-profile?edit=1" className="btn-outline !py-2 text-sm">
                    {t('Edit profile')}
                  </Link>
                </div>
              )}

              {profile.description && (
                <div className="mt-7">
                  <h2 className="section-title">{t('About')}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{profile.description}</p>
                </div>
              )}

              <div className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <InfoCell label={t('Owner')} value={profile.ownerName} />
                <InfoCell label={t('Phone')} value={profile.phone} />
                <InfoCell label={t('WhatsApp')} value={profile.whatsapp} />
                <InfoCell label={t('Email')} value={profile.email} />
                <InfoCell label={t('In market since')} value={profile.inMarketSince} />
                <InfoCell label={t('Operation days')} value={profile.operationDays?.map((d) => t(d)).join(', ') || ''} />
                <InfoCell
                  label={t('Timing')}
                  value={
                    profile.operationOpen && profile.operationClose
                      ? t('{open} to {close}', { open: profile.operationOpen, close: profile.operationClose })
                      : ''
                  }
                />
                {profile.gst && <InfoCell label={t('GST')} value={profile.gst} />}
                <PageUrlCell url={absoluteUrl(profilePath(profile.pageSlug))} shopName={profile.shopName} onQr={() => setModal('qr')} />
              </div>

              {/* Below xl the photo stacks above the details, so the pills stay at the end. */}
              <div className="mt-7 flex flex-wrap gap-2 text-sm font-semibold xl:hidden">
                <DeliveryBadges profile={profile} />
              </div>
            </div>
          </div>

          {/* products */}
          {products.length > 0 && (
            <div className="p-6 sm:p-10">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="section-title">{t('Products ({count})', { count: products.length })}</h2>
                <button onClick={() => setModal('products')} className="text-sm font-semibold text-primary hover:underline">
                  {t('See all')}
                </button>
              </div>
              <RotatingRow items={products} target={4} aspect="" render={(pr) => <ProductTile pr={pr} />} />
            </div>
          )}
            </div>
          </main>
        </div>
        <SideAdRail side="right" />
      </div>

      {modal === 'products' && (
        <SeeAllModal title={t('All products ({count})', { count: products.length })} onClose={() => setModal(null)}>
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map((pr) => (
              <ProductTile key={pr._id} pr={pr} />
            ))}
          </div>
        </SeeAllModal>
      )}
      {modal === 'gallery' && (
        <SeeAllModal title={t('All photos ({count})', { count: gallery.length })} onClose={() => setModal(null)}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((g, i) => (
              <img key={i} src={assetUrl(g, 480)} alt={`${profile.shopName} ${i + 1}`} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-xl object-cover" />
            ))}
          </div>
        </SeeAllModal>
      )}

      {modal === 'qr' && (
        <SeeAllModal title={t('QR code for {name}', { name: profile.shopName })} onClose={() => setModal(null)}>
          {/* Scanned from a phone, so it has to carry the address this page is really served at,
              not the canonical URL the search engines are pointed at. */}
          <QrShare url={window.location.origin + profilePath(profile.pageSlug)} slug={profile.pageSlug} shopName={profile.shopName} />
        </SeeAllModal>
      )}

      <Footer />
    </div>
  );
}

function ProductTile({ pr }) {
  const { t } = useLang();
  const img = assetUrl(pr.image, 400);
  const off = pr.price && pr.discountedPrice ? Math.round(((pr.price - pr.discountedPrice) / pr.price) * 100) : 0;
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white">
      {img && <img src={img} alt={pr.name} loading="lazy" decoding="async" className="aspect-[4/5] max-h-52 w-full object-cover" />}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-slate-800">{pr.name}</h3>
          {off > 0 && <span className="chip bg-ggreen/10 text-ggreen">{t('{off}% off', { off })}</span>}
        </div>
        <p className="mt-1 text-sm">
          {pr.discountedPrice != null && <span className="font-bold text-slate-900">₹{pr.discountedPrice} </span>}
          {pr.price != null && (
            <span className={pr.discountedPrice != null ? 'text-xs text-slate-400 line-through' : 'font-bold text-slate-900'}>
              ₹{pr.price}
            </span>
          )}
        </p>
        <p className="mt-2 line-clamp-3 text-xs text-slate-500">{pr.description}</p>
      </div>
    </div>
  );
}

function InfoCell({ label, value }) {
  const { t } = useLang();
  return (
    <div className="border-b border-slate-100 pb-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      <p className="mt-0.5 text-sm font-semibold text-slate-700">{value || t('Not set')}</p>
    </div>
  );
}

function DeliveryBadges({ profile }) {
  const { t } = useLang();
  return (
    <>
      <Badge on={profile.onlineDelivery} yes={t('Online delivery available')} no={t('No online delivery')} />
      <Badge on={profile.panIndia} yes={t('Delivery pan India')} no={t('Local delivery only')} />
    </>
  );
}

// navigator.clipboard only exists in a secure context, so plain http previews still copy.
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-40px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

function PageUrlCell({ url, shopName, onQr }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      ok = legacyCopy(url);
    }
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function share() {
    if (canShare) {
      navigator.share({ title: shopName, text: t('{shopName} on Call2Now', { shopName }), url }).catch(() => {});
      return;
    }
    // Browsers without the share API (desktop Electron, older Safari) still get a sheet.
    window.open(`https://wa.me/?text=${encodeURIComponent(t('{shopName} on Call2Now: {url}', { shopName, url }))}`, '_blank', 'noopener');
  }

  const action =
    'inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-primary hover:text-primary';

  return (
    <div className="border-b border-slate-100 pb-2 sm:col-span-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('Page URL')}</span>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700" title={url}>
          {url.replace(/^https?:\/\//, '')}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={copy} className={action} aria-label={t('Copy page URL')}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? t('Copied') : t('Copy')}
          </button>
          <button type="button" onClick={share} className={action} aria-label={t('Share page URL')} title={canShare ? t('Share this page') : t('Share this page on WhatsApp')}>
            <ShareIcon />
            {t('Share')}
          </button>
          <button type="button" onClick={onQr} className={action} aria-label={t('Show QR code')} title={t('A QR code of this page to download or share')}>
            <QrIcon />
            {t('QR code')}
          </button>
        </div>
      </div>
    </div>
  );
}

function SeeAllModal({ title, onClose, children }) {
  const { t } = useLang();
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label={t('Close')}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Badge({ on, yes, no }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${on ? 'bg-ggreen/10 text-ggreen' : 'bg-slate-100 text-slate-400'}`}>
      <span>{on ? '✓' : '✕'}</span>
      {on ? yes : no}
    </span>
  );
}

const SOCIAL_BUTTONS = [
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'x', label: 'X', Icon: XIcon },
  { key: 'youtube', label: 'YouTube', Icon: YouTubeIcon },
  { key: 'telegram', label: 'Telegram', Icon: TelegramIcon },
  { key: 'website', label: 'Website', Icon: GlobeIcon },
];

function InstagramIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l16 16" />
      <path d="M20 4L4 20" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2C2 8.9 2 12 2 12s0 3.1.4 4.8a2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2C22 15.1 22 12 22 12s0-3.1-.4-4.8ZM10.2 15.3V8.7l5.7 3.3-5.7 3.3Z"
      />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9.04 15.51l-.38 5.4c.54 0 .78-.23 1.06-.5l2.55-2.44 5.28 3.87c.97.53 1.66.25 1.92-.9l3.48-16.3c.31-1.44-.52-2.02-1.47-1.66L1.4 10.63c-1.42.55-1.4 1.34-.24 1.7l5.22 1.62L18.5 6.4c.57-.37 1.08-.17.66.2z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.25 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.36 11.36 0 0 0 .57 3.57 1 1 0 0 1-.25 1.01l-2.2 2.21z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}

function DirectionsIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="14" height="14" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-4-4" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" x2="12" y1="2" y2="15" />
    </svg>
  );
}

function QrIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM21 14v3M14 21h3M21 18v3" />
    </svg>
  );
}

function VerifiedTick() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.5 14.7 4l3.6-.3 1 3.5 3 1.9-1.6 3.3 1.6 3.3-3 1.9-1 3.5-3.6-.3L12 22.5 9.3 20l-3.6.3-1-3.5-3-1.9L3.3 12 1.7 8.6l3-1.9 1-3.5L9.3 4 12 1.5Zm4.3 7.6-1.4-1.4-5 5-2.2-2.2-1.4 1.4 3.6 3.6 6.4-6.4Z" />
    </svg>
  );
}
