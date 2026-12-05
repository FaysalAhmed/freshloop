import styles from './ProductIllustration.module.css';

interface ProductIllustrationProps {
  artworkKey: string;
  size?: 'sm' | 'md';
}

type BgVariant = 'produce' | 'dairy' | 'bakery' | 'pantry' | 'meals' | 'snacks';

interface ArtworkVisual {
  bgVariant: BgVariant;
  accent: string;
  secondary: string;
  shape:
    | 'milk'
    | 'bread'
    | 'apple'
    | 'banana'
    | 'leaf'
    | 'avocado'
    | 'eggs'
    | 'yogurt'
    | 'croissant'
    | 'pasta'
    | 'bottle'
    | 'oats'
    | 'ramen'
    | 'bowl'
    | 'cup'
    | 'mix';
}

const ARTWORK_MAP: Record<string, ArtworkVisual> = {
  milk: { bgVariant: 'dairy', accent: '#1d4ed8', secondary: '#93c5fd', shape: 'milk' },
  eggs: { bgVariant: 'dairy', accent: '#b45309', secondary: '#fde68a', shape: 'eggs' },
  yogurt: { bgVariant: 'dairy', accent: '#0369a1', secondary: '#bae6fd', shape: 'yogurt' },
  bread: { bgVariant: 'bakery', accent: '#92400e', secondary: '#fcd34d', shape: 'bread' },
  croissant: { bgVariant: 'bakery', accent: '#b45309', secondary: '#fed7aa', shape: 'croissant' },
  apple: { bgVariant: 'produce', accent: '#b91c1c', secondary: '#15803d', shape: 'apple' },
  banana: { bgVariant: 'produce', accent: '#ca8a04', secondary: '#fef08a', shape: 'banana' },
  spinach: { bgVariant: 'produce', accent: '#15803d', secondary: '#86efac', shape: 'leaf' },
  avocado: { bgVariant: 'produce', accent: '#166534', secondary: '#bef264', shape: 'avocado' },
  pasta: { bgVariant: 'pantry', accent: '#c2410c', secondary: '#fdba74', shape: 'pasta' },
  'olive-oil': { bgVariant: 'pantry', accent: '#4d7c0f', secondary: '#d9f99d', shape: 'bottle' },
  oats: { bgVariant: 'pantry', accent: '#a16207', secondary: '#fde68a', shape: 'oats' },
  ramen: { bgVariant: 'meals', accent: '#c2410c', secondary: '#fed7aa', shape: 'ramen' },
  'meal-bowl': { bgVariant: 'meals', accent: '#15803d', secondary: '#bbf7d0', shape: 'bowl' },
  coffee: { bgVariant: 'snacks', accent: '#78350f', secondary: '#d6d3d1', shape: 'cup' },
  'trail-mix': { bgVariant: 'snacks', accent: '#9a3412', secondary: '#fdba74', shape: 'mix' },
};

const DEFAULT_VISUAL: ArtworkVisual = {
  bgVariant: 'produce',
  accent: '#1b6b3a',
  secondary: '#bbf7d0',
  shape: 'leaf',
};

function getBgClass(variant: BgVariant): string {
  switch (variant) {
    case 'produce':
      return styles.bgProduce ?? '';
    case 'dairy':
      return styles.bgDairy ?? '';
    case 'bakery':
      return styles.bgBakery ?? '';
    case 'pantry':
      return styles.bgPantry ?? '';
    case 'meals':
      return styles.bgMeals ?? '';
    case 'snacks':
      return styles.bgSnacks ?? '';
  }
}

