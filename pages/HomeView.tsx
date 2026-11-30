// src/views/HomeView.tsx
// Home screen from the Gift Finder PDF: greeting, search, AI Gift Finder
// banner, Popular Categories, and a grid of gift cards with favorites.
// The bottom tab bar belongs to the app shell (Part 2), not this view.

import React, { useMemo, useState } from 'react';
import { COLORS, FONT_FAMILY, MIN_TOUCH } from '../theme/colors';
import  GiftLogo  from '../components/GiftLogo';
import  GiftImage  from '../components/GiftImage';
import {
  GIFT_CATALOG,
  formatPrice,
  getGiftsByCategory,
  searchGifts,
  type Gift,
  type GiftCategory,
} from '../data/giftCatalog';

// ---------- Types ----------

export interface HomeViewProps {
  /** Shown in the greeting. Defaults to "Sara Ahmed" as in the PDF. */
  userName?: string;
  /** Gifts to show. Defaults to the full catalog. */
  gifts?: Gift[];
  /** Controlled favorites. If omitted, HomeView keeps its own favorites state. */
  favoriteIds?: string[];
  onToggleFavorite?: (giftId: string) => void;
  /** Opens the product details page. */
  onProductClick: (gift: Gift) => void;
  /** Opens the AI Gift Finder questionnaire. */
  onFindGift: () => void;
  /** Opens Browse Gifts with every gift. */
  onSeeAll: () => void;
  /** Optional: notified when a category card is tapped (it also filters the grid here). */
  onCategorySelect?: (category: GiftCategory | null) => void;
  onNotificationsClick?: () => void;
  hasUnreadNotifications?: boolean;
  /** Optional: shows a cart button on each card when provided. */
  onAddToCart?: (gift: Gift) => void;
}

interface CategoryCard {
  category: GiftCategory;
  emoji: string;
}

const CATEGORY_CARDS: CategoryCard[] = [
  { category: 'Best Sellers', emoji: '🔥' },
  { category: 'New Arrivals', emoji: '⭐' },
  { category: 'Under 100 SAR', emoji: '🏷️' },
];

// ---------- Icons ----------

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke={COLORS.primary} strokeWidth="2.2" />
      <path d="m16.5 16.5 4 4" stroke={COLORS.primary} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3a6 6 0 0 0-6 6v3.6L4.3 15.4A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6Z"
        fill={COLORS.primary}
      />
      <path d="M9.5 19a2.5 2.5 0 0 0 5 0" fill={COLORS.primary} />
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.8 3.9 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.7 1.2-1.6 2.7-2.7 4.7-2.7 3.4 0 5.6 3.3 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z"
        fill={filled ? COLORS.pink : 'none'}
        stroke={COLORS.pink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 4h2l2.4 11h10.2L20 8H6.3" stroke={COLORS.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="19" r="1.6" fill={COLORS.ink} />
      <circle cx="17" cy="19" r="1.6" fill={COLORS.ink} />
    </svg>
  );
}

