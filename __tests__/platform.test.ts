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

it('tells a closed share sheet apart from a missing one', async () => {
  const closed = Object.assign(new Error('closed'), { name: 'AbortError' });
  jest.spyOn(Share, 'share').mockRejectedValueOnce(closed).mockRejectedValueOnce(new Error('not supported'));
  await expect(shareNote('Hi')).resolves.toBe(true);
  await expect(shareNote('Hi')).resolves.toBe(false);
});