function renderShape(visual: ArtworkVisual) {
  switch (visual.shape) {
    case 'milk':
      return (
        <>
          <path d="M22 14h20l4 10v28a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V24l4-10Z" fill="#ffffff" stroke={visual.accent} strokeWidth="2.5" />
          <path d="M24 10h16v4H24z" fill={visual.accent} />
          <rect x="22" y="29" width="20" height="12" rx="3" fill={visual.secondary} />
        </>
      );
    case 'bread':
      return (
        <>
          <path d="M12 36c0-10 8-18 20-18s20 8 20 18v8a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4v-8Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <path d="M24 22l4 8M32 20l4 8M40 22l3 7" stroke={visual.accent} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'apple':
      return (
        <>
          <path d="M32 20c-8-2-16 4-16 14 0 10 7 18 13 18 2 0 3-1 3-1s1 1 3 1c6 0 13-8 13-18 0-10-8-16-16-14Z" fill={visual.accent} />
          <path d="M32 20c0-5 2-8 5-10" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M34 14c4-4 10-3 11 1-4 3-8 3-11-1Z" fill={visual.secondary} />
        </>
      );
    case 'banana':
      return (
        <>
          <path d="M16 42c14 4 30-6 32-24-4 10-16 16-28 14-3 0-6 6-4 10Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M46 16l3-3" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'leaf':
      return (
        <>
          <path d="M16 44c0-18 14-30 32-30 0 18-12 32-30 32l-2-2Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <path d="M16 44L40 22" stroke={visual.accent} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'avocado':
      return (
        <>
          <path d="M32 12c9 0 16 14 16 24a16 16 0 0 1-32 0c0-10 7-24 16-24Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <circle cx="32" cy="36" r="7" fill="#78350f" />
        </>
      );
    case 'eggs':
      return (
        <>
          <ellipse cx="24" cy="34" rx="9" ry="12" fill="#fffbeb" stroke={visual.accent} strokeWidth="2.5" />
          <ellipse cx="40" cy="32" rx="9" ry="12" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
        </>
      );
    case 'yogurt':
      return (
        <>
          <path d="M18 22h28l-4 28H22l-4-28Z" fill="#ffffff" stroke={visual.accent} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="15" y="16" width="34" height="6" rx="3" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.2" />
          <path d="M24 34h16" stroke={visual.accent} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'croissant':
      return (
        <>
          <path d="M12 38c6-14 34-14 40 0-8 4-32 4-40 0Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <path d="M24 27l-3 12M32 25v14M40 27l3 12" stroke={visual.accent} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'pasta':
      return (
        <>
          <rect x="16" y="16" width="32" height="34" rx="5" fill="#ffffff" stroke={visual.accent} strokeWidth="2.5" />
          <rect x="21" y="24" width="22" height="18" rx="3" fill={visual.secondary} />
          <path d="M25 33h14M25 28h10" stroke={visual.accent} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'bottle':
      return (
        <>
          <path d="M28 10h8v8l6 7v25a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4V25l6-7v-8Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <rect x="26" y="30" width="12" height="14" rx="2" fill="#ffffff" stroke={visual.accent} strokeWidth="1.8" />
        </>
      );
    case 'oats':
      return (
        <>
          <path d="M32 14v36" stroke={visual.accent} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="24" cy="24" rx="6" ry="3.5" transform="rotate(-25 24 24)" fill={visual.secondary} stroke={visual.accent} strokeWidth="2" />
          <ellipse cx="40" cy="24" rx="6" ry="3.5" transform="rotate(25 40 24)" fill={visual.secondary} stroke={visual.accent} strokeWidth="2" />
          <ellipse cx="24" cy="35" rx="6" ry="3.5" transform="rotate(-25 24 35)" fill={visual.secondary} stroke={visual.accent} strokeWidth="2" />
          <ellipse cx="40" cy="35" rx="6" ry="3.5" transform="rotate(25 40 35)" fill={visual.secondary} stroke={visual.accent} strokeWidth="2" />
        </>
      );
    case 'ramen':
      return (
        <>
          <path d="M14 30h36c0 12-8 20-18 20s-18-8-18-20Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <path d="M20 22c4-5 10-5 12 0s8 5 12 0" fill="none" stroke={visual.accent} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M22 14l26 4" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'bowl':
      return (
        <>
          <path d="M14 30h36c0 12-8 20-18 20s-18-8-18-20Z" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.5" />
          <circle cx="26" cy="26" r="5" fill={visual.accent} />
          <circle cx="38" cy="25" r="4.5" fill="#dc2626" />
        </>
      );
    case 'cup':
      return (
        <>
          <path d="M20 22h24l-3 28H23l-3-28Z" fill="#ffffff" stroke={visual.accent} strokeWidth="2.5" />
          <path d="M18 18h28" stroke={visual.accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M32 10v8" stroke={visual.accent} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="22" y="30" width="20" height="10" fill={visual.secondary} />
        </>
      );
    case 'mix':
      return (
        <>
          <circle cx="24" cy="30" r="7" fill={visual.secondary} stroke={visual.accent} strokeWidth="2.2" />
          <circle cx="39" cy="28" r="6" fill={visual.accent} />
          <circle cx="33" cy="40" r="7" fill="#fef08a" stroke={visual.accent} strokeWidth="2.2" />
        </>
      );
  }
}

export function ProductIllustration({
  artworkKey,
  size = 'md',
}: ProductIllustrationProps) {
  const visual = ARTWORK_MAP[artworkKey] ?? DEFAULT_VISUAL;
  const sizeClass = size === 'sm' ? styles.small : styles.medium;

  return (
    <div
      className={`${styles.frame} ${getBgClass(visual.bgVariant)} ${sizeClass}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        className={styles.svg}
        focusable="false"
        aria-hidden="true"
      >
        {renderShape(visual)}
      </svg>
    </div>
  );
}
