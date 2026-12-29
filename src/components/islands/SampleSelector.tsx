import { useEffect, useMemo, useState } from 'preact/hooks';

export interface SampleItem {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  tone: string;
  wearSpec: string;
  waterproof: boolean;
  petFriendly: boolean;
  mobilityFriendly: boolean;
  vocLabel: string;
  summary: string;
  imageUrl: string;
  alt: string;
  isRepresentativePhoto: boolean;
}

interface Props {
  samples: SampleItem[];
}

const CATEGORIES = [
  { id: 'all', label: 'All Styles' },
  { id: 'lvp-floating', label: 'Floating SPC' },
  { id: 'lvp-glue-down', label: 'Glue-Down LVP' },
  { id: 'engineered-hardwood', label: 'Hardwood' },
  { id: 'laminate', label: 'Laminate' },
  { id: 'carpet-tile', label: 'Carpet Tile' },
  { id: 'vinyl-decking', label: 'Vinyl Decking' },
] as const;

const STORAGE_KEY = 'liflooring_selected_samples';
const MAX_SAMPLES = 5;

export default function SampleSelector({ samples }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [waterproofOnly, setWaterproofOnly] = useState<boolean>(false);
  const [mobilityOnly, setMobilityOnly] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    setHydrated(true);
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    if (catParam && CATEGORIES.some((c) => c.id === catParam)) {
      setActiveCategory(catParam);
    }

    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = parsed
            .map((entry) => {
              if (typeof entry === 'string') {
                const byId = samples.find((s) => s.id === entry);
                if (byId) return byId.id;
                const byName = samples.find((s) => s.name === entry);
                return byName?.id ?? null;
              }
              if (entry && typeof entry === 'object' && typeof entry.id === 'string') {
                return samples.some((s) => s.id === entry.id) ? entry.id : null;
              }
              return null;
            })
            .filter((id): id is string => Boolean(id))
            .slice(0, MAX_SAMPLES);
          setSelectedIds(validIds);
        }
      }
    } catch {
      // Ignore storage access errors in restricted private browsing modes.
    }
  }, [samples]);

  const selectedSampleObjects = useMemo(() => {
    return samples.filter((s) => selectedIds.includes(s.id)).map((s) => ({ id: s.id, name: s.name }));
  }, [samples, selectedIds]);

  const selectedSampleNames = useMemo(
    () => selectedSampleObjects.map((s) => s.name),
    [selectedSampleObjects],
  );

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSampleObjects));
    } catch {
      // Ignore storage write errors.
    }
  }, [selectedSampleObjects, hydrated]);

  const filteredSamples = useMemo(() => {
    return samples.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (waterproofOnly && !item.waterproof) return false;
      if (mobilityOnly && !item.mobilityFriendly) return false;
      return true;
    });
  }, [samples, activeCategory, waterproofOnly, mobilityOnly]);

  const toggleSample = (sample: SampleItem) => {
    setSelectedIds((prev) => {
      if (prev.includes(sample.id)) {
        setStatusMessage(`Removed ${sample.name} from your free home visit list.`);
        return prev.filter((id) => id !== sample.id);
      }
      if (prev.length >= MAX_SAMPLES) {
        setStatusMessage(`You can select up to ${MAX_SAMPLES} samples for one in-home visit.`);
        return prev;
      }
      setStatusMessage(`Added ${sample.name} to your free home visit list.`);
      return [...prev, sample.id];
    });
  };

  const contactHref = useMemo(() => {
    if (selectedSampleNames.length === 0) return '/contact/';
    const params = new URLSearchParams();
    params.set('samples', selectedSampleNames.join('|'));
    return `/contact/?${params.toString()}`;
  }, [selectedSampleNames]);

  return (
    <div data-hydrated={hydrated ? 'true' : 'false'}>
      <div class="rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-5">
        <div class="flex flex-col gap-3.5">
          <div>
            <p class="m-0 font-display text-sm font-semibold uppercase tracking-[0.04em] text-primary">
              Category
            </p>
            <div
              class="mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
              role="group"
              aria-label="Flooring categories"
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    class={`min-h-12 shrink-0 cursor-pointer rounded-sm border px-3.5 py-2 font-display text-sm font-semibold uppercase tracking-[0.04em] whitespace-nowrap transition-colors ${
                      isActive
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline-variant bg-surface text-primary hover:border-primary'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 border-t border-outline-variant/60 pt-3">
            <span class="font-display text-sm font-semibold uppercase tracking-[0.04em] text-primary">
              Filter:
            </span>
            <button
              type="button"
              aria-pressed={waterproofOnly}
              onClick={() => setWaterproofOnly((v) => !v)}
              class={`min-h-12 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors ${
                waterproofOnly
                  ? 'border-secondary bg-secondary text-on-secondary'
                  : 'border-outline-variant bg-surface text-on-surface hover:border-secondary'
              }`}
            >
              100% Waterproof Only
            </button>
            <button
              type="button"
              aria-pressed={mobilityOnly}
              onClick={() => setMobilityOnly((v) => !v)}
              class={`min-h-12 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors ${
                mobilityOnly
                  ? 'border-secondary bg-secondary text-on-secondary'
                  : 'border-outline-variant bg-surface text-on-surface hover:border-secondary'
              }`}
            >
              Walker and Mobility Friendly
            </button>
          </div>
        </div>
      </div>

      <div aria-live="polite" class="sr-only">
        {statusMessage}
      </div>

      {filteredSamples.length === 0 ? (
        <div class="mt-8 rounded-lg border border-outline-variant bg-surface-lowest p-8 text-center">
          <p class="m-0 text-base font-semibold text-primary">
            No sample styles match all active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setWaterproofOnly(false);
              setMobilityOnly(false);
            }}
            class="mt-4 min-h-12 cursor-pointer rounded-sm border border-primary bg-primary px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.04em] text-on-primary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div class="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredSamples.map((sample) => {
            const isSelected = selectedIds.includes(sample.id);
            return (
              <article
                key={sample.id}
                id={sample.id}
                class={`flex flex-col overflow-hidden rounded-lg border bg-surface-lowest transition-colors ${
                  isSelected ? 'border-secondary ring-2 ring-secondary/30' : 'border-outline-variant'
                }`}
              >
                <img
                  src={sample.imageUrl}
                  alt={sample.alt}
                  width={640}
                  height={400}
                  loading="lazy"
                  class="aspect-[16/10] w-full object-cover"
                />
                <div class="flex flex-1 flex-col p-5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-sm border border-primary/20 bg-primary-container px-2.5 py-0.5 text-xs font-semibold uppercase text-primary">
                      {sample.categoryLabel}
                    </span>
                    {sample.waterproof && (
                      <span class="rounded-sm border border-secondary/25 bg-secondary-container px-2.5 py-0.5 text-xs font-semibold uppercase text-secondary">
                        Waterproof
                      </span>
                    )}
                  </div>

                  <h2 class="mt-3 font-display text-2xl font-semibold uppercase text-primary">
                    {sample.name}
                  </h2>
                  <p class="mt-1 font-mono text-xs font-medium text-tertiary">{sample.wearSpec}</p>
                  <p class="mt-2 flex-1 text-sm leading-relaxed text-on-surface-variant">
                    {sample.summary}
                  </p>
                  <p class="mt-3 text-xs text-on-surface-variant">
                    <strong>Tone:</strong> {sample.tone} | <strong>Air Quality:</strong> {sample.vocLabel}
                  </p>

                  <div class="mt-5 border-t border-outline-variant/60 pt-4">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={
                        isSelected
                          ? `Added (Remove) ${sample.name}`
                          : `Add to Free Home Visit: ${sample.name}`
                      }
                      onClick={() => toggleSample(sample)}
                      class={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.04em] transition-colors ${
                        isSelected
                          ? 'border-primary bg-primary text-on-primary hover:bg-primary/90'
                          : 'border-secondary bg-secondary text-on-secondary hover:bg-secondary-hover'
                      }`}
                    >
                      {isSelected && <span aria-hidden="true">✓</span>}
                      <span>{isSelected ? 'Added (Remove)' : 'Add to Free Home Visit'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedSampleNames.length > 0 && (
        <div
          data-floating-sample-bag
          role="region"
          aria-label="Floating selected samples tray"
          class="sticky bottom-3 z-30 mt-8 rounded-lg border-2 border-primary bg-surface-lowest/98 p-4 shadow-xl backdrop-blur-xs"
        >
          <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div class="min-w-0">
              <p class="m-0 font-display text-base font-bold uppercase text-primary sm:text-lg">
                {selectedSampleNames.length} of {MAX_SAMPLES} Samples Selected
              </p>
              <p class="mt-0.5 truncate text-xs text-on-surface-variant sm:text-sm">
                {selectedSampleNames.join(', ')}
              </p>
            </div>
            <a
              href={contactHref}
              class="inline-flex min-h-12 shrink-0 items-center justify-center rounded-sm border border-secondary bg-secondary px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.04em] whitespace-nowrap text-on-secondary no-underline hover:bg-secondary-hover"
            >
              Bring Samples to My Home
            </a>
          </div>
        </div>
      )}

      <div
        class="mt-8 rounded-lg border border-outline-variant bg-surface-lowest p-6"
        role="region"
        aria-label="Selected samples summary"
      >
        <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p class="m-0 font-display text-xl font-semibold uppercase text-primary">
              Your Free In-Home Sample Bag ({selectedSampleNames.length} of {MAX_SAMPLES} selected)
            </p>
            {selectedSampleNames.length > 0 ? (
              <p class="mt-1 text-sm text-on-surface-variant">
                Selected: <strong>{selectedSampleNames.join(', ')}</strong>
              </p>
            ) : (
              <p class="mt-1 text-sm text-on-surface-variant">
                Select up to {MAX_SAMPLES} styles above, or request a free visit and let us recommend matching boards on site.
              </p>
            )}
          </div>
          <a
            href={contactHref}
            class="inline-flex min-h-12 shrink-0 items-center justify-center rounded-sm border border-secondary bg-secondary px-6 py-3 font-display text-sm font-semibold uppercase tracking-[0.04em] text-on-secondary no-underline hover:bg-secondary-hover"
          >
            Bring Samples to My Home (Free)
          </a>
        </div>
      </div>
    </div>
  );
}
