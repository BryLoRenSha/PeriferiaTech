import '@testing-library/jest-dom/vitest';

// jsdom does not implement the native dialog methods used by ConfirmDialog.
if (typeof HTMLDialogElement !== 'undefined') {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(value?: string) {
      this.removeAttribute('open');
      if (typeof value === 'string') this.returnValue = value;
      this.dispatchEvent(new Event('close'));
    };
  }
}
