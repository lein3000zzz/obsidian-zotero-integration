import {
  filterAnnotationsByPageRange,
  getAnnotationPage,
  getNativeAnnotationPhysicalPage,
  normalizePageNumberMode,
  validatePageRange,
} from '../pageRange';

describe('validatePageRange()', () => {
  it('allows an empty range with printed mode by default', () => {
    expect(validatePageRange('', '')).toEqual({
      range: { mode: 'printed' },
    });
  });

  it('keeps the selected page-numbering mode', () => {
    expect(validatePageRange('158', '262', 'document')).toEqual({
      range: { start: 158, end: 262, mode: 'document' },
    });
  });

  it('rejects non-numeric values and inverted ranges', () => {
    expect(validatePageRange('x', '')).toEqual({
      error: 'Start page must be a positive whole number.',
    });
    expect(validatePageRange('0', '')).toEqual({
      error: 'Start page must be a positive whole number.',
    });
    expect(validatePageRange('10', '2')).toEqual({
      error: 'Start page must not be greater than end page.',
    });
  });
});

describe('normalizePageNumberMode()', () => {
  it('uses a saved mode and defaults existing users to printed mode', () => {
    expect(normalizePageNumberMode('auto')).toBe('auto');
    expect(normalizePageNumberMode('document')).toBe('document');
    expect(normalizePageNumberMode(undefined)).toBe('printed');
    expect(normalizePageNumberMode('unknown')).toBe('printed');
  });
});

describe('getAnnotationPage()', () => {
  const nativeAnnotation = {
    annotationPageLabel: '158',
    annotationPosition: { pageIndex: 181 },
    page: 1,
  };

  it('uses native annotation fields for printed, document, and auto modes', () => {
    expect(getAnnotationPage(nativeAnnotation, 'printed')).toBe(158);
    expect(getAnnotationPage(nativeAnnotation, 'document')).toBe(182);
    expect(getAnnotationPage(nativeAnnotation, 'auto')).toBe(158);
  });

  it('does not fall back to document pages in printed mode', () => {
    const frontMatter = {
      annotationPageLabel: 'xviii',
      annotationPosition: { pageIndex: 17 },
    };

    expect(getAnnotationPage(frontMatter, 'printed')).toBeNull();
    expect(getAnnotationPage(frontMatter, 'document')).toBe(18);
    expect(getAnnotationPage(frontMatter, 'auto')).toBe(18);
  });

  it('falls back to a document page in auto mode when printed page is missing', () => {
    expect(
      getAnnotationPage({ annotationPosition: { pageIndex: 24 } }, 'auto')
    ).toBe(25);
  });

  it('uses converted annotation fields', () => {
    const convertedAnnotation = { pageLabel: ' 158 ', page: 182 };

    expect(getAnnotationPage(convertedAnnotation, 'printed')).toBe(158);
    expect(getAnnotationPage(convertedAnnotation, 'document')).toBe(182);
    expect(getAnnotationPage(convertedAnnotation, 'auto')).toBe(158);
  });

  it('uses legacy annotation fields', () => {
    const legacyAnnotation = { pageLabel: 'xviii', page: 18 };

    expect(getAnnotationPage(legacyAnnotation, 'printed')).toBeNull();
    expect(getAnnotationPage(legacyAnnotation, 'document')).toBe(18);
    expect(getAnnotationPage(legacyAnnotation, 'auto')).toBe(18);
  });
});

describe('filterAnnotationsByPageRange()', () => {
  const annotations = [
    { id: 'before', pageLabel: '150', page: 174 },
    { id: 'start', pageLabel: ' 158 ', page: 182 },
    { id: 'middle', pageLabel: '200', page: 224 },
    { id: 'end', pageLabel: '262', page: 286 },
    { id: 'after', pageLabel: '263', page: 287 },
  ];

  it('does not change annotations without a range', () => {
    expect(filterAnnotationsByPageRange(annotations, { mode: 'printed' })).toBe(
      annotations
    );
  });

  it('uses inclusive boundaries and preserves ordering', () => {
    expect(
      filterAnnotationsByPageRange(annotations, {
        start: 158,
        end: 262,
        mode: 'printed',
      }).map((annotation) => annotation.id)
    ).toEqual(['start', 'middle', 'end']);
  });

  it('supports start-only and end-only ranges', () => {
    expect(
      filterAnnotationsByPageRange(annotations, {
        start: 200,
        mode: 'printed',
      }).map((annotation) => annotation.id)
    ).toEqual(['middle', 'end', 'after']);
    expect(
      filterAnnotationsByPageRange(annotations, {
        end: 158,
        mode: 'printed',
      }).map((annotation) => annotation.id)
    ).toEqual(['before', 'start']);
  });

  it('excludes annotations without usable page information only when a range is active', () => {
    const withUnknownPage = [{ id: 'unknown', pageLabel: 'xii' }];
    expect(
      filterAnnotationsByPageRange(withUnknownPage, { mode: 'printed' })
    ).toBe(withUnknownPage);
    expect(
      filterAnnotationsByPageRange(withUnknownPage, {
        start: 1,
        mode: 'printed',
      })
    ).toEqual([]);
  });
});

describe('getNativeAnnotationPhysicalPage()', () => {
  it('converts page index zero to document page one', () => {
    expect(
      getNativeAnnotationPhysicalPage({ annotationPosition: { pageIndex: 0 } })
    ).toBe(1);
  });
});
