import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { act, cleanup, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Alert, AppState, Share, type AlertButton, type AppStateStatus } from 'react-native';

import { DAY_MS } from '@/logic/round';

/** These tests open the real routes in src/app and use the app the way a person would. */

const KEY = 'thankround/team';
const openApp = (initialUrl = '/') => renderRouter('./src/app', { initialUrl });

const press = (name: string | RegExp, role = 'button') => fireEvent.press(screen.getByRole(role as never, { name }));
const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);

/** Answers the next confirmation dialog. */
function answerDialog(answer: 'agree' | 'cancel') {
  return jest.spyOn(Alert, 'alert').mockImplementationOnce((_title, _message, buttons?: AlertButton[]) => {
    buttons?.find((button) => (button.style === 'cancel') === (answer === 'cancel'))?.onPress?.();
  });
}

const savedTeam = async () => JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');

const openTab = (name: string) => fireEvent.press(screen.getByRole('button', { name: new RegExp(`^${name}, tab`) }));

async function openWithSample() {
  await openApp();
  await fireEvent.press(await screen.findByRole('button', { name: 'Try a sample team' }));
  await screen.findByText('Ana Sample');
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
});

afterEach(() => jest.restoreAllMocks());

it('adds a first teammate, thanks them, and still knows after a restart', async () => {
  await openApp();
  await screen.findByText('Who is on your team?');

  await press('Add a teammate');
  expect(screen).toHavePathname('/person/new');
  await type('Name', 'Maya');
  await type('Role', 'Porter');
  await press('Night', 'radio');
  await press('Add to team');

  await screen.findByText('Not thanked yet');
  expect(screen).toHavePathname('/');
  expect(screen.getByText('Nobody thanked yet on: Night')).toBeOnTheScreen();

  await press('Thank Maya');
  await press('Solved a problem', 'radio');
  await type('Your note', '  Thank you for fixing the lift alarm.  ');
  await press('Save and share');

  await screen.findByText('Round complete');
  expect(screen.getByText('Thanked today')).toBeOnTheScreen();
  expect(Share.share).toHaveBeenCalledWith({ message: 'Thank you for fixing the lift alarm.' });

  await cleanup();
  await openApp();
  expect(await screen.findByText('Thanked today')).toBeOnTheScreen();
});

