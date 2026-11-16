import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import SearchBar from '../components/SearchBar.jsx';
import ProfileCard from '../components/ProfileCard.jsx';
import SideAdRail from '../components/SideAds.jsx';
import LoadingOverlay, { CardSkeleton } from '../components/LoadingOverlay.jsx';
import searchService from '../services/searchService.js';
import loadWithRetry from '../utils/loadWithRetry.js';
import { useRegion } from '../context/RegionContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import Seo from '../seo/Seo.jsx';
import { SEARCH_HEADING, searchSeo } from '../seo/pages.js';

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const location = params.get('location') || '';
  const suggested = params.get('suggested') || '';
  // null means "still waiting", so a backend that is only slow never reads as no matches.
  const [results, setResults] = useState(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const { country } = useRegion();
  const { t } = useLang();

  useEffect(() => {
    let live = true;
    setResults(null);
    setFailed(false);
    loadWithRetry(() => searchService.search({ q, category, location, country, suggested }), () => !live).then(
      (res) => {
        if (!res) return;
        setResults(res.profiles);
        setFailed(res.failed);
      }
    );
    return () => {
      live = false;
    };
  }, [q, category, location, country, suggested, reload]);

  const loading = results === null;

  return (
    <div className="flex min-h-screen flex-col">
      <Seo {...searchSeo()} />
      <Navbar />
      <div className="flex flex-1 items-stretch">
        <SideAdRail side="left" />
        <div className="min-w-0 flex-1">
          <main>
            <h1 className="sr-only">{SEARCH_HEADING}</h1>
            <div className="mx-auto max-w-4xl px-4 pt-8">
              <SearchBar initial={{ q, category, location }} />
            </div>
            <div className="mx-auto max-w-6xl px-4 py-8">
              {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <CardSkeleton key={i} />
                  ))}
                </div>
              ) : failed ? (
                <div className="card p-10 text-center">
                  <p className="text-sm text-slate-500">
                    {t('We could not load these results. Check your connection and try again.')}
                  </p>
                  <button type="button" onClick={() => setReload((n) => n + 1)} className="btn-primary mt-5">
                    {t('Try again')}
                  </button>
                </div>
              ) : results.length ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {results.map((p) => (
                    <ProfileCard key={p._id} profile={p} />
                  ))}
                </div>
              ) : (
                <p className="card p-10 text-center text-sm text-slate-400">
                  {suggested
                    ? t('No suggested profiles right now.')
                    : t('No businesses match your search. Try different keywords or category.')}
                </p>
              )}
            </div>
          </main>
        </div>
        <SideAdRail side="right" />
      </div>
      <Footer />
      {loading && <LoadingOverlay />}
    </div>
  );
}
