import { actions } from 'astro:actions';
import { useEffect, useState } from 'preact/hooks';

const CITIES = ['West Kelowna', 'Kelowna', 'Lake Country', 'Peachland'] as const;

const SERVICE_OPTIONS = [
  { id: 'vinyl-plank-flooring', label: 'Luxury Vinyl Plank (Floating SPC or Glue-Down)' },
  { id: 'hardwood-laminate-flooring', label: 'Engineered Hardwood or Laminate Flooring' },
  { id: 'carpet-tile-installation', label: 'Modular Carpet Tile Installation' },
  { id: 'baseboards-door-window-trim', label: 'Baseboards, Door, and Window Trim' },
  { id: 'interior-refresh-painting', label: 'Turnkey Interior Refresh and Painting' },
  { id: 'vinyl-decking-replacement', label: 'Waterproof Vinyl Decking Replacement' },
] as const;

const CITY_MAP: Record<string, (typeof CITIES)[number]> = {
  'west-kelowna': 'West Kelowna',
  kelowna: 'Kelowna',
  'lake-country': 'Lake Country',
  peachland: 'Peachland',
};

const STORAGE_KEY = 'liflooring_selected_samples';

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
}

export default function EstimateForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState<(typeof CITIES)[number]>('West Kelowna');
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0].label);
  const [samples, setSamples] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<{ referenceId: string; message: string } | null>(
    null,
  );
  const [hydrated, setHydrated] = useState(false);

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
      if (parsed.length > 0) setSamples(parsed);
    }
  }, []);

  const validateFields = (current: { name: string; phone: string; email: string }): FieldErrors => {
    const next: FieldErrors = {};
    if (current.name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    const digits = current.phone.replace(/\D/g, '');
    if (digits.length < 7) {
      next.phone = 'Please enter a valid 10-digit phone number (spaces or dashes are fine).';
    }
    if (current.email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email.trim())) {
      next.email = 'Enter an email address in the format you@example.com, or leave it blank.';
    }
    return next;
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateFields({ name, phone, email }));
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setSubmitError('');

    const allTouched = { name: true, phone: true, email: true };
    setTouched(allTouched);
    const nextErrors = validateFields({ name, phone, email });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = Object.keys(nextErrors)[0];
      document.getElementById(`estimate-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await actions.submitEstimate({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city,
        service,
        samples,
        notes: notes.trim(),
        companyWebsite,
        turnstileToken: '',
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
          <a href="sms:+12363383694" class="font-mono font-semibold text-primary underline">
            +1 236-338-3694
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-hydrated={hydrated ? 'true' : 'false'}
      class="space-y-5 rounded-lg border border-outline-variant bg-surface-lowest p-6 sm:p-8"
    >
      <div>
        <h2 class="font-display text-2xl font-bold uppercase text-primary">
          Request Your Free In-Home Estimate
        </h2>
        <p class="mt-1 text-sm text-on-surface-variant">
          No pressure and zero obligation. We respond directly to confirm a convenient visit time.
        </p>
      </div>

      {samples.length > 0 && (
        <div class="rounded-sm border border-secondary/30 bg-secondary-container/40 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="m-0 text-sm font-semibold text-primary">
              Samples to bring to your home ({samples.length}):
            </p>
            <button
              type="button"
              onClick={() => setSamples([])}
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
            value={name}
            onInput={(e) => {
              const val = (e.target as HTMLInputElement).value;
              setName(val);
              if (touched.name) setErrors(validateFields({ name: val, phone, email }));
            }}
            onBlur={() => handleBlur('name')}
            aria-invalid={Boolean(touched.name && errors.name)}
            aria-describedby={
              touched.name && errors.name
                ? 'estimate-name-hint estimate-name-error'
                : 'estimate-name-hint'
            }
            class="mt-1.5 min-h-12 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface"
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
            required
            autoComplete="tel"
            value={phone}
            onInput={(e) => {
              const val = (e.target as HTMLInputElement).value;
              setPhone(val);
              if (touched.phone) setErrors(validateFields({ name, phone: val, email }));
            }}
            onBlur={() => handleBlur('phone')}
            aria-invalid={Boolean(touched.phone && errors.phone)}
            aria-describedby={
              touched.phone && errors.phone
                ? 'estimate-phone-hint estimate-phone-error'
                : 'estimate-phone-hint'
            }
            class="mt-1.5 min-h-12 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 font-mono text-base text-on-surface"
          />
          {touched.phone && errors.phone && (
            <p id="estimate-phone-error" class="mt-1.5 text-sm font-medium text-error">
              Error: {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="estimate-city" class="block text-sm font-semibold text-primary">
            City <span class="text-error">*</span>
          </label>
          <select
            id="estimate-city"
            name="city"
            value={city}
            onChange={(e) => setCity((e.target as HTMLSelectElement).value as (typeof CITIES)[number])}
            class="mt-1.5 min-h-12 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}, BC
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
            value={email}
            onInput={(e) => {
              const val = (e.target as HTMLInputElement).value;
              setEmail(val);
              if (touched.email) setErrors(validateFields({ name, phone, email: val }));
            }}
            onBlur={() => handleBlur('email')}
            aria-invalid={Boolean(touched.email && errors.email)}
            aria-describedby={
              touched.email && errors.email
                ? 'estimate-email-hint estimate-email-error'
                : 'estimate-email-hint'
            }
            class="mt-1.5 min-h-12 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface"
          />
          {touched.email && errors.email && (
            <p id="estimate-email-error" class="mt-1.5 text-sm font-medium text-error">
              Error: {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="estimate-service" class="block text-sm font-semibold text-primary">
          Primary Service Needed
        </label>
        <select
          id="estimate-service"
          name="service"
          value={service}
          onChange={(e) => setService((e.target as HTMLSelectElement).value)}
          class="mt-1.5 min-h-12 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface"
        >
          {SERVICE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.label}>
              {opt.label}
            </option>
          ))}
        </select>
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
          class="mt-1.5 w-full rounded-sm border border-outline bg-surface-lowest px-3.5 py-2.5 text-base text-on-surface"
        />
      </div>

      {submitError && (
        <div role="alert" class="rounded-sm border border-error bg-error-container p-4 text-sm font-medium text-error">
          {submitError}
        </div>
      )}

      <div class="pt-1">
        <button
          type="submit"
          disabled={submitting}
          class="min-h-13 w-full cursor-pointer rounded-sm border border-secondary bg-secondary px-6 py-3.5 font-display text-base font-semibold uppercase tracking-[0.04em] text-on-secondary transition-colors hover:bg-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Sending Request...' : 'Request Free In-Home Estimate'}
        </button>
        <p class="mt-3 text-xs leading-relaxed text-on-surface-variant">
          Your contact details are used strictly to respond to your inquiry in accordance with our{' '}
          <a href="/privacy-policy/" class="font-semibold text-primary underline">
            BC PIPA Privacy Policy
          </a>
          . No marketing spam.
        </p>
      </div>
    </form>
  );
}
