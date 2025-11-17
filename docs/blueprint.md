# **App Name**: AmongUs IRL

## Core Features:

- Player Lobby: Create and join game lobbies with a set number of players and determine the number of imposters according to a fixed percentage of 20%.
- Word Association Task: Display a word to crewmates, prompting them to provide a related statement, creating a conversational test.
- Imposter 'Task': Instead of receiving a related word, the imposter will receive a series of buttons each containing a response they can select from. This serves to make the imposter harder to identify by fitting into the game while having limited creativity.
- Voting Round: Allow players to vote on who they suspect is the imposter after each word association round. Players are eliminated based on majority vote.
- Game Over Logic: Determine the game's end state: Crewmates win if all imposters are eliminated. Imposters win if they equal or outnumber the remaining crewmates. Implement state management in a local storage database, preserving session information between games

## Style Guidelines:

- Primary color: Dark blue (#283593) to evoke a sense of mystery and space.
- Background color: Very dark desaturated blue (#12182b).
- Accent color: Electric purple (#BE29EC) to highlight active elements and create visual interest.
- Headline font: 'Space Grotesk' sans-serif font for a computerized, scientific feel.
- Body text: 'Inter' sans-serif font.
- Use simple, geometric icons to represent the various game actions.
- Use subtle animations for player actions, voting results, and game events.