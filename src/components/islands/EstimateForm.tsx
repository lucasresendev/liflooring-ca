import { actions } from 'astro:actions';
import { useEffect, useRef, useState } from 'preact/hooks';

const CITIES = ['West Kelowna', 'Kelowna', 'Lake Country', 'Peachland'] as const;
type CityOption = (typeof CITIES)[number];

const SERVICE_OPTIONS = [
  { id: 'vinyl-plank-flooring', label: 'Luxury Vinyl Plank (Floating SPC or Glue-Down)' },
  { id: 'hardwood-laminate-flooring', label: 'Engineered Hardwood or Laminate Flooring' },
  { id: 'carpet-tile-installation', label: 'Modular Carpet Tile Installation' },
  { id: 'baseboards-door-window-trim', label: 'Baseboards, Door, and Window Trim' },
  { id: 'interior-refresh-painting', label: 'Turnkey Interior Refresh and Painting' },
  { id: 'vinyl-decking-replacement', label: 'Waterproof Vinyl Decking Replacement' },
] as const;

const CITY_MAP: Record<string, CityOption> = {
  'west-kelowna': 'West Kelowna',
  kelowna: 'Kelowna',
  'lake-country': 'Lake Country',
  peachland: 'Peachland',
};

const STORAGE_KEY = 'liflooring_selected_samples';

interface Props {
  turnstileSiteKey?: string;
  responseSla?: string;
  sampleNameById?: Record<string, string>;
}