function ArrowRightIcon({ color = COLORS.ink }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h15m0 0-5-5m5 5-5 5" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

// ---------- Gift card ----------

interface GiftCardProps {
  gift: Gift;
  isFavorite: boolean;
  onToggleFavorite: (giftId: string) => void;
  onProductClick: (gift: Gift) => void;
  onAddToCart?: (gift: Gift) => void;
}

function GiftCard({ gift, isFavorite, onToggleFavorite, onProductClick, onAddToCart }: GiftCardProps) {
  return (
    <li style={styles.card}>
      <button
        type="button"
        onClick={() => onProductClick(gift)}
        aria-label={`${gift.name}, ${formatPrice(gift.price)}, rated ${gift.rating} from ${gift.reviewsCount} reviews`}
        style={styles.cardMainButton}
      >
        <GiftImage gift={gift} height={130} borderRadius={14} />
        <span style={styles.cardName}>{gift.name}</span>
        <span style={styles.cardRating} aria-hidden="true">
          <span style={{ color: '#F5B700' }}>★</span> {gift.rating.toFixed(1)}{' '}
          <span style={{ color: COLORS.mutedText }}>({gift.reviewsCount})</span>
        </span>
        <span style={styles.cardPrice} aria-hidden="true">
          {formatPrice(gift.price)}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onToggleFavorite(gift.id)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Remove ${gift.name} from favorites` : `Add ${gift.name} to favorites`}
        style={styles.heartButton}
      >
        <HeartIcon filled={isFavorite} />
      </button>

      {onAddToCart && (
        <button
          type="button"
          onClick={() => onAddToCart(gift)}
          aria-label={`Add ${gift.name} to cart`}
          style={styles.cartButton}
        >
          <CartIcon />
        </button>
      )}
    </li>
  );
}

// ---------- Main view ----------

export function HomeView({
  userName = 'Sara Ahmed',
  gifts = GIFT_CATALOG,
  favoriteIds,
  onToggleFavorite,
  onProductClick,
  onFindGift,
  onSeeAll,
  onCategorySelect,
  onNotificationsClick,
  hasUnreadNotifications = false,
  onAddToCart,
}: HomeViewProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<GiftCategory | null>(null);
  const [localFavorites, setLocalFavorites] = useState<string[]>([]);

  const favorites = favoriteIds ?? localFavorites;

  const toggleFavorite = (giftId: string) => {
    if (onToggleFavorite) {
      onToggleFavorite(giftId);
    }
    if (favoriteIds === undefined) {
      setLocalFavorites((previous) =>
        previous.includes(giftId) ? previous.filter((id) => id !== giftId) : [...previous, giftId],
      );
    }
  };

  const selectCategory = (category: GiftCategory) => {
    const next = activeCategory === category ? null : category;
    setActiveCategory(next);
    if (onCategorySelect) {
      onCategorySelect(next);
    }
  };

  const visibleGifts = useMemo(() => {
    const byCategory = activeCategory ? getGiftsByCategory(activeCategory, gifts) : gifts;
    return searchGifts(query, byCategory);
  }, [gifts, activeCategory, query]);

  const sectionTitle = query.trim()
    ? `Results for “${query.trim()}”`
    : activeCategory ?? 'Popular Gifts';

  return (
    <main style={styles.page}>
      <div style={styles.column}>
        {/* ----- Header ----- */}
        <header style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div style={styles.avatar} aria-hidden="true">
              {getInitials(userName)}
            </div>
            <h1 style={styles.greeting}>
              Hi, {userName} <span aria-hidden="true">👋🏼</span>
            </h1>
          </div>
          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label={hasUnreadNotifications ? 'Notifications, you have unread notifications' : 'Notifications'}
            style={styles.iconButton}
          >
            <BellIcon />
            {hasUnreadNotifications && <span style={styles.notificationDot} aria-hidden="true" />}
          </button>
        </header>

        {/* ----- Search ----- */}
        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          style={styles.searchWrap}
        >
          <label htmlFor="home-search" style={styles.visuallyHidden}>
            Search for gifts
          </label>
          <input
            id="home-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for gifts..."
            autoComplete="off"
            enterKeyHint="search"
            style={styles.searchInput}
          />
          <button type="submit" aria-label="Search" style={{ ...styles.iconButton, position: 'absolute', right: 4, top: 4 }}>
            <SearchIcon />
          </button>
        </form>
      </div>

      {/* ----- AI Gift Finder banner (full-width white band, as in the PDF) ----- */}
      <section aria-labelledby="ai-banner-title" style={styles.bannerBand}>
        <div style={{ ...styles.column, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={styles.bannerEyebrow}>Not sure what to gift?</p>
            <h2 id="ai-banner-title" style={styles.bannerTitle}>
              Find The Perfect Gift
            </h2>
            <p style={styles.bannerSubtitle}>Get smart gift recommendations</p>
            <button type="button" onClick={onFindGift} style={styles.findGiftButton}>
              <span>Find Gift</span>
              <span aria-hidden="true" style={{ fontSize: 20, lineHeight: 1, color: COLORS.accent }}>
                +
              </span>
            </button>
          </div>
          <GiftLogo size={104} decorative />
        </div>
      </section>

      <div style={styles.column}>
        {/* ----- Popular Categories ----- */}
        <section aria-labelledby="categories-title" style={{ marginTop: 24 }}>
          <h2 id="categories-title" style={styles.sectionTitle}>
            Popular Categories
          </h2>
          <div style={styles.categoryGrid}>
            {CATEGORY_CARDS.map(({ category, emoji }) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => selectCategory(category)}
                  aria-pressed={active}
                  style={{
                    ...styles.categoryCard,
                    outline: active ? `3px solid ${COLORS.ink}` : 'none',
                    outlineOffset: 2,
                  }}
                >
                  <span aria-hidden="true" style={{ fontSize: 30, lineHeight: 1 }}>
                    {emoji}
                  </span>
                  <span>{category}</span>
                </button>
              );
            })}
            <button type="button" onClick={onSeeAll} style={styles.seeAllCard}>
              <span style={styles.seeAllPill}>
                See all <ArrowRightIcon />
              </span>
            </button>
          </div>
        </section>

        {/* ----- Gift cards ----- */}
        <section aria-labelledby="gifts-title" style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <h2 id="gifts-title" style={{ ...styles.sectionTitle, margin: 0 }}>
              {sectionTitle}
            </h2>
            {(activeCategory || query.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(null);
                  setQuery('');
                  if (onCategorySelect) onCategorySelect(null);
                }}
                style={styles.clearButton}
              >
                Clear
              </button>
            )}
          </div>

          <p aria-live="polite" style={styles.visuallyHidden}>
            {visibleGifts.length === 1 ? '1 gift shown' : `${visibleGifts.length} gifts shown`}
          </p>

          {visibleGifts.length === 0 ? (
            <div style={styles.emptyState}>
              <span aria-hidden="true" style={{ fontSize: 36 }}>🎁</span>
              <p style={{ margin: 0, fontWeight: 600 }}>No gifts match your search.</p>
              <button type="button" onClick={onFindGift} style={styles.findGiftButton}>
                Try the AI Gift Finder
              </button>
            </div>
          ) : (
            <ul style={styles.giftGrid}>
              {visibleGifts.map((gift) => (
                <GiftCard
                  key={gift.id}
                  gift={gift}
                  isFavorite={favorites.includes(gift.id)}
                  onToggleFavorite={toggleFavorite}
                  onProductClick={onProductClick}
                  onAddToCart={onAddToCart}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

// ---------- Styles ----------

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: COLORS.pinkBg,
    fontFamily: FONT_FAMILY,
    color: COLORS.ink,
    paddingBottom: 96, // room for the app shell's bottom tab bar
    boxSizing: 'border-box',
  },
  column: {
    width: '100%',
    maxWidth: 480,
    margin: '0 auto',
    padding: '0 20px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.pink,
    color: COLORS.white,
    fontWeight: 700,
    fontSize: 16,
    border: `2px solid ${COLORS.white}`,
    boxShadow: '0 2px 6px rgba(75, 35, 101, 0.15)',
  },
  greeting: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: COLORS.ink,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  iconButton: {
    position: 'relative',
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: 12,
    padding: 0,
    cursor: 'pointer',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: '50%',
    backgroundColor: COLORS.errorBorder,
    border: `2px solid ${COLORS.pinkBg}`,
  },
  searchWrap: {
    position: 'relative',
    marginTop: 14,
    marginBottom: 18,
  },
  searchInput: {
    width: '100%',
    minHeight: 52,
    boxSizing: 'border-box',
    padding: '12px 56px 12px 16px',
    fontSize: 16,
    fontFamily: FONT_FAMILY,
    color: COLORS.ink,
    backgroundColor: COLORS.white,
    border: `1.5px solid ${COLORS.primary}`,
    borderRadius: 14,
    outline: 'none',
    boxShadow: '0 3px 8px rgba(118, 86, 165, 0.15)',
  },
  bannerBand: {
    backgroundColor: COLORS.white,
    padding: '20px 0 22px',
  },
  bannerEyebrow: {
    margin: 0,
    fontSize: 12,
    fontWeight: 600,
    color: COLORS.ink,
  },
  bannerTitle: {
    margin: '4px 0 2px',
    fontSize: 24,
    fontWeight: 800,
    color: COLORS.ink,
    lineHeight: 1.2,
  },
  bannerSubtitle: {
    margin: 0,
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.ink,
  },
  findGiftButton: {
    marginTop: 16,
    minHeight: 48,
    padding: '0 22px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    border: 'none',
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 10px rgba(118, 86, 165, 0.3)',
  },
  sectionTitle: {
    margin: '0 0 12px',
    fontSize: 18,
    fontWeight: 700,
    color: COLORS.ink,
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 12,
  },
  categoryCard: {
    minHeight: 96,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    border: `1.5px solid ${COLORS.ink}`,
    borderRadius: 12,
    backgroundColor: COLORS.pink,
    color: COLORS.ink,
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 3px 6px rgba(75, 35, 101, 0.18)',
  },
  seeAllCard: {
    minHeight: 96,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    border: `1.5px solid ${COLORS.pink}`,
    borderRadius: 12,
    backgroundColor: '#FFD6DE',
    fontFamily: FONT_FAMILY,
    cursor: 'pointer',
    boxShadow: '0 3px 6px rgba(75, 35, 101, 0.12)',
  },
  seeAllPill: {
    minHeight: 36,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '0 16px',
    borderRadius: 999,
    backgroundColor: COLORS.accent,
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: 700,
  },
  clearButton: {
    minHeight: MIN_TOUCH,
    padding: '0 12px',
    background: 'transparent',
    border: 'none',
    color: COLORS.primary,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: 700,
    textDecoration: 'underline',
    cursor: 'pointer',
  },
  giftGrid: {
    listStyle: 'none',
    margin: '8px 0 0',
    padding: 0,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: 12,
  },
  card: {
    position: 'relative',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    boxShadow: '0 3px 10px rgba(75, 35, 101, 0.1)',
    overflow: 'hidden',
  },
  cardMainButton: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    padding: 8,
    paddingBottom: 12,
    background: 'transparent',
    border: 'none',
    textAlign: 'left',
    fontFamily: FONT_FAMILY,
    color: COLORS.ink,
    cursor: 'pointer',
  },
  cardName: {
    marginTop: 6,
    padding: '0 4px',
    fontSize: 14,
    fontWeight: 700,
    lineHeight: 1.3,
  },
  cardRating: {
    padding: '0 4px',
    fontSize: 12,
    fontWeight: 600,
  },
  cardPrice: {
    padding: '0 4px',
    fontSize: 14,
    fontWeight: 700,
    color: '#C2185B', // deep pink, 4.5:1+ on white
  },
  heartButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    boxShadow: '0 2px 6px rgba(75, 35, 101, 0.15)',
    cursor: 'pointer',
    padding: 0,
  },
  cartButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    border: 'none',
    backgroundColor: COLORS.accent,
    cursor: 'pointer',
    padding: 0,
  },
  emptyState: {
    marginTop: 12,
    padding: 24,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    textAlign: 'center',
    backgroundColor: COLORS.lavenderBg,
    borderRadius: 16,
    color: COLORS.ink,
  },
  visuallyHidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
};

export default HomeView;
