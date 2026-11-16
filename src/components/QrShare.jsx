import { useEffect, useState } from 'react';
import { useLang } from '../context/LangContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const ACTION =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition';

// The QR is drawn here in the browser from the address this page is actually served at, so a
// poster printed from the live site, a preview deploy or a local run all point at the right URL
// and nothing has to be stored on the server for it.
export default function QrShare({ url, slug, shopName }) {
  const { t } = useLang();
  const toast = useToast();
  const [image, setImage] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    // The browser build of the encoder offers toDataURL only, so the bytes for the share sheet
    // come back out of that URL. Loaded here rather than at the top of the file because the
    // encoder is larger than everything else this page ships and most visitors never open it.
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(url, { type: 'png', width: 720, margin: 2 }))
      .then((dataUrl) => fetch(dataUrl).then((r) => r.blob()).then((blob) => ({ dataUrl, blob })))
      .then((image) => alive && setImage(image))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [url]);

  const fileName = `${slug}-call2now-qr.png`;
  const caption = t('Scan to open {name} on Call2Now', { name: shopName });

  async function share() {
    if (!image) return;
    const file = new File([image.blob], fileName, { type: 'image/png' });
    // Sharing the image itself is what gets a shop poster into WhatsApp or Instagram stories, so
    // it is tried first and the plain link is the fallback for browsers that cannot attach files.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: shopName, text: caption });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: shopName, text: caption, url });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t('Page link copied'));
    } catch {
      toast(t('Download the QR image to share it'), 'info');
    }
  }

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      {image ? (
        <img
          src={image.dataUrl}
          width={220}
          height={220}
          alt={t('QR code for {name}', { name: shopName })}
          className="h-[220px] w-[220px] rounded-2xl border border-slate-200 bg-white p-2"
        />
      ) : (
        <div className="grid h-[220px] w-[220px] place-items-center rounded-2xl bg-slate-50 px-4 text-center text-xs font-semibold text-slate-500">
          {failed ? t('The QR image could not be made in this browser. Share the page link instead.') : ''}
        </div>
      )}
      <p className="max-w-sm text-center text-sm font-semibold text-slate-600">{caption}</p>
      <p className="max-w-sm break-all text-center text-xs text-slate-400">{url.replace(/^https?:\/\//, '')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {image && (
          <a
            href={image.dataUrl}
            download={fileName}
            className={`${ACTION} bg-primary text-white shadow-card hover:bg-primary/90`}
            aria-label={t('Download QR code')}
          >
            <DownloadIcon />
            {t('Download QR')}
          </a>
        )}
        <button type="button" onClick={share} disabled={!image} className={`${ACTION} border border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary`} aria-label={t('Share QR code')}>
          <ShareIcon />
          {t('Share')}
        </button>
      </div>
    </div>
  );
}

function DownloadIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}
