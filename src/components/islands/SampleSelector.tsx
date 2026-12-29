import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

export type ToneGroup = 'light' | 'natural' | 'warm' | 'dark' | 'cool-stone';
export type RoomTag =
  | 'main-floor'
  | 'kitchen-bath'
  | 'basement'
  | 'condo-strata'
  | 'home-office'
  | 'sundeck';

export interface SampleItem {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  tone: string;
  toneGroup: ToneGroup;
  swatchHex: string;
  wearSpec: string;
  finishLabel: string;
  plankFormat: string;
  waterproof: boolean;
  petFriendly: boolean;
  strataFriendly: boolean;
  mobilityFriendly: boolean;
  rooms: RoomTag[];
  vocLabel: string;
  summary: string;
  imageUrl: string;
  largeImageUrl: string;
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

const TONES: readonly { id: 'all' | ToneGroup; label: string; hex?: string }[] = [
  { id: 'all', label: 'All Tones' },
  { id: 'light', label: 'Light and Blonde', hex: '#DDD0BE' },
  { id: 'natural', label: 'Natural and Greige', hex: '#C7BCA9' },
  { id: 'warm', label: 'Warm and Honey', hex: '#BA8E5A' },
  { id: 'dark', label: 'Dark and Rich', hex: '#5A4030' },
  { id: 'cool-stone', label: 'Cool Stone and Slate', hex: '#9BA2A6' },
];

const ROOM_LABELS: Record<RoomTag, string> = {
  'main-floor': 'Main Floor',
  'kitchen-bath': 'Kitchen and Bath',
  basement: 'Walkout Basement',
  'condo-strata': 'Condo / Strata',
  'home-office': 'Home Office',
  sundeck: 'Sundeck',
};

const STORAGE_KEY = 'liflooring_selected_samples';
const MAX_SAMPLES = 5;

export default function SampleSelector({ samples }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeTone, setActiveTone] = useState<'all' | ToneGroup>('all');
  const [waterproofOnly, setWaterproofOnly] = useState<boolean>(false);
  const [petOnly, setPetOnly] = useState<boolean>(false);
  const [strataOnly, setStrataOnly] = useState<boolean>(false);
  const [mobilityOnly, setMobilityOnly] = useState<boolean>(false);
  const [lightingMode, setLightingMode] = useState<'daylight' | 'warm'>('daylight');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inspectSample, setInspectSample] = useState<SampleItem | null>(null);
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [hydrated, setHydrated] = useState<boolean>(false);

  const inspectDialogRef = useRef<HTMLDialogElement | null>(null);
  const compareDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    setHydrated(true);
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    if (catParam && CATEGORIES.some((c) => c.id === catParam)) {
      setActiveCategory(catParam);
    }

    const toneParam = params.get('tone');
    if (toneParam && TONES.some((t) => t.id === toneParam)) {
      setActiveTone(toneParam as 'all' | ToneGroup);
    }

    const filterParam = params.get('filter');
    if (filterParam === 'waterproof') setWaterproofOnly(true);
    if (filterParam === 'pet-friendly') setPetOnly(true);
    if (filterParam === 'strata') setStrataOnly(true);
    if (filterParam === 'mobility') setMobilityOnly(true);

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
      // Ignore storage errors in restricted private browsing modes.
    }
  }, [samples]);

  // Sync shareable filter state cleanly to URL without creating history noise.
  useEffect(() => {
    if (!hydrated) return;
    try {
      const url = new URL(window.location.href);
      if (activeCategory !== 'all') url.searchParams.set('category', activeCategory);
      else url.searchParams.delete('category');

      if (activeTone !== 'all') url.searchParams.set('tone', activeTone);
      else url.searchParams.delete('tone');

      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history API errors.
    }
  }, [activeCategory, activeTone, hydrated]);

  // Manage native modal dialogs cleanly.
  useEffect(() => {
    const dialog = inspectDialogRef.current;
    if (!dialog) return;
    if (inspectSample && !dialog.open) {
      dialog.showModal();
    } else if (!inspectSample && dialog.open) {
      dialog.close();
    }
  }, [inspectSample]);

  useEffect(() => {
    const dialog = compareDialogRef.current;
    if (!dialog) return;
    if (compareOpen && !dialog.open) {
      dialog.showModal();
    } else if (!compareOpen && dialog.open) {
      dialog.close();
    }
  }, [compareOpen]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: samples.length };
    for (const item of samples) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [samples]);

  const selectedSamples = useMemo(() => {
    return samples.filter((s) => selectedIds.includes(s.id));
  }, [samples, selectedIds]);

  const selectedSampleNames = useMemo(
    () => selectedSamples.map((s) => s.name),
    [selectedSamples],
  );

  useEffect(() => {
    if (!hydrated) return;
    try {
      const serialized = selectedSamples.map((s) => ({ id: s.id, name: s.name }));
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch {
      // Ignore storage write errors.
    }
  }, [selectedSamples, hydrated]);

  const filteredSamples = useMemo(() => {
    return samples.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeTone !== 'all' && item.toneGroup !== activeTone) return false;
      if (waterproofOnly && !item.waterproof) return false;
      if (petOnly && !item.petFriendly) return false;
      if (strataOnly && !item.strataFriendly) return false;
      if (mobilityOnly && !item.mobilityFriendly) return false;
      return true;
    });
  }, [samples, activeCategory, activeTone, waterproofOnly, petOnly, strataOnly, mobilityOnly]);

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeTone !== 'all' ||
    waterproofOnly ||
    petOnly ||
    strataOnly ||
    mobilityOnly;

  const resetFilters = () => {
    setActiveCategory('all');
    setActiveTone('all');
    setWaterproofOnly(false);
    setPetOnly(false);
    setStrataOnly(false);
    setMobilityOnly(false);
    setStatusMessage('All sample filters cleared.');
  };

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

  const lightingFilterStyle =
    lightingMode === 'warm'
      ? { filter: 'sepia(0.14) saturate(1.08) brightness(0.95)' }
      : undefined;

  return (
    <div data-hydrated={hydrated ? 'true' : 'false'}>
      <div class="rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-6">
        <div class="flex flex-col gap-4">
          {/* Row 1: Category tabs with live counts */}
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="m-0 font-display text-sm font-semibold uppercase tracking-[0.04em] text-primary">
                Flooring Category
              </p>
              <p class="m-0 font-mono text-xs font-medium text-on-surface-variant">
                Showing {filteredSamples.length} of {samples.length} styles
              </p>
            </div>
            <div
              class="pill-scroller mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
              role="group"
              aria-label="Flooring categories"
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                const count = categoryCounts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    class={`min-h-12 shrink-0 cursor-pointer rounded-sm border px-3.5 py-2 font-display text-sm font-semibold uppercase tracking-[0.04em] whitespace-nowrap transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
                      isActive
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline bg-surface text-primary hover:border-primary hover:bg-primary-container/50'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Colour Tone Swatch Chips */}
          <div class="border-t border-outline-variant/60 pt-3.5">
            <p class="m-0 font-display text-sm font-semibold uppercase tracking-[0.04em] text-primary">
              Colour Tone
            </p>
            <div
              class="pill-scroller mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
              role="group"
              aria-label="Colour tone filter"
            >
              {TONES.map((toneOption) => {
                const isActive = activeTone === toneOption.id;
                return (
                  <button
                    key={toneOption.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTone(toneOption.id)}
                    class={`inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
                      isActive
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline bg-surface text-on-surface hover:border-primary'
                    }`}
                  >
                    {toneOption.hex && (
                      <span
                        aria-hidden="true"
                        class="h-4 w-4 shrink-0 rounded-xs border border-black/25"
                        style={{ backgroundColor: toneOption.hex }}
                      />
                    )}
                    <span>{toneOption.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Performance Toggles + Lighting Preview Switch */}
          <div class="flex flex-col gap-3 border-t border-outline-variant/60 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Household performance filters">
              <button
                type="button"
                aria-pressed={waterproofOnly}
                onClick={() => setWaterproofOnly((v) => !v)}
                class={`min-h-12 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
                  waterproofOnly
                    ? 'border-secondary bg-secondary text-on-secondary'
                    : 'border-outline bg-surface text-on-surface hover:border-secondary'
                }`}
              >
                100% Waterproof Only
              </button>
              <button
                type="button"
                aria-pressed={petOnly}
                onClick={() => setPetOnly((v) => !v)}
                class={`min-h-12 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
                  petOnly
                    ? 'border-secondary bg-secondary text-on-secondary'
                    : 'border-outline bg-surface text-on-surface hover:border-secondary'
                }`}
              >
                Large Dogs and Heavy Wear
              </button>
              <button
                type="button"
                aria-pressed={strataOnly}
                onClick={() => setStrataOnly((v) => !v)}
                class={`min-h-12 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
                  strataOnly
                    ? 'border-secondary bg-secondary text-on-secondary'
                    : 'border-outline bg-surface text-on-surface hover:border-secondary'
                }`}
              >
                Strata / Condo Quiet
              </button>
              <button
                type="button"
                aria-pressed={mobilityOnly}
                onClick={() => setMobilityOnly((v) => !v)}
                class={`min-h-12 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
                  mobilityOnly
                    ? 'border-secondary bg-secondary text-on-secondary'
                    : 'border-outline bg-surface text-on-surface hover:border-secondary'
                }`}
              >
                Walker and Mobility Friendly
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  class="min-h-12 cursor-pointer rounded-sm border border-outline bg-surface-lowest px-3.5 py-2 text-sm font-semibold text-primary underline underline-offset-4 hover:border-primary"
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div class="flex flex-wrap items-center gap-2 border-t border-outline-variant/50 pt-3 lg:border-t-0 lg:pt-0">
              <span class="font-mono text-xs font-semibold uppercase tracking-[0.05em] text-tertiary">
                Room Light Preview:
              </span>
              <div class="inline-flex rounded-sm border border-outline bg-surface p-0.5" role="group" aria-label="Room lighting preview">
                <button
                  type="button"
                  aria-pressed={lightingMode === 'daylight'}
                  onClick={() => setLightingMode('daylight')}
                  class={`min-h-11 cursor-pointer rounded-xs px-3 text-xs font-semibold transition-colors ${
                    lightingMode === 'daylight'
                      ? 'bg-primary text-on-primary'
                      : 'text-primary hover:bg-primary-container/50'
                  }`}
                >
                  Daylight 5000K
                </button>
                <button
                  type="button"
                  aria-pressed={lightingMode === 'warm'}
                  onClick={() => setLightingMode('warm')}
                  class={`min-h-11 cursor-pointer rounded-xs px-3 text-xs font-semibold transition-colors ${
                    lightingMode === 'warm'
                      ? 'bg-tertiary text-on-tertiary'
                      : 'text-primary hover:bg-tertiary-container'
                  }`}
                >
                  Warm Evening 2700K
                </button>
              </div>
            </div>
          </div>
          {lightingMode === 'warm' && (
            <p class="m-0 text-xs text-tertiary">
              Showing approximate warm-lamp (2700K) undertone shift. Exact wood tone is always verified with physical boards in your home.
            </p>
          )}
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
            onClick={resetFilters}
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
                <div class="relative overflow-hidden bg-surface-low">
                  <img
                    src={sample.imageUrl}
                    alt={sample.alt}
                    width={640}
                    height={400}
                    loading="lazy"
                    style={lightingFilterStyle}
                    class="aspect-[16/10] w-full object-cover transition-[filter] duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setInspectSample(sample)}
                    aria-label={`Inspect grain and specs for ${sample.name}`}
                    class="absolute right-2.5 bottom-2.5 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm border border-on-primary/30 bg-primary/90 px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.04em] text-on-primary backdrop-blur-xs hover:bg-primary"
                  >
                    <span>Inspect Grain</span>
                  </button>
                </div>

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
                    {sample.strataFriendly && (
                      <span class="rounded-sm border border-outline-variant bg-surface px-2.5 py-0.5 text-xs font-semibold uppercase text-on-surface-variant">
                        Strata Ready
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
                    <strong>Format:</strong> {sample.plankFormat} | <strong>Air Quality:</strong>{' '}
                    {sample.vocLabel}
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
                      class={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.04em] transition-colors active:scale-[0.97] motion-reduce:active:scale-100 ${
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

      {selectedSamples.length > 0 ? (
        <div
          data-floating-sample-bag
          role="region"
          aria-label="Selected samples tray"
          class="sticky bottom-3 z-30 mt-8 rounded-lg border-2 border-primary bg-surface-lowest/98 p-4 shadow-xl backdrop-blur-xs"
        >
          <div class="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div class="min-w-0">
              <p class="m-0 font-display text-base font-bold uppercase text-primary sm:text-lg">
                {selectedSamples.length} of {MAX_SAMPLES} Samples Selected
              </p>
              <p class="mt-0.5 truncate text-xs text-on-surface-variant sm:text-sm">
                {selectedSampleNames.join(', ')}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
              {selectedSamples.length >= 2 && (
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  class="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-primary bg-surface px-4 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.04em] whitespace-nowrap text-primary hover:bg-primary-container"
                >
                  Compare Selected ({selectedSamples.length})
                </button>
              )}
              <a
                href={contactHref}
                class="inline-flex min-h-12 shrink-0 items-center justify-center rounded-sm border border-secondary bg-secondary px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.04em] whitespace-nowrap text-on-secondary no-underline hover:bg-secondary-hover"
              >
                Bring Samples to My Home
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div
          class="mt-8 rounded-lg border border-outline-variant bg-surface-lowest p-6"
          role="region"
          aria-label="Selected samples summary"
        >
          <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p class="m-0 font-display text-xl font-semibold uppercase text-primary">
                Your Free In-Home Sample Bag (0 of {MAX_SAMPLES} selected)
              </p>
              <p class="mt-1 text-sm text-on-surface-variant">
                Select up to {MAX_SAMPLES} styles above, or request a free visit and let Lucas recommend matching boards in person.
              </p>
            </div>
            <a
              href={contactHref}
              class="inline-flex min-h-12 shrink-0 items-center justify-center rounded-sm border border-secondary bg-secondary px-6 py-3 font-display text-sm font-semibold uppercase tracking-[0.04em] text-on-secondary no-underline hover:bg-secondary-hover"
            >
              Book Free Sample Visit
            </a>
          </div>
        </div>
      )}

      {/* Native HTML <dialog>: Inspect Grain Lightbox */}
      <dialog
        ref={inspectDialogRef}
        aria-labelledby="inspect-dialog-title"
        onClose={() => setInspectSample(null)}
        onClick={(e) => {
          if (e.target === inspectDialogRef.current) setInspectSample(null);
        }}
        class="craft-dialog m-auto w-[min(94vw,46rem)] rounded-lg border border-outline-variant bg-surface-lowest p-0 text-on-surface shadow-2xl"
      >
        {inspectSample && (
          <div class="p-5 sm:p-6">
            <div class="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <p class="m-0 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-secondary">
                  {inspectSample.categoryLabel}
                </p>
                <h2
                  id="inspect-dialog-title"
                  class="mt-1 font-display text-2xl font-bold uppercase text-primary sm:text-3xl"
                >
                  {inspectSample.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectSample(null)}
                class="inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-sm border border-outline bg-surface px-3 font-display text-sm font-semibold uppercase text-primary hover:border-primary"
              >
                Close
              </button>
            </div>

            <div class="mt-4 overflow-hidden rounded-sm border border-outline-variant">
              <img
                src={inspectSample.largeImageUrl}
                alt={inspectSample.alt}
                width={1200}
                height={750}
                style={lightingFilterStyle}
                class="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap gap-1.5">
                {inspectSample.rooms.map((room) => (
                  <span
                    key={room}
                    class="rounded-sm border border-outline-variant bg-surface px-2.5 py-1 text-xs font-semibold text-primary"
                  >
                    {ROOM_LABELS[room]}
                  </span>
                ))}
              </div>
              <div class="inline-flex rounded-sm border border-outline bg-surface p-0.5">
                <button
                  type="button"
                  aria-pressed={lightingMode === 'daylight'}
                  onClick={() => setLightingMode('daylight')}
                  class={`min-h-10 cursor-pointer rounded-xs px-3 text-xs font-semibold ${
                    lightingMode === 'daylight' ? 'bg-primary text-on-primary' : 'text-primary'
                  }`}
                >
                  5000K Daylight
                </button>
                <button
                  type="button"
                  aria-pressed={lightingMode === 'warm'}
                  onClick={() => setLightingMode('warm')}
                  class={`min-h-10 cursor-pointer rounded-xs px-3 text-xs font-semibold ${
                    lightingMode === 'warm' ? 'bg-tertiary text-on-tertiary' : 'text-primary'
                  }`}
                >
                  2700K Evening
                </button>
              </div>
            </div>

            <dl class="mt-4 grid gap-3 rounded-sm border border-outline-variant bg-surface p-4 text-sm sm:grid-cols-2">
              <div>
                <dt class="font-semibold text-primary">Tone and Finish</dt>
                <dd class="text-on-surface-variant">
                  {inspectSample.tone} ({inspectSample.finishLabel})
                </dd>
              </div>
              <div>
                <dt class="font-semibold text-primary">Dimensions and Format</dt>
                <dd class="text-on-surface-variant">{inspectSample.plankFormat}</dd>
              </div>
              <div>
                <dt class="font-semibold text-primary">Wear and Core Spec</dt>
                <dd class="font-mono text-xs text-tertiary">{inspectSample.wearSpec}</dd>
              </div>
              <div>
                <dt class="font-semibold text-primary">Air Quality Standard</dt>
                <dd class="text-on-surface-variant">{inspectSample.vocLabel}</dd>
              </div>
            </dl>

            <div class="mt-5 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => toggleSample(inspectSample)}
                class="min-h-12 cursor-pointer rounded-sm border border-secondary bg-secondary px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.04em] text-on-secondary hover:bg-secondary-hover"
              >
                {selectedIds.includes(inspectSample.id)
                  ? '✓ Added (Remove)'
                  : 'Add to Free Home Visit'}
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Native HTML <dialog>: Side-by-Side Sample Comparator */}
      <dialog
        ref={compareDialogRef}
        aria-labelledby="compare-dialog-title"
        onClose={() => setCompareOpen(false)}
        onClick={(e) => {
          if (e.target === compareDialogRef.current) setCompareOpen(false);
        }}
        class="craft-dialog m-auto w-[min(96vw,64rem)] rounded-lg border border-outline-variant bg-surface-lowest p-0 text-on-surface shadow-2xl"
      >
        {compareOpen && selectedSamples.length >= 2 && (
          <div class="p-5 sm:p-6">
            <div class="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <p class="m-0 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-secondary">
                  Side-by-Side Comparison
                </p>
                <h2
                  id="compare-dialog-title"
                  class="mt-1 font-display text-2xl font-bold uppercase text-primary sm:text-3xl"
                >
                  Compare Your {selectedSamples.length} Selected Styles
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                class="inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-sm border border-outline bg-surface px-3 font-display text-sm font-semibold uppercase text-primary hover:border-primary"
              >
                Close
              </button>
            </div>

            <div class="mt-5 overflow-x-auto">
              <table class="w-full min-w-[36rem] border-collapse text-left text-sm">
                <caption class="sr-only">Side-by-side comparison of selected flooring samples</caption>
                <thead>
                  <tr class="border-b border-outline-variant">
                    <th scope="col" class="w-36 py-3 pr-3 font-display uppercase text-primary">
                      Feature
                    </th>
                    {selectedSamples.map((item) => (
                      <th key={item.id} scope="col" class="min-w-44 px-3 py-3 align-top">
                        <img
                          src={item.imageUrl}
                          alt={item.alt}
                          width={320}
                          height={200}
                          style={lightingFilterStyle}
                          class="aspect-[16/10] w-full rounded-xs border border-outline-variant object-cover"
                        />
                        <p class="mt-2 mb-0 font-display text-base font-bold uppercase text-primary">
                          {item.name}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant">
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Category
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 text-on-surface-variant">
                        {item.categoryLabel}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Core and Wear
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 font-mono text-xs text-tertiary">
                        {item.wearSpec}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Format
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 text-on-surface-variant">
                        {item.plankFormat}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Waterproof
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 font-semibold text-primary">
                        {item.waterproof ? 'Yes (100%)' : 'Water-Resistant / Dry Areas'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Strata Quiet
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 text-on-surface-variant">
                        {item.strataFriendly ? 'Strata Ready' : 'Standard Subfloor'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Large Dogs
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 text-on-surface-variant">
                        {item.petFriendly ? 'Recommended' : 'Light / Moderate Wear'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" class="py-3 pr-3 font-semibold text-primary">
                      Mobility Aids
                    </th>
                    {selectedSamples.map((item) => (
                      <td key={item.id} class="px-3 py-3 text-on-surface-variant">
                        {item.mobilityFriendly ? 'Firm Rolling Surface' : 'Standard Floating'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-outline-variant pt-4">
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                class="min-h-12 cursor-pointer rounded-sm border border-outline bg-surface px-4 py-2.5 font-display text-sm font-semibold uppercase text-primary"
              >
                Keep Browsing
              </button>
              <a
                href={contactHref}
                class="inline-flex min-h-12 items-center justify-center rounded-sm border border-secondary bg-secondary px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.04em] text-on-secondary no-underline hover:bg-secondary-hover"
              >
                Bring These {selectedSamples.length} Samples Home
              </a>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
