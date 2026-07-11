## Annotation page range imports

When running an import format, select the Zotero item or items as usual. Then choose a page-numbering mode and enter an optional start page, end page, or both in the page-range dialog before importing. Leave both fields blank to import all annotations.

The range is inclusive. For example, enter start page `158` and end page `262` to import annotations from pages 158 through 262, which is useful for importing a single textbook chapter.

**Printed book pages** match page numbers shown inside the book and use Zotero's visible page label only. **PDF document pages** count every page in the PDF, including covers and front matter, and use the physical PDF page only. **Auto** prefers a numeric printed page and falls back to the physical PDF page when the label is missing or nonnumeric. For example, printed page 1 may be PDF page 25 because covers and front matter are counted.

The selected page-numbering mode is remembered for the next import, but page bounds are not. The range limits annotations only. Item metadata, notes, paths, links, and other import data are unchanged. Templates can read the selected values through `importStartPage`, `importEndPage`, and `importPageMode`; an omitted bound is undefined.
