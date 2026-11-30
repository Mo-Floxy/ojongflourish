import { useEffect, useState } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';
import { api, toApiPath } from '../../lib/api';

/**
 * Renders a private API image by fetching it with the user's access token.
 * Plain <img src> cannot send an Authorization header, so gallery images
 * would otherwise always receive a 401.
 */
export default function AuthenticatedImage({ src, alt = '', className = '', ...props }) {
  const [objectUrl, setObjectUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!src) return undefined;

    let active = true;
    let createdUrl = '';
    setObjectUrl('');
    setFailed(false);

    api(toApiPath(src), { responseType: 'blob' })
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [src]);

  if (failed) {
    return (
      <div className={`nx-async-image nx-async-image--failed ${className}`} role="img" aria-label={`${alt || 'Image'} unavailable`}>
        <ImageOff size={22} />
        <span>Image unavailable</span>
      </div>
    );
  }

  if (!objectUrl) {
    return (
      <div className={`nx-async-image ${className}`} role="status" aria-label="Loading image">
        <Loader2 size={22} className="nx-spin" />
      </div>
    );
  }

  return <img src={objectUrl} alt={alt} className={className} {...props} />;
}
