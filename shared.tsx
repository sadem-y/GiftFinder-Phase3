import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import {
  PROBLEM_THRESHOLD,
  useErrorDetection,
  type Validator,
} from './hooks/useErrorDetection';

/* ------------------------------------------------------------------ */
/* Design tokens (Phase 2 Figma design system)                         */
/* ------------------------------------------------------------------ */
export const APP_NAME = 'Gift Finder';

export const C = {
  primary: '#7656A5',
  secondary: '#FFDE66',
  accent: '#FF6881',
  soft: '#F8F3FC',
  bg: '#FFF0F3',
  text: '#4B2365',
  error: '#E53950',
  errorText: '#B4233A',
  success: '#65BFA6',
  line: '#E6D9F2',
} as const;

export const F = {
  heading: "'Poppins', system-ui, sans-serif",
  body: "'Inter', system-ui, sans-serif",
} as const;

/* ------------------------------------------------------------------ */
/* Types & data                                                        */
/* ------------------------------------------------------------------ */
export type Recipient = 'Female' | 'Male' | 'Kids';
export type Occasion = 'Graduation' | 'Birthday' | 'Wedding' | 'Other';
export type AgeGroup = '18-24' | '25-39' | '40 and over';

export const RECIPIENTS: Recipient[] = ['Female', 'Male', 'Kids'];
export const OCCASIONS: Occasion[] = [
  'Graduation',
  'Birthday',
  'Wedding',
  'Other',
];
export const AGES: AgeGroup[] = ['18-24', '25-39', '40 and over'];

export interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
  rating: number;
  reviews: number;
  tags: ('best' | 'new')[];
  recipients: Recipient[];
  occasions: Occasion[];
  ages: AgeGroup[];
  reason: string;
  description: string;
}

export interface User {
  name: string;
  email: string;
}
export interface CartItem {
  id: string;
  qty: number;
}
export interface CartLine {
  product: Product;
  qty: number;
}
export interface OrderLine {
  id: string;
  name: string;
  price: number;
  qty: number;
  emoji: string;
}
export interface Order {
  id: string;
  placedAt: string;
  lines: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
  address: string;
  payment: string;
  recipient: string;
  phone: string;
}
export interface SavedAddress {
  id: string;
  label: string;
  text: string;
}
export interface CheckoutInfo {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  payment: string;
}

export const DELIVERY_FEE = 15;
export const HOME_IDS = ['p1', 'p2', 'p3', 'p4'];
export const DEFAULT_ADDRESS: SavedAddress = {
  id: 'a-home',
  label: 'Home',
  text: 'King Road, Al Rawdah District, Jeddah 23434',
};

