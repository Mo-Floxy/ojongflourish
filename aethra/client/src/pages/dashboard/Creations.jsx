import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FolderHeart, Heart, Search, Trash2, X } from 'lucide-react';
import AuthenticatedImage from '../../components/common/AuthenticatedImage';
import { EmptyState, ErrorState, LoadingState, PageHeader } from '../../components/common/States';
import { api, downloadBlob } from '../../lib/api';

export default function Creations() {
  const [creations, setCreations] = useState([]);
  const [search, setSearch] = useState('');
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const closeRef = useRef(null);

  const load = useCallback(async (nextPage = 1, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(nextPage), limit: '30' });
      if (search.trim()) params.set('search', search.trim());
      if (favouritesOnly) params.set('favourite', 'true');
      const data = await api(`/creations?${params}`);
      setCreations((current) => (append ? [...current, ...data.creations] : data.creations));
      setTotal(data.total);
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [search, favouritesOnly]);

  useEffect(() => {
    const timer = setTimeout(() => load(1), 250);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (!selected) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus?.();
    };
  }, [selected]);

  const download = async (creation) => {
    try {
      const blob = await api(`/images/${creation.imageId}/file`, { responseType: 'blob' });
      downloadBlob(blob, `${creation.title.slice(0, 40).replace(/[^\w-]+/g, '-') || 'aethra'}.png`);
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (creation) => {
    try {
      await api(`/creations/${creation.id}`, { method: 'DELETE' });
      setCreations((current) => current.filter((item) => item.id !== creation.id));
      setTotal((current) => Math.max(0, current - 1));
      setSelected(null);
      setNotice('Creation removed from your library.');
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleFavourite = async (creation) => {
    try {
      const data = await api(`/creations/${creation.id}`, { method: 'PATCH', body: { isFavourite: !creation.isFavourite } });
      const removed = favouritesOnly && !data.creation.isFavourite;
      setCreations((current) => {
        const next = current.map((item) => item.id === creation.id ? data.creation : item);
        return removed ? next.filter((item) => item.id !== creation.id) : next;
      });
      if (removed) setTotal((current) => Math.max(0, current - 1));
      setSelected((current) => {
        if (current?.id !== creation.id) return current;
        return removed ? null : data.creation;
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="nx-creations">
      <PageHeader
        eyebrow="My Creations"
        title="Your visual library."
        description="Every image you chose to keep, searchable and ready to revisit."
        actions={
          <div className="nx-creations__toolbar">
            <label className="nx-search"><Search size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search creations…" aria-label="Search creations" />
            </label>
            <button
              className={`nx-btn nx-btn--ghost nx-btn--sm ${favouritesOnly ? 'is-active' : ''}`}
              onClick={() => setFavouritesOnly((current) => !current)}
              aria-pressed={favouritesOnly}
            >
              <Heart size={15} fill={favouritesOnly ? 'currentColor' : 'none'} /> Favourites
            </button>
          </div>
        }
      />

      {error && <div className="nx-alert">{error}</div>}
      {notice && <div className="nx-alert nx-alert--success">{notice}</div>}

      {loading ? <LoadingState label="Loading your library…" /> : error && creations.length === 0 ? <ErrorState message={error} onRetry={() => load(1)} /> : (
        creations.length === 0 ? (
          <div className="nx-glass nx-panel"><EmptyState icon={FolderHeart} title={search || favouritesOnly ? 'No matches found' : 'Your library is empty'} description={search || favouritesOnly ? 'Try another search or clear the favourites filter.' : 'Save images from Image Studio and they will live here.'} /></div>
        ) : (
          <>
            <div className="nx-creations__grid">
              {creations.map((creation, index) => (
                <motion.article className="nx-glass nx-creation" key={creation.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.4) }}>
                  <button className="nx-creation__image" onClick={() => setSelected(creation)} aria-label={`View ${creation.title}`}>
                    <AuthenticatedImage src={creation.fileUrl} alt={creation.title} loading="lazy" />
                  </button>
                  <div className="nx-creation__body">
                    <div><strong>{creation.title}</strong><small>{creation.style} · {creation.aspectRatio}</small></div>
                    <div className="nx-creation__actions">
                      <button onClick={() => toggleFavourite(creation)} title="Favourite" aria-label={creation.isFavourite ? 'Remove from favourites' : 'Add to favourites'} className={creation.isFavourite ? 'is-favourite' : ''}><Heart size={15} fill={creation.isFavourite ? 'currentColor' : 'none'} /></button>
                      <button onClick={() => download(creation)} title="Download" aria-label={`Download ${creation.title}`}><Download size={15} /></button>
                      <button onClick={() => remove(creation)} title="Remove" aria-label={`Remove ${creation.title}`}><Trash2 size={15} /></button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
            <div className="nx-creations__footer">
              <span className="nx-muted">Showing {creations.length} of {total}</span>
              {hasMore && (
                <button className="nx-btn nx-btn--ghost nx-btn--sm" onClick={() => load(page + 1, true)} disabled={loadingMore}>
                  {loadingMore ? 'Loading…' : 'Load more'}
                </button>
              )}
            </div>
          </>
        )
      )}

      <AnimatePresence>
        {selected && (
          <motion.div className="nx-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)}>
            <motion.div
              className="nx-modal__panel nx-glass"
              role="dialog"
              aria-modal="true"
              aria-labelledby="creation-dialog-title"
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button ref={closeRef} className="nx-modal__close nx-btn nx-btn--icon" onClick={() => setSelected(null)} aria-label="Close details"><X size={18} /></button>
              <AuthenticatedImage src={selected.fileUrl} alt={selected.title} />
              <div className="nx-modal__details">
                <span className="nx-eyebrow">Creation details</span>
                <h2 id="creation-dialog-title">{selected.title}</h2>
                <p className="nx-muted">{selected.prompt}</p>
                <dl>
                  <div><dt>Style</dt><dd>{selected.style}</dd></div>
                  <div><dt>Ratio</dt><dd>{selected.aspectRatio}</dd></div>
                  <div><dt>Saved</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd></div>
                  <div><dt>Status</dt><dd>{selected.status}</dd></div>
                </dl>
                {selected.notes && <p className="nx-muted">{selected.notes}</p>}
                <div className="nx-modal__actions">
                  <button className="nx-btn nx-btn--primary nx-btn--sm" onClick={() => download(selected)}><Download size={15} /> Download</button>
                  <button className="nx-btn nx-btn--ghost nx-btn--sm" onClick={() => toggleFavourite(selected)}><Heart size={15} /> {selected.isFavourite ? 'Unfavourite' : 'Favourite'}</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
