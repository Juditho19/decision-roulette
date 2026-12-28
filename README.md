# Decision Roulette

**Bored and overthinking what to do?** Set a few quick filters, deal a card, and
get one activity to go and do. You can reroll once, and then the card is final.

Built with React, TypeScript, Tailwind CSS and Vite. There is no backend and no
account.

## How it works

1. Tap **Deal me in** on the intro screen, or swipe up on a phone.
2. Set any filters you like. Tap a selected filter again to clear it.
3. Tap **Deal**. The deck shuffles and one card flips over.
4. **Accept** the card, or **Reroll** once. You can't go back to the first card.
5. Accepted cards are listed under **Recent picks**. Start a **New round**
   whenever you like.

| Filter | Options |
|---|---|
| Energy | Low, Medium, High |
| Time | Under 1h, 1–3h, Half day+ |
| Mode | Solo, Duo, Group |
| Budget | Free, Cheap, Treat |

Budget is a limit, so Cheap also includes free activities, and Treat includes
everything.

## Getting started

You need Node 20.19+ or 22.12+.

```
git clone https://github.com/Juditho19/decision-roulette
cd decision-roulette
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Type-checks the project and creates a production build |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | Type-checks without building |

## Project structure

| Path | Contents |
|---|---|
| `src/types.ts` | Shared types |
| `src/data/activities.ts` | The curated deck of 48 activities |
| `src/utils/deck.ts` | Filtering, random draw and shuffle sequence |
| `src/hooks/useRound.ts` | Round state, the reroll rule and recent picks |
| `src/hooks/useSound.ts` | Sound effects and mute |
| `src/hooks/useLocalStorage.ts` | Saving and loading |
| `src/components/` | Intro screen, filters, card deck, buttons and history |
| `src/App.tsx` | Connects the hooks to the two screens |
| `src/index.css` | Theme colors, fonts and animations |

## Good to know

- **The card is chosen before the shuffle starts.** The animation only reveals
  it, and a timer reveals it if the animation doesn't finish.
- **Refreshing doesn't give extra draws.** The round is saved in the browser,
  along with the last 20 picks and the sound setting.
- **Reduced motion is respected.** The shuffle becomes a quick fade and the
  intro cards stay still.
- **Sounds are generated in the browser,** so there are no audio files.
- **Fonts load from Google Fonts.** If they are unavailable, the app uses the
  device's own font.

## Adding activities

Add an entry to `src/data/activities.ts` with a unique `id`. The `Activity` type
in `src/types.ts` lists the fields. The intro screen shows every fourth card in
the list, so adding or moving cards can change which ones appear there.
