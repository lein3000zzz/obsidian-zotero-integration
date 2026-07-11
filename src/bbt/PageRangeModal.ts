import { App, Modal } from 'obsidian';

import {
  normalizePageNumberMode,
  PageNumberMode,
  PageRange,
  validatePageRange,
} from './pageRange';

export class PageRangeModal extends Modal {
  private didResolve = false;
  private readonly initialMode: PageNumberMode;
  private readonly resolve: (range: PageRange | null) => void;

  constructor(
    app: App,
    initialMode: PageNumberMode,
    resolve: (range: PageRange | null) => void
  ) {
    super(app);
    this.initialMode = initialMode;
    this.resolve = resolve;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.createEl('h2', { text: 'Import annotation page range' });
    contentEl.createEl('p', {
      text: 'Both fields are optional. Leave both empty to import all annotations.',
    });

    const modeLabel = contentEl.createEl('label', {
      cls: 'zt-page-range-modal__field',
      text: 'Page numbering:',
    });
    const modeSelect = modeLabel.createEl('select');
    modeSelect.createEl('option', {
      text: 'Printed book pages',
      value: 'printed',
    });
    modeSelect.createEl('option', {
      text: 'PDF document pages',
      value: 'document',
    });
    modeSelect.createEl('option', { text: 'Auto', value: 'auto' });
    modeSelect.value = this.initialMode;

    contentEl.createEl('p', {
      cls: 'zt-page-range-modal__description',
      text: 'Printed book pages match page numbers shown inside the book. PDF document pages count every page in the PDF, including covers and front matter.',
    });
    contentEl.createEl('p', {
      cls: 'zt-page-range-modal__hint',
      text: 'Printed page 1 may be PDF page 25 because covers and front matter are counted.',
    });

    const startLabel = contentEl.createEl('label', {
      cls: 'zt-page-range-modal__field',
      text: 'Start page:',
    });
    const startInput = startLabel.createEl('input', {
      type: 'text',
      attr: {
        inputmode: 'numeric',
        placeholder: 'Optional',
      },
    });

    const endLabel = contentEl.createEl('label', {
      cls: 'zt-page-range-modal__field',
      text: 'End page:',
    });
    const endInput = endLabel.createEl('input', {
      type: 'text',
      attr: {
        inputmode: 'numeric',
        placeholder: 'Optional',
      },
    });

    const errorEl = contentEl.createDiv({
      cls: 'zt-page-range-modal__error',
    });
    const buttons = contentEl.createDiv({ cls: 'modal-button-container' });
    const cancelButton = buttons.createEl('button', { text: 'Cancel' });
    const importButton = buttons.createEl('button', {
      cls: 'mod-cta',
      text: 'Import',
    });

    const submit = () => {
      const result = validatePageRange(
        startInput.value,
        endInput.value,
        normalizePageNumberMode(modeSelect.value)
      );
      if (result.error || !result.range) {
        errorEl.setText(result.error || 'Enter a valid page range.');
        return;
      }

      this.finish(result.range);
    };

    importButton.addEventListener('click', submit);
    cancelButton.addEventListener('click', () => this.finish(null));
    startInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') submit();
    });
    endInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') submit();
    });

    startInput.focus();
  }

  onClose() {
    this.contentEl.empty();
    this.finish(null);
  }

  private finish(range: PageRange | null) {
    if (this.didResolve) return;

    this.didResolve = true;
    this.resolve(range);
    this.close();
  }
}

export function promptForPageRange(
  app: App,
  initialMode: PageNumberMode
): Promise<PageRange | null> {
  return new Promise((resolve) => {
    new PageRangeModal(app, initialMode, resolve).open();
  });
}
