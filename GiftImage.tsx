// src/components/GiftImage.tsx
// Shows a gift's photo from /public/images/... and, if the file hasn't been
// uploaded yet (404 or missing), swaps to a clean illustrated fallback tile
// with an "Image coming soon" badge. No broken-image icons, no layout shift.

import React, { useEffect, useState } from 'react';
import { COLORS } from '../theme/colors';
import type { Gift } from '../data/giftCatalog';

export interface GiftImageProps {
  gift: Pick<Gift, 'name' | 'image' | 'fallbackEmoji'>;
  height?: number;
  borderRadius?: number;
  showBadge?: boolean;
}

type LoadState = 'loading' | 'loaded' | 'error';

export function GiftImage({
  gift,
  height = 130,
  borderRadius = 14,
  showBadge = true,
}: GiftImageProps) {
  const [state, setState] = useState<LoadState>(
    gift.image ? 'loading' : 'error'
  );

  // Reset when the image path changes (e.g. the card is reused for another gift).
  useEffect(() => {
    setState(gift.image ? 'loading' : 'error');
  }, [gift.image]);

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    height,
    borderRadius,
    overflow: 'hidden',
    background: `linear-gradient(135deg, ${COLORS.pinkBg} 0%, ${COLORS.lavenderBg} 100%)`,
  };

  if (state === 'error') {
    return (
      <div
        style={containerStyle}
        role="img"
        aria-label={`${gift.name} (image coming soon)`}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: Math.round(height * 0.38),
            lineHeight: 1,
          }}
        >
          {gift.fallbackEmoji}
        </div>
        {showBadge && (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 8,
              bottom: 8,
              padding: '3px 8px',
              borderRadius: 999,
              background: COLORS.white,
              color: COLORS.primary,
              fontSize: 10,
              fontWeight: 600,
              border: `1px solid ${COLORS.lavenderBg}`,
              boxShadow: '0 1px 3px rgba(75, 35, 101, 0.12)',
            }}
          >
            Image coming soon
          </span>
        )}
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <img
        src={gift.image}
        alt={gift.name}
        loading="lazy"
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          opacity: state === 'loaded' ? 1 : 0,
          transition: 'opacity 200ms ease',
        }}
      />
    </div>
  );
}

export default GiftImage;