const ALL: AgeGroup[] = ['18-24', '25-39', '40 and over'];

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Luxury Perfume',
    price: 320,
    emoji: '🧴',
    rating: 4.8,
    reviews: 256,
    tags: ['best'],
    recipients: ['Female', 'Male'],
    occasions: ['Birthday', 'Wedding', 'Other'],
    ages: ['25-39', '40 and over'],
    reason:
      'A signature scent feels personal and memorable, and the elegant bottle looks as good on a shelf as it smells.',
    description:
      'Long-lasting eau de parfum with notes of rose, amber and white musk, presented in a gift-ready bottle.',
  },
  {
    id: 'p2',
    name: 'Elegant Gift Box',
    price: 190,
    emoji: '🎁',
    rating: 4.6,
    reviews: 184,
    tags: ['new'],
    recipients: ['Female', 'Male'],
    occasions: ['Graduation', 'Birthday', 'Wedding', 'Other'],
    ages: ALL,
    reason:
      'A ready-to-give box takes the guesswork out of choosing, and there is nothing left to wrap.',
    description:
      'A curated box with a keepsake notebook, chocolates and a mini candle, tied with a satin ribbon.',
  },
  {
    id: 'p3',
    name: 'Scented Candle Set',
    price: 85,
    emoji: '🕯️',
    rating: 4.7,
    reviews: 312,
    tags: ['new'],
    recipients: ['Female', 'Male'],
    occasions: ['Birthday', 'Wedding', 'Other'],
    ages: ALL,
    reason:
      'A small, affordable treat that makes any home feel calm and welcoming.',
    description:
      'Three soy-wax candles in vanilla, sandalwood and jasmine, with about 30 hours of burn time each.',
  },
  {
    id: 'p4',
    name: 'Smart Watch',
    price: 260,
    emoji: '⌚',
    rating: 4.5,
    reviews: 198,
    tags: ['best'],
    recipients: ['Female', 'Male'],
    occasions: ['Graduation', 'Birthday'],
    ages: ['18-24', '25-39'],
    reason:
      'It is useful every day: it tracks steps and sleep, shows notifications and marks a milestone like graduation.',
    description:
      'Fitness tracking, heart-rate sensor, notifications and a 5-day battery, with interchangeable straps.',
  },
  {
    id: 'p5',
    name: 'Gold Charm Bracelet',
    price: 150,
    emoji: '✨',
    rating: 4.6,
    reviews: 121,
    tags: ['new'],
    recipients: ['Female'],
    occasions: ['Graduation', 'Birthday', 'Wedding'],
    ages: ['18-24', '25-39'],
    reason:
      'Jewelry marks the occasion and can be worn daily as a reminder of it.',
    description:
      'Gold-plated bracelet with three charms and an adjustable clasp.',
  },
  {
    id: 'p6',
    name: 'Leather Wallet',
    price: 210,
    emoji: '💼',
    rating: 4.7,
    reviews: 109,
    tags: ['best'],
    recipients: ['Male'],
    occasions: ['Graduation', 'Birthday', 'Other'],
    ages: ALL,
    reason:
      'A quality wallet is used every day, so the gift keeps being appreciated.',
    description: 'Full-grain leather bifold with card slots and a coin pocket.',
  },
  {
    id: 'p7',
    name: 'Building Blocks Set',
    price: 95,
    emoji: '🧩',
    rating: 4.7,
    reviews: 143,
    tags: ['new'],
    recipients: ['Kids'],
    occasions: ['Birthday', 'Other'],
    ages: ALL,
    reason: 'Open-ended play builds creativity and keeps kids busy for hours.',
    description:
      '120 colorful pieces with an idea booklet, suitable for ages 4 and up.',
  },
  {
    id: 'p8',
    name: 'Art Supplies Kit',
    price: 70,
    emoji: '🎨',
    rating: 4.6,
    reviews: 97,
    tags: [],
    recipients: ['Kids'],
    occasions: ['Birthday', 'Graduation', 'Other'],
    ages: ALL,
    reason:
      'It encourages self-expression and works for a first-day-of-school or end-of-year gift.',
    description:
      'Washable markers, crayons, watercolors and a sketchbook in a carry case.',
  },
  {
    id: 'p9',
    name: 'Graduation Photo Frame',
    price: 95,
    emoji: '🖼️',
    rating: 4.4,
    reviews: 76,
    tags: [],
    recipients: ['Female', 'Male'],
    occasions: ['Graduation'],
    ages: ['18-24', '25-39'],
    reason: 'It turns the big day into a keepsake they can display for years.',
    description:
      'Wooden frame with a gold-foil cap and tassel detail, fits a 20x25 cm photo.',
  },
  {
    id: 'p10',
    name: "Couple's Mug Set",
    price: 140,
    emoji: '☕',
    rating: 4.5,
    reviews: 88,
    tags: [],
    recipients: ['Female', 'Male'],
    occasions: ['Wedding'],
    ages: ALL,
    reason:
      'A shared daily ritual is a thoughtful way to start a new life together.',
    description: 'Two ceramic mugs in a keepsake box, dishwasher safe.',
  },
  {
    id: 'p11',
    name: 'Plush Toy Friends',
    price: 60,
    emoji: '🧸',
    rating: 4.8,
    reviews: 165,
    tags: ['best'],
    recipients: ['Kids'],
    occasions: ['Birthday', 'Other'],
    ages: ALL,
    reason:
      'Soft, safe and comforting, it is a gift kids tend to keep for years.',
    description: 'Set of two machine-washable plush animals, about 25 cm tall.',
  },
];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);
export const fmt = (n: number) => `${n} SAR`;
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export function calcTotals(items: { price: number; qty: number }[]) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = items.length ? DELIVERY_FEE : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

export function toOptions<T extends string>(values: readonly T[]) {
  return values.map((v) => ({ value: v, label: v }));
}

/* ------------------------------------------------------------------ */
/* localStorage helpers                                                */
/* ------------------------------------------------------------------ */
export function usePersistentState<T>(
  key: string,
  initial: T
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [key, value]);
  return [value, setValue];
}