interface FieldErrors {
  name?: string;
  phone?: string;
  city?: string;
  email?: string;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

export default function EstimateForm({
  turnstileSiteKey = '',
  responseSla = 'We reply personally within 1 business day (often same day).',
  sampleNameById = {},
}: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState<CityOption | ''>('');
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0].label);
  const [samples, setSamples] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<{ referenceId: string; message: string } | null>(
    null,
  );
  const [hydrated, setHydrated] = useState(false);
  const turnstileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHydrated(true);
    const params = new URLSearchParams(window.location.search);

    const cityParam = params.get('city');
    if (cityParam && CITY_MAP[cityParam]) {
      setCity(CITY_MAP[cityParam]);
    }

    const serviceParam = params.get('service');
    if (serviceParam) {
      const match = SERVICE_OPTIONS.find((opt) => opt.id === serviceParam);
      if (match) setService(match.label);
    }

    const samplesParam = params.get('samples');
    if (samplesParam) {
      const parsed = samplesParam
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5);
      if (parsed.length > 0) {
        setSamples(parsed);
        return;
      }
    }

    // Fallback: recover samples persisted by SampleSelector when navigating without query string.
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const recovered = parsed
            .map((entry) => {
              if (typeof entry === 'string') {
                return sampleNameById[entry] || entry;
              }
              if (entry && typeof entry === 'object' && typeof entry.name === 'string') {
                return entry.name;
              }
              return null;
            })
            .filter((item): item is string => Boolean(item))
            .slice(0, 5);
          if (recovered.length > 0) {
            setSamples(recovered);
          }
        }
      }
    } catch {
      // Ignore storage access errors.
    }
  }, [sampleNameById]);

  useEffect(() => {
    if (!turnstileSiteKey || !hydrated || !turnstileRef.current) return;

    let widgetId: string | undefined;
    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current) return;
      widgetId = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]',
      );
      if (existingScript) {
        existingScript.addEventListener('load', renderWidget, { once: true });
      } else {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.addEventListener('load', renderWidget, { once: true });
        document.head.appendChild(script);
      }
    }

    return () => {
      if (widgetId && window.turnstile?.remove) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [turnstileSiteKey, hydrated]);

  const validateFields = (current: {
    name: string;
    phone: string;
    city: CityOption | '';
    email: string;
  }): FieldErrors => {
    const next: FieldErrors = {};
    if (current.name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    const digits = current.phone.replace(/\D/g, '');
    if (digits.length < 7) {
      next.phone = 'Please enter a valid 10-digit phone number (spaces or dashes are fine).';
    }
    if (!current.city) {
      next.city = 'Please select your city in the Central Okanagan.';
    }
    if (current.email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email.trim())) {
      next.email = 'Enter an email address in the format you@example.com, or leave it blank.';
    }
    return next;
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateFields({ name, phone, city, email }));
  };

  const handleClearSamples = () => {
    setSamples([]);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setSubmitError('');

    const allTouched = { name: true, phone: true, city: true, email: true };
    setTouched(allTouched);
    const nextErrors = validateFields({ name, phone, city, email });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = Object.keys(nextErrors)[0];
      const targetId =
        firstInvalid === 'city' ? 'estimate-city-west-kelowna' : `estimate-${firstInvalid}`;
      document.getElementById(targetId)?.focus();
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setSubmitError('Please complete the verification check above before sending.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await actions.submitEstimate({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city as CityOption,
        service,
        samples,
        notes: notes.trim(),
        companyWebsite,
        turnstileToken,
      });

      if (error || !data) {
        setSubmitError(
          error?.message ||
            'Something went wrong sending your request. Please call or text +1 236-338-3694 directly.',
        );
        return;
      }

      setConfirmation({
        referenceId: data.referenceId,
        message: data.message,
      });

      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors.
      }
    } catch {
      setSubmitError(
        'Network error while submitting. Please call or text +1 236-338-3694 directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div
        role="status"
        aria-live="polite"
        class="rounded-lg border-2 border-secondary bg-secondary-container/40 p-6 sm:p-8"
      >
        <p class="m-0 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-secondary">
          Reference: {confirmation.referenceId}
        </p>
        <h2 class="mt-2 font-display text-3xl font-bold uppercase text-primary">
          Estimate Request Received
        </h2>
        <p class="mt-3 text-base leading-relaxed text-on-surface">{confirmation.message}</p>
        <p class="mt-4 text-sm text-on-surface-variant">
          Want to share room photos or a quick walkthrough video right away? Text us anytime at{' '}
          <a
            href="sms:+12363383694"
            class="font-mono font-semibold whitespace-nowrap text-primary underline"
          >
            +1 236-338-3694
          </a>
          .
        </p>
      </div>
    );
  }

  const inputBase =
    'mt-1.5 min-h-12 w-full rounded-sm border bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface transition-colors';
  const inputState = (hasError: boolean) =>
    hasError
      ? 'border-error ring-1 ring-error bg-error-container/25'
      : 'border-outline focus:border-primary';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-hydrated={hydrated ? 'true' : 'false'}
      class="space-y-5 rounded-lg border border-outline-variant bg-surface-lowest p-5 sm:p-8"
    >
      <div>
        <h2 class="font-display text-2xl font-bold uppercase text-primary">
          Project and Contact Details
        </h2>
        <p class="mt-1 text-sm text-on-surface-variant">{responseSla}</p>
      </div>

      {samples.length > 0 && (
        <div class="rounded-sm border border-secondary/30 bg-secondary-container/40 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="m-0 text-sm font-semibold text-primary">
              Samples to bring to your home ({samples.length}):
            </p>
            <button
              type="button"
              onClick={handleClearSamples}
              class="min-h-9 cursor-pointer text-xs font-semibold text-primary underline"
            >
              Clear Samples
            </button>
          </div>
          <ul class="mt-2 flex flex-wrap gap-2">
            {samples.map((sample) => (
              <li
                key={sample}
                class="rounded-sm border border-secondary/30 bg-surface-lowest px-2.5 py-1 text-xs font-semibold text-primary"
              >
                {sample}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Honeypot anti-spam field */}
      <div class="sr-only" aria-hidden="true">
        <label htmlFor="estimate-company">Leave this blank</label>
        <input
          id="estimate-company"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onInput={(e) => setCompanyWebsite((e.target as HTMLInputElement).value)}
        />
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="estimate-name" class="block text-sm font-semibold text-primary">
            Your Name <span class="text-error">*</span>
          </label>
          <span id="estimate-name-hint" class="mt-0.5 block text-xs text-on-surface-variant">
            First and last name
          </span>
          <input
            id="estimate-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            value={name}
            onInput={(e) => {
              const val = (e.target as HTMLInputElement).value;
              setName(val);
              if (touched.name) setErrors(validateFields({ name: val, phone, city, email }));
            }}
            onBlur={() => handleBlur('name')}
            aria-invalid={Boolean(touched.name && errors.name)}
            aria-describedby={
              touched.name && errors.name
                ? 'estimate-name-hint estimate-name-error'
                : 'estimate-name-hint'
            }
            class={`${inputBase} ${inputState(Boolean(touched.name && errors.name))}`}
          />
          {touched.name && errors.name && (
            <p id="estimate-name-error" class="mt-1.5 text-sm font-medium text-error">
              Error: {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="estimate-phone" class="block text-sm font-semibold text-primary">
            Phone Number <span class="text-error">*</span>
          </label>
          <span id="estimate-phone-hint" class="mt-0.5 block text-xs text-on-surface-variant">
            Example: 250-555-0199 (call or text)
          </span>
          <input
            id="estimate-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            enterKeyHint="next"
            value={phone}
            onInput={(e) => {
              const val = (e.target as HTMLInputElement).value;
              setPhone(val);
              if (touched.phone) setErrors(validateFields({ name, phone: val, city, email }));
            }}
            onBlur={() => handleBlur('phone')}
            aria-invalid={Boolean(touched.phone && errors.phone)}
            aria-describedby={
              touched.phone && errors.phone
                ? 'estimate-phone-hint estimate-phone-error'
                : 'estimate-phone-hint'
            }
            class={`${inputBase} font-mono ${inputState(Boolean(touched.phone && errors.phone))}`}
          />
          {touched.phone && errors.phone && (
            <p id="estimate-phone-error" class="mt-1.5 text-sm font-medium text-error">
              Error: {errors.phone}
            </p>
          )}
        </div>
      </div>

      <fieldset
        aria-describedby={touched.city && errors.city ? 'estimate-city-error' : undefined}
        class="border-0 p-0"
      >
        <legend class="block text-sm font-semibold text-primary">
          Your City <span class="text-error">*</span>
        </legend>
        <div class="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CITIES.map((cityOption) => {
            const slug = cityOption.toLowerCase().replace(/\s+/g, '-');
            const isChecked = city === cityOption;
            return (
              <label
                key={cityOption}
                htmlFor={`estimate-city-${slug}`}
                class={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-center text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                  isChecked
                    ? 'border-primary bg-primary text-on-primary'
                    : touched.city && errors.city
                      ? 'border-error bg-error-container/20 text-primary hover:border-primary'
                      : 'border-outline bg-surface text-primary hover:border-primary'
                }`}
              >
                <input
                  id={`estimate-city-${slug}`}
                  type="radio"
                  name="city"
                  value={cityOption}
                  checked={isChecked}
                  onChange={() => {
                    setCity(cityOption);
                    setTouched((prev) => ({ ...prev, city: true }));
                    setErrors(validateFields({ name, phone, city: cityOption, email }));
                  }}
                  class="sr-only"
                />
                <span>{cityOption}</span>
              </label>
            );
          })}
        </div>
        {touched.city && errors.city && (
          <p id="estimate-city-error" class="mt-1.5 text-sm font-medium text-error">
            Error: {errors.city}
          </p>
        )}
      </fieldset>

      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="estimate-service" class="block text-sm font-semibold text-primary">
            Primary Service Needed
          </label>
          <select
            id="estimate-service"
            name="service"
            value={service}
            onChange={(e) => setService((e.target as HTMLSelectElement).value)}
            class={`${inputBase} border-outline focus:border-primary`}
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.label}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="estimate-email" class="block text-sm font-semibold text-primary">
            Email Address (Optional)
          </label>
          <span id="estimate-email-hint" class="mt-0.5 block text-xs text-on-surface-variant">
            Format: you@example.com
          </span>
          <input
            id="estimate-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellcheck={false}
            enterKeyHint="next"
            value={email}
            onInput={(e) => {
              const val = (e.target as HTMLInputElement).value;
              setEmail(val);
              if (touched.email) setErrors(validateFields({ name, phone, city, email: val }));
            }}
            onBlur={() => handleBlur('email')}
            aria-invalid={Boolean(touched.email && errors.email)}
            aria-describedby={
              touched.email && errors.email
                ? 'estimate-email-hint estimate-email-error'
                : 'estimate-email-hint'
            }
            class={`${inputBase} ${inputState(Boolean(touched.email && errors.email))}`}
          />
          {touched.email && errors.email && (
            <p id="estimate-email-error" class="mt-1.5 text-sm font-medium text-error">
              Error: {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="estimate-notes" class="block text-sm font-semibold text-primary">
          Project Details (Optional)
        </label>
        <span id="estimate-notes-hint" class="mt-0.5 block text-xs text-on-surface-variant">
          Rooms, approximate square footage, neighbourhood, or preferred visit days
        </span>
        <textarea
          id="estimate-notes"
          name="notes"
          rows={4}
          value={notes}
          onInput={(e) => setNotes((e.target as HTMLTextAreaElement).value)}
          aria-describedby="estimate-notes-hint"
          class="mt-1.5 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface focus:border-primary"
        />
      </div>

      {turnstileSiteKey && <div ref={turnstileRef} class="min-h-16" />}

      {submitError && (
        <div
          role="alert"
          class="rounded-sm border border-error bg-error-container p-4 text-sm font-medium text-error"
        >
          {submitError}
        </div>
      )}

      <div class="pt-1">
        <button
          type="submit"
          disabled={submitting}
          class="min-h-12 w-full cursor-pointer rounded-sm border border-secondary bg-secondary px-5 py-3 font-display text-base font-semibold uppercase tracking-[0.04em] text-on-secondary transition-colors hover:bg-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Sending Request...' : 'Send Free Estimate Request'}
        </button>
        <p class="mt-3 text-xs leading-relaxed text-on-surface-variant">
          {responseSla} Your details are used strictly to respond to your inquiry under our{' '}
          <a href="/privacy-policy/" class="font-semibold text-primary underline">
            BC PIPA Privacy Policy
          </a>
          .
        </p>
      </div>
    </form>
  );
}
