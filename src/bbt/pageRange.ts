export type PageNumberMode = 'printed' | 'document' | 'auto';

export const DEFAULT_PAGE_NUMBER_MODE: PageNumberMode = 'printed';

export interface PageRange {
  start?: number;
  end?: number;
  mode: PageNumberMode;
}

export interface PageAwareAnnotation {
  pageLabel?: unknown;
  page?: unknown;
  annotationPageLabel?: string;
  annotationPosition?: {
    pageIndex?: unknown;
  } | null;
}

export interface PageRangeValidation {
  range?: PageRange;
  error?: string;
}

export function normalizePageNumberMode(value: unknown): PageNumberMode {
  return value === 'document' || value === 'auto' || value === 'printed'
    ? value
    : DEFAULT_PAGE_NUMBER_MODE;
}

function parsePositiveInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : undefined;
  }

  if (typeof value !== 'string') return undefined;

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;

  const page = Number(trimmed);
  return Number.isSafeInteger(page) && page > 0 ? page : undefined;
}

function parseRangeInput(value: string, fieldName: string) {
  if (!value.trim()) return { value: undefined };

  const page = parsePositiveInteger(value);
  if (page === undefined) {
    return { error: `${fieldName} page must be a positive whole number.` };
  }

  return { value: page };
}

export function validatePageRange(
  startValue: string,
  endValue: string,
  mode: PageNumberMode = DEFAULT_PAGE_NUMBER_MODE
): PageRangeValidation {
  const start = parseRangeInput(startValue, 'Start');
  if (start.error) return { error: start.error };

  const end = parseRangeInput(endValue, 'End');
  if (end.error) return { error: end.error };

  if (
    start.value !== undefined &&
    end.value !== undefined &&
    start.value > end.value
  ) {
    return { error: 'Start page must not be greater than end page.' };
  }

  return {
    range: {
      start: start.value,
      end: end.value,
      mode,
    },
  };
}

export function getNativeAnnotationPhysicalPage(
  annotation: PageAwareAnnotation
): number | undefined {
  const pageIndex = annotation.annotationPosition?.pageIndex;
  return typeof pageIndex === 'number' &&
    Number.isSafeInteger(pageIndex) &&
    pageIndex >= 0
    ? pageIndex + 1
    : undefined;
}

export function getAnnotationPage(
  annotation: PageAwareAnnotation,
  mode: PageNumberMode
): number | null {
  const printedPage = parsePositiveInteger(
    annotation.pageLabel ?? annotation.annotationPageLabel
  );
  const documentPage =
    annotation.annotationPosition === undefined
      ? parsePositiveInteger(annotation.page)
      : getNativeAnnotationPhysicalPage(annotation);

  if (mode === 'printed') return printedPage ?? null;
  if (mode === 'document') return documentPage ?? null;

  return printedPage ?? documentPage ?? null;
}

export function filterAnnotationsByPageRange<T extends PageAwareAnnotation>(
  annotations: T[],
  range: PageRange
): T[] {
  if (range.start === undefined && range.end === undefined) {
    return annotations;
  }

  return annotations.filter((annotation) => {
    const page = getAnnotationPage(annotation, range.mode);
    if (page === null) return false;

    return (
      (range.start === undefined || page >= range.start) &&
      (range.end === undefined || page <= range.end)
    );
  });
}
