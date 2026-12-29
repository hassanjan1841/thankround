# ThankRound

A small phone app for team leads. It shows who on the team has waited longest for a thank-you, so nobody is missed.

A personal project by Hassan Jan, built with React Native, Expo and TypeScript.

**Try it in a browser:** https://hassanjan1841.github.io/thankround/

<p>
  <img src="docs/round.png" width="30%" alt="The Round screen: three of six people are still waiting, and nobody on the evening and night shifts was thanked">
  <img src="docs/write.png" width="30%" alt="Writing a thank-you: a reason is picked and a short note is typed">
  <img src="docs/teammate.png" width="30%" alt="A teammate's screen with the notes written to them">
</p>

These pictures show the browser version at phone width, with the invented sample team.

## The problem

Thanks tend to go to the people a leader happens to see. An article on long-term care puts it in numbers: a home runs 168 hours a week, and most administrators and department heads are in the building for roughly 45 of them, mostly on weekdays. Evenings, nights and weekends are easy to miss. ([Niuz, August 27, 2026](https://niuz.com/resources/article/daily-recognition-habit-across-shifts-long-term-care/))

Big recognition platforms need a company account. ThankRound is for one person with a phone.

## What it does

- **Round:** the whole team, with the longest wait at the top, and a warning for any shift where nobody was thanked.
- **Write a thank-you:** pick what they did, name the moment, then share it through the phone's own share sheet, or note that you said it in person. A desktop browser without a share sheet copies the note instead.
- **Notes:** everything you wrote, newest first.
- **Settings:** a round can last a week, two weeks or a month.

There is no account and no server. Names and notes stay on the device. The sample team in the app is invented.

## Run it

You need Node.js 22.13 or newer and the Expo Go app on your phone.

```sh
npm install
npx expo start
```

Scan the QR code with the camera on iPhone, or from inside Expo Go on Android. The project uses Expo SDK 58. Expo Go from the app stores opens one SDK version at a time, so if it asks for a newer one, upgrade with `npx expo install expo@latest --fix`.

For the browser version, run `npm run web`.

## Check it

```sh
npm run check
```

This runs the type check, the linter and the tests. The tests open the real screens and use them like a person would, including empty forms, a restart, a full disk and damaged data.

## How it is put together

| Folder | What is in it |
| --- | --- |
| `src/app` | One file per screen (Expo Router) |
| `src/components` | Pieces the screens share |
| `src/logic` | The rules, as plain functions |
| `src/data` | Data shapes, checks, labels and storage |
| `src/state` | The store that changes the team, and the hooks that read it |
| `src/platform` | Confirmation dialogs and sharing, on phone and web |
| `src/theme` | Colours and sizes, for light and dark mode |

A few choices worth knowing:

- **Save first, then show.** The screen only changes after the phone has stored the change, so it never claims something that would be gone after a restart.
- **Saved data is checked when it is read.** If it is damaged, the app says so and lets you decide. It does not crash and does not delete anything by itself.
- **Time is passed in.** The rules never read the clock themselves, which makes "due today" easy to test.