it('explains every problem in the teammate form and saves nothing', async () => {
  await openApp('/person/new');
  await fireEvent.press(await screen.findByRole('button', { name: 'Add to team' }));
  expect(screen.getByText('Enter a name with at least 2 letters')).toBeOnTheScreen();
  expect(screen.getByText('Choose a shift')).toBeOnTheScreen();

  await press('Night', 'radio');
  expect(screen.getByRole('radio', { name: 'Night' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Day' })).not.toBeChecked();
  expect(screen.queryByText('Choose a shift')).not.toBeOnTheScreen();
  expect(screen.getByText('Enter a name with at least 2 letters')).toBeOnTheScreen();
  expect(await savedTeam()).toBeNull();
});

it('explains every problem in the note form and shares nothing', async () => {
  await openWithSample();
  await press('Thank Eli Sample');
  await press('Save and share');
  expect(screen.getByText('Choose what they did')).toBeOnTheScreen();
  expect(screen.getByText('Say a little more, at least 10 letters')).toBeOnTheScreen();
  expect(Share.share).not.toHaveBeenCalled();
});

it('can record thanks said in person without opening the share sheet', async () => {
  await openWithSample();
  await press('Thank Eli Sample');
  await press('Showed real care', 'radio');
  await type('Your note', 'Thank you for keeping the ward so clean.');
  await press(/said it in person/);
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(Share.share).not.toHaveBeenCalled();
  expect((await savedTeam()).thanks.at(-1).message).toBe('Thank you for keeping the ward so clean.');
});

it('keeps the note when the phone has no way to share', async () => {
  jest.mocked(Share.share).mockRejectedValue(new Error('not supported'));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation();
  await openWithSample();
  await press('Thank Eli Sample');
  await press('Stepped up', 'radio');
  await type('Your note', 'Thank you for coming in early.');
  await press('Save and share');
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect((await savedTeam()).thanks.at(-1).message).toBe('Thank you for coming in early.');
  expect(alert).toHaveBeenCalledWith(expect.stringContaining('can’t share'));
});

it('filters the round by shift', async () => {
  await openWithSample();
  await press('Night', 'radio');
  expect(screen.queryByText('Ana Sample')).not.toBeOnTheScreen();
  expect(screen.getByText('Dana Sample')).toBeOnTheScreen();
  await press('Everyone', 'radio');
  expect(screen.getByText('Ana Sample')).toBeOnTheScreen();
});

it('shows, edits and removes a teammate', async () => {
  await openWithSample();
  await press(/^Ana Sample/, 'link');
  expect(await screen.findByText('Notes to Ana Sample')).toBeOnTheScreen();
  expect(screen.getAllByRole('button', { name: 'Delete note to Ana Sample' })).toHaveLength(2);

  await press('Edit details');
  expect(screen.getByLabelText('Name').props.value).toBe('Ana Sample');
  await type('Name', 'Ana Renamed');
  await press('Save changes');
  expect(await screen.findByText('Notes to Ana Renamed')).toBeOnTheScreen();

  answerDialog('cancel');
  await press('Remove from team');
  expect((await savedTeam()).people).toHaveLength(6);

  answerDialog('agree');
  await press('Remove from team');
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(screen.queryByText('Ana Renamed')).not.toBeOnTheScreen();
  expect((await savedTeam()).people).toHaveLength(5);
});

it('lists notes newest first, shares one again and deletes one', async () => {
  await openWithSample();
  await openTab('Notes');
  const shareButtons = await screen.findAllByRole('button', { name: /^Share note to/ });
  expect(shareButtons[0]).toHaveAccessibleName('Share note to Ana Sample');

  await fireEvent.press(shareButtons[0]!);
  expect(Share.share).toHaveBeenCalledWith({ message: expect.stringContaining('new starter') });

  const dialog = answerDialog('agree');
  await fireEvent.press(screen.getAllByRole('button', { name: 'Delete note to Ana Sample' })[0]!);
  await waitFor(() => expect(screen.queryByText(/new starter/)).not.toBeOnTheScreen());
  expect(dialog).toHaveBeenCalledTimes(1);
});

it('changes the round length, removes the sample team and deletes everything', async () => {
  await openWithSample();
  await openTab('Settings');

  await press('Every month', 'radio');
  await waitFor(() => expect(screen.getByRole('radio', { name: 'Every month' })).toBeChecked());
  expect((await savedTeam()).roundDays).toBe(30);

  await press('Remove the sample team');
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Remove the sample team' })).not.toBeOnTheScreen(),
  );
  expect((await savedTeam()).people).toEqual([]);

  answerDialog('agree');
  await press('Delete everything');
  await waitFor(() => expect(screen.getByRole('radio', { name: 'Every 2 weeks' })).toBeChecked());
  expect((await savedTeam()).roundDays).toBe(14);

  await openTab('Notes');
  expect(await screen.findByText('No notes yet')).toBeOnTheScreen();
});

it('says so when a change can’t be saved, and keeps what was typed', async () => {
  await openApp('/person/new');
  await screen.findByRole('button', { name: 'Add to team' });
  await type('Name', 'Maya');
  await press('Day', 'radio');

  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
  await press('Add to team');
  expect(await screen.findByText(/Nothing was saved/)).toBeOnTheScreen();
  expect(screen.getByLabelText('Name').props.value).toBe('Maya');

  await press('Add to team');
  expect(await screen.findByText('Not thanked yet')).toBeOnTheScreen();
});

it('says so when a note can’t be saved, and never shares it', async () => {
  await openWithSample();
  await press('Thank Eli Sample');
  await press('Taught someone', 'radio');
  await type('Your note', 'Thank you for showing me the new form.');

  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
  await press('Save and share');
  expect(await screen.findByText(/Your note was not saved/)).toBeOnTheScreen();
  expect(screen.getByLabelText('Your note').props.value).toBe('Thank you for showing me the new form.');
  expect(Share.share).not.toHaveBeenCalled();
});

it('stops saying "today" when the app comes back the next day', async () => {
  let onChange: (state: AppStateStatus) => void = () => undefined;
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    onChange = listener as typeof onChange;
    return { remove: () => undefined };
  });
  await openWithSample();
  expect(screen.getByText('Thanked yesterday')).toBeOnTheScreen();

  const tomorrow = Date.now() + DAY_MS;
  jest.spyOn(Date, 'now').mockReturnValue(tomorrow);
  await act(async () => onChange('active'));
  expect(screen.queryByText('Thanked yesterday')).not.toBeOnTheScreen();
  expect(screen.getByText('Thanked 2 days ago')).toBeOnTheScreen();
});

it('offers a way out when the saved team is damaged', async () => {
  await AsyncStorage.setItem(KEY, '{"version":1,');
  await openApp();
  await screen.findByText('Your team didn’t load');
  await press('Try again');
  expect(await screen.findByText('Your team didn’t load')).toBeOnTheScreen();

  answerDialog('cancel');
  await press('Start fresh');
  expect(await AsyncStorage.getItem(KEY)).toBe('{"version":1,');

  answerDialog('agree');
  await press('Start fresh');
  expect(await screen.findByText('Who is on your team?')).toBeOnTheScreen();
});

it('has a way back from a screen that was opened directly', async () => {
  await openWithSample();
  await cleanup();
  await openApp('/person/sample-0');
  await screen.findByText('Notes to Ana Sample');
  await act(async () => router.back());
  expect(screen).toHavePathname('/');
  expect(screen.getByText('3 still waiting')).toBeOnTheScreen();
});

it.each(['/person/nobody', '/person/nobody/edit', '/thank/nobody'])('handles an old link to %s', async (url) => {
  await openApp(url);
  await fireEvent.press(await screen.findByRole('button', { name: 'Go to the round' }));
  await waitFor(() => expect(screen).toHavePathname('/'));
});

it('handles a link to a page that does not exist', async () => {
  await openApp('/nothing/here');
  await screen.findByText('This page doesn’t exist');
  await press('Go to the round');
  await waitFor(() => expect(screen).toHavePathname('/'));
});
