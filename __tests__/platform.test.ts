import { Alert, Platform, Share } from 'react-native';

import { confirm } from '@/platform/confirm';
import { shareNote } from '@/platform/share-note';

const QUESTION = { title: 'Delete?', message: 'Gone for good.', action: 'Delete' };

afterEach(() => jest.restoreAllMocks());

it('uses the browser dialog on the web, where Alert does nothing', async () => {
  jest.replaceProperty(Platform, 'OS', 'web');
  const alert = jest.spyOn(Alert, 'alert').mockImplementation();
  const browserConfirm = jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
  window.confirm = browserConfirm;

  await expect(confirm(QUESTION)).resolves.toBe(true);
  await expect(confirm(QUESTION)).resolves.toBe(false);
  expect(browserConfirm).toHaveBeenCalledWith('Delete?\n\nGone for good.');
  expect(alert).not.toHaveBeenCalled();
});

it('treats a dialog closed with the Android back button as no', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, _buttons, options) => options?.onDismiss?.());
  await expect(confirm(QUESTION)).resolves.toBe(false);
});

it('says nothing when the share sheet was closed, and explains when there is none', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation();
  const closed = Object.assign(new Error('closed'), { name: 'AbortError' });
  jest.spyOn(Share, 'share').mockRejectedValueOnce(closed).mockRejectedValueOnce(new Error('not supported'));
  await shareNote('Hi');
  expect(alert).not.toHaveBeenCalled();
  await shareNote('Hi');
  expect(alert).toHaveBeenCalledTimes(1);
});

it('copies the note in a browser without a share sheet', async () => {
  jest.replaceProperty(Platform, 'OS', 'web');
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText } }, configurable: true });
  window.alert = jest.fn();
  await shareNote('Thank you for today.');
  expect(writeText).toHaveBeenCalledWith('Thank you for today.');
  expect(window.alert).toHaveBeenCalledWith('Note copied. Paste it into a message.');
});