export interface ErrorLogEntry {
  ts: string;
  form: string;
  field: string;
  message: string;
  event: 'blur' | 'submit' | 'fix-applied' | 'fix-undone';
}
export const ERROR_LOG_KEY = 'giftfinder.errorLog';

export function logErrorEvent(entry: Omit<ErrorLogEntry, 'ts'>) {
  try {
    const raw = localStorage.getItem(ERROR_LOG_KEY);
    const list: ErrorLogEntry[] = raw
      ? (JSON.parse(raw) as ErrorLogEntry[])
      : [];
    list.push({ ts: new Date().toISOString(), ...entry });
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(list.slice(-200)));
  } catch {
    /* logging must never break the UI */
  }
}

/* ------------------------------------------------------------------ */
/* Validation helpers & one-click suggestions                          */
/* ------------------------------------------------------------------ */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface Suggestion {
  message: string;
  value?: string;
  actionLabel?: string;
  appliedText?: string;
}

export function levenshtein(a: string, b: string): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(
        dp[j] + 1,
        dp[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function closest(
  word: string,
  list: string[],
  max: number
): string | null {
  let best: string | null = null;
  let bestD = max + 1;
  for (const item of list) {
    const d = levenshtein(word.toLowerCase(), item.toLowerCase());
    if (d < bestD) {
      bestD = d;
      best = item;
    }
  }
  return best;
}

const EMAIL_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'yahoo.com',
  'outlook.com',
  'icloud.com',
];

export function suggestEmail(raw: string): Suggestion | null {
  const compact = raw.replace(/\s+/g, '');
  if (!compact) return null;
  const at = compact.indexOf('@');
  let fixed: string;
  if (at === -1) {
    fixed = `${compact}@gmail.com`;
  } else {
    const local = compact.slice(0, at);
    let domain = compact
      .slice(at + 1)
      .replace(/,/g, '.')
      .toLowerCase();
    if (!domain) domain = 'gmail.com';
    else if (!domain.includes('.') && /(com|net|org)$/.test(domain)) {
      domain = domain.replace(/(com|net|org)$/, '.$1');
    }
    if (!EMAIL_DOMAINS.includes(domain)) {
      const near = closest(domain, EMAIL_DOMAINS, 2);
      if (near) domain = near;
    }
    fixed = `${local}@${domain}`;
  }
  if (fixed === raw) return null;
  return {
    message: `Did you mean ${fixed}?`,
    value: fixed,
    actionLabel: 'Apply fix',
    appliedText: `Email changed to ${fixed}.`,
  };
}

export function suggestName(raw: string): Suggestion | null {
  const cleaned = raw
    .replace(/[^\p{L}\s'.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 2 || cleaned === raw) return null;
  return {
    message: `Remove numbers and symbols: "${cleaned}"?`,
    value: cleaned,
    actionLabel: 'Apply fix',
    appliedText: `Name changed to ${cleaned}.`,
  };
}

/* ------------------------------------------------------------------ */
/* Adaptive form hook (wraps useErrorDetection)                        */
/* ------------------------------------------------------------------ */
interface AdaptiveConfig<V extends Record<string, string>> {
  form: string;
  initial: V;
  validate: Validator<V>;
  labels: Record<keyof V, string>;
  suggest?: (
    field: keyof V,
    values: V,
    problematic: boolean
  ) => Suggestion | null;
}

export function useAdaptiveForm<V extends Record<string, string>>(
  cfg: AdaptiveConfig<V>
) {
  const { form, initial, validate, labels, suggest } = cfg;
  const [values, setValues] = useState<V>(initial);
  const [lastFix, setLastFix] = useState<{
    field: keyof V;
    prev: string;
    text: string;
  } | null>(null);
  const {
    errors,
    errorCounts,
    failedSubmitAttempts,
    problematicFields,
    isProblematic,
    handleBlur,
    handleChange,
    handleSubmit,
  } = useErrorDetection<V>(validate);

  const idOf = useCallback((f: keyof V) => `${form}-${String(f)}`, [form]);
  const focusField = useCallback(
    (f: keyof V) => {
      document.getElementById(idOf(f))?.focus();
    },
    [idOf]
  );

  const setField = useCallback(
    (field: keyof V, value: string) => {
      const next = { ...values, [field]: value } as V;
      setValues(next);
      handleChange(field, next);
      setLastFix((f) => (f && f.field === field ? null : f));
    },
    [values, handleChange]
  );

  const blur = useCallback(
    (field: keyof V) => {
      const message = validate(field, values);
      if (message)
        logErrorEvent({ form, field: String(field), message, event: 'blur' });
      handleBlur(field, values);
    },
    [form, validate, values, handleBlur]
  );

  const submit = useCallback((): boolean => {
    const invalid = handleSubmit(values);
    invalid.forEach((f) => {
      const message = validate(f, values);
      if (message)
        logErrorEvent({ form, field: String(f), message, event: 'submit' });
    });
    if (invalid.length > 0) {
      setLastFix(null);
      focusField(invalid[0]);
      return false;
    }
    return true;
  }, [form, validate, values, handleSubmit, focusField]);

  const applyFix = useCallback(
    (field: keyof V) => {
      const s = suggest?.(field, values, isProblematic(field));
      if (!s || s.value === undefined) return;
      const next = { ...values, [field]: s.value } as V;
      setLastFix({
        field,
        prev: String(values[field]),
        text: s.appliedText ?? `${labels[field]} updated.`,
      });
      setValues(next);
      handleChange(field, next);
      logErrorEvent({
        form,
        field: String(field),
        message: s.message,
        event: 'fix-applied',
      });
      focusField(field);
    },
    [suggest, values, isProblematic, labels, handleChange, form, focusField]
  );

  const undo = useCallback(() => {
    if (!lastFix) return;
    const next = { ...values, [lastFix.field]: lastFix.prev } as V;
    setValues(next);
    handleChange(lastFix.field, next);
    logErrorEvent({
      form,
      field: String(lastFix.field),
      message: 'Fix undone',
      event: 'fix-undone',
    });
    focusField(lastFix.field);
    setLastFix(null);
  }, [lastFix, values, handleChange, form, focusField]);

  const fieldProps = (field: keyof V) => ({
    id: idOf(field),
    label: labels[field],
    value: String(values[field]),
    error: errors[field],
    count: errorCounts[field] ?? 0,
    problematic: isProblematic(field),
    suggestion: errors[field]
      ? suggest?.(field, values, isProblematic(field)) ?? null
      : null,
    onChange: (v: string) => setField(field, v),
    onBlur: () => blur(field),
    onApplyFix: () => applyFix(field),
  });

  return {
    values,
    fieldProps,
    submit,
    undo,
    lastFix: lastFix ? { text: lastFix.text } : null,
    banner: {
      attempts: failedSubmitAttempts,
      fields: problematicFields.map((f) => ({ id: idOf(f), label: labels[f] })),
    },
  };
}

/* ------------------------------------------------------------------ */
/* UI primitives                                                       */
/* ------------------------------------------------------------------ */
export function GlobalStyles() {
  return (
    <style>{`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box}
html,body,#root{margin:0;min-height:100%}
body{background:${C.bg};color:${C.text};font-family:${F.body};font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}
button,input,select,textarea{font-family:inherit;color:inherit}
::placeholder{color:#6B5A7B;opacity:1}
:focus-visible{outline:3px solid ${C.primary};outline-offset:2px;box-shadow:0 0 0 5px #fff}
[tabindex="-1"]:focus{outline:none;box-shadow:none}
button:active:not(:disabled){transform:scale(.98)}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.skip{position:absolute;left:-999px;top:8px;background:${C.primary};color:#fff;padding:12px 16px;border-radius:10px;z-index:100}
.skip:focus{left:8px}
.choice{position:relative;display:block}
.choice input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.choice input:focus-visible + span{outline:3px solid ${C.primary};outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`}</style>
  );
}

export function useHeadingFocus(title: string) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${title} – ${APP_NAME}`;
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [title]);
  return ref;
}

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
const VARIANTS: Record<Variant, CSSProperties> = {
  primary: { background: C.primary, color: '#fff', borderColor: C.primary },
  secondary: {
    background: C.secondary,
    color: C.text,
    borderColor: C.secondary,
  },
  outline: { background: '#fff', color: C.primary, borderColor: C.primary },
  ghost: {
    background: 'transparent',
    color: C.primary,
    borderColor: 'transparent',
    textDecoration: 'underline',
  },
  danger: { background: '#fff', color: C.errorText, borderColor: C.error },
};

export function Button({
  variant = 'primary',
  block = false,
  style,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  block?: boolean;
}) {
  const base: CSSProperties = {
    minHeight: 48,
    minWidth: 48,
    padding: '0 20px',
    borderRadius: 14,
    fontFamily: F.heading,
    fontWeight: 600,
    fontSize: 16,
    border: '2px solid transparent',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: block ? '100%' : undefined,
    cursor: rest.disabled ? 'not-allowed' : 'pointer',
    opacity: rest.disabled ? 0.55 : 1,
  };
  return (
    <button
      type="button"
      {...rest}
      style={{ ...base, ...VARIANTS[variant], ...style }}
    >
      {children}
    </button>
  );
}

export function PageHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  const ref = useHeadingFocus(title);
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
      }}
    >
      {onBack && (
        <Button
          variant="outline"
          onClick={onBack}
          aria-label="Go back"
          style={{ width: 48, padding: 0, flexShrink: 0 }}
        >
          ←
        </Button>
      )}
      <h1
        ref={ref}
        tabIndex={-1}
        style={{
          flex: 1,
          margin: 0,
          fontFamily: F.heading,
          fontSize: 22,
          fontWeight: 700,
        }}
      >
        {title}
      </h1>
      {right}
    </header>
  );
}

export const cardStyle: CSSProperties = {
  background: '#fff',
  border: `1.5px solid ${C.line}`,
  borderRadius: 18,
  padding: 16,
};

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export function ChoiceGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  columns,
  error,
}: {
  name: string;
  legend: string;
  options: ChoiceOption<T>[];
  value: T | null;
  onChange: (v: T) => void;
  columns?: number;
  error?: boolean;
}) {
  const cols = columns ?? options.length;
  return (
    <fieldset
      style={{ border: 0, margin: '0 0 20px', padding: 0, minWidth: 0 }}
    >
      <legend
        style={{
          fontFamily: F.heading,
          fontWeight: 600,
          fontSize: 16,
          padding: 0,
          marginBottom: 8,
          color: error ? C.errorText : C.text,
        }}
      >
        {legend}
        {error ? ' (required)' : ''}
      </legend>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: 10,
        }}
      >
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label key={o.value} className="choice">
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
              />
              <span
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 48,
                  padding: '8px 10px',
                  borderRadius: 12,
                  border: `2px solid ${
                    error && !checked ? C.error : C.primary
                  }`,
                  background: checked ? C.primary : '#fff',
                  color: checked ? '#fff' : C.text,
                  fontWeight: 600,
                  fontSize: 15,
                  textAlign: 'center',
                }}
              >
                <span>
                  {checked ? '✓ ' : ''}
                  {o.label}
                </span>
                {o.description && (
                  <span style={{ fontWeight: 400, fontSize: 13 }}>
                    {o.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Error-detection UI                                                  */
/* ------------------------------------------------------------------ */
export interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  count: number;
  problematic: boolean;
  suggestion?: Suggestion | null;
  onChange: (v: string) => void;
  onBlur: () => void;
  onApplyFix: () => void;
  type?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'tel' | 'numeric' | 'email';
  placeholder?: string;
  hint?: string;
  exampleOnProblem?: string;
  multiline?: boolean;
}

export function FormField(p: FormFieldProps) {
  const [reveal, setReveal] = useState(false);
  const hasError = Boolean(p.error);
  const descId = `${p.id}-desc`;
  const isPassword = p.type === 'password';

  const inputStyle: CSSProperties = {
    width: '100%',
    minHeight: 48,
    padding: isPassword ? '10px 56px 10px 14px' : '10px 14px',
    borderRadius: 12,
    fontSize: 16,
    background: p.problematic ? '#FFF5F6' : '#fff',
    color: C.text,
    border: `${p.problematic ? 3 : 2}px solid ${
      p.problematic ? C.error : C.primary
    }`,
    resize: 'vertical',
  };
  const common = {
    id: p.id,
    value: p.value,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      p.onChange(e.target.value),
    onBlur: p.onBlur,
    'aria-invalid': hasError,
    'aria-describedby': descId,
    autoComplete: p.autoComplete,
    placeholder: p.placeholder,
    inputMode: p.inputMode,
    style: inputStyle,
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          marginBottom: 6,
        }}
      >
        <label htmlFor={p.id} style={{ fontWeight: 600, fontSize: 15 }}>
          {p.label}
        </label>
        {hasError && p.count > 0 && (
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: '2px 10px',
              borderRadius: 999,
              background: p.problematic ? C.errorText : '#fff',
              color: p.problematic ? '#fff' : C.errorText,
              border: `1.5px solid ${C.errorText}`,
            }}
          >
            {p.count} {p.count === 1 ? 'error' : 'errors'}
          </span>
        )}
      </div>
      <div style={{ position: 'relative' }}>
        {p.multiline ? (
          <textarea rows={3} {...common} />
        ) : (
          <input
            type={isPassword && reveal ? 'text' : p.type ?? 'text'}
            {...common}
          />
        )}
        {isPassword && (
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={reveal}
            onClick={() => setReveal((r) => !r)}
            style={{
              position: 'absolute',
              right: 2,
              top: 2,
              width: 44,
              height: 44,
              border: 0,
              background: 'transparent',
              fontSize: 20,
              cursor: 'pointer',
            }}
          >
            {reveal ? '🙈' : '👁️'}
          </button>
        )}
      </div>
      <div id={descId} aria-live="polite">
        {hasError ? (
          <p
            style={{
              margin: '6px 0 0',
              fontSize: 14,
              color: C.errorText,
              fontWeight: 500,
            }}
          >
            <span aria-hidden="true">⚠ </span>
            {p.error}
          </p>
        ) : (
          p.hint && <p style={{ margin: '6px 0 0', fontSize: 14 }}>{p.hint}</p>
        )}
        {hasError && p.problematic && p.exampleOnProblem && (
          <p style={{ margin: '4px 0 0', fontSize: 14 }}>
            Example: {p.exampleOnProblem}
          </p>
        )}
      </div>
      {p.suggestion && (
        <div
          style={{
            marginTop: 8,
            background: C.soft,
            border: `1.5px solid ${C.primary}`,
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ flex: '1 1 180px', fontSize: 14 }}>
            <span aria-hidden="true">💡 </span>
            {p.suggestion.message}
          </span>
          {p.suggestion.value !== undefined && (
            <Button
              onClick={p.onApplyFix}
              onMouseDown={(e) => e.preventDefault()}
              style={{ minHeight: 44, fontSize: 14, padding: '0 14px' }}
            >
              {p.suggestion.actionLabel ?? 'Apply fix'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function FixNotice({
  text,
  onUndo,
}: {
  text?: string;
  onUndo: () => void;
}) {
  return (
    <div role="status">
      {text && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: C.success,
            color: C.text,
            borderRadius: 12,
            padding: '8px 8px 8px 14px',
            marginBottom: 16,
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          <span>✓ {text}</span>
          <Button
            variant="outline"
            onClick={onUndo}
            onMouseDown={(e) => e.preventDefault()}
            style={{
              minHeight: 44,
              fontSize: 14,
              padding: '0 14px',
              borderColor: C.text,
              color: C.text,
            }}
          >
            Undo
          </Button>
        </div>
      )}
    </div>
  );
}

export function AttemptBanner({
  attempts,
  fields,
}: {
  attempts: number;
  fields: { id: string; label: string }[];
}) {
  return (
    <div role="status">
      {attempts > 0 && (
        <div
          style={{
            background: '#fff',
            border: `2px solid ${C.error}`,
            borderRadius: 12,
            padding: '10px 14px',
            marginBottom: 16,
            fontSize: 14,
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, color: C.errorText }}>
            <span
              style={{
                background: C.errorText,
                color: '#fff',
                borderRadius: 999,
                padding: '2px 10px',
                marginRight: 8,
                fontSize: 12,
              }}
            >
              Attempt {attempts}
            </span>
            This didn&apos;t go through. Fix the highlighted fields and try
            again.
          </p>
          {fields.length > 0 && (
            <>
              <p style={{ margin: '8px 0 6px' }}>
                Fields with {PROBLEM_THRESHOLD}+ errors are outlined in red.
                Jump to:
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {fields.map((f) => (
                  <Button
                    key={f.id}
                    variant="outline"
                    onClick={() => document.getElementById(f.id)?.focus()}
                    style={{
                      minHeight: 44,
                      fontSize: 14,
                      padding: '0 14px',
                      borderColor: C.error,
                      color: C.errorText,
                    }}
                  >
                    {f.label}
                  </Button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
