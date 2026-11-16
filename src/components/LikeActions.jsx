import { useState } from 'react';
import likeService from '../services/likeService.js';
import { errMsg } from '../services/api.js';
import { deviceId, hasLiked, rememberLike } from '../utils/device.js';
import { useLang } from '../context/LangContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const BASE =
  'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition sm:px-5 sm:py-3';

// The public reaction a shop competes on. Liking needs no account: the browser sends the device
// id it made for itself and the server answers with the new total. Reviews stay hidden until the
// review form exists, because a button that opens nothing is worse than no button.
export default function LikeActions({ slug, likes = 0, shopName = '' }) {
  const { t } = useLang();
  const toast = useToast();
  const [count, setCount] = useState(likes);
  const [liked, setLiked] = useState(() => hasLiked(slug));
  const [busy, setBusy] = useState(false);

  async function like() {
    if (liked || busy) return;
    setBusy(true);
    try {
      const res = await likeService.like(slug, deviceId());
      setCount(res.likes ?? count + 1);
      setLiked(true);
      rememberLike(slug);
      toast(t('Thanks for your like'));
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={like}
        disabled={busy || liked}
        aria-pressed={liked}
        aria-label={t('Like {name}', { name: shopName })}
        className={`${BASE} ${liked ? 'border-gred bg-gred text-white' : 'border border-slate-200 bg-white text-slate-700 hover:border-gred hover:text-gred'} disabled:cursor-default`}
      >
        <HeartIcon filled={liked} />
        {liked ? t('Liked') : t('Like')}
        <span className="tabular-nums">{count}</span>
      </button>
    </div>
  );
}

function HeartIcon({ filled }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
