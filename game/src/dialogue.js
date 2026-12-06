// Dialogue: every line the characters say, and the little queue that shows them
// one at a time in the dialogue box. Old Bram remembers what Wren has already
// done, so his lines change as the puzzle chain moves forward.

/** Push a line (or several) onto the dialogue queue and show the first. */
export function say(state, speaker, text) {
  state.dialogueQueue.push({ speaker, text });
  if (!state.dialogue) nextDialogue(state);
}

/** Advance the queue: show the next line, or clear the box when it runs out. */
export function nextDialogue(state) {
  state.dialogue = state.dialogueQueue.shift() ?? null;
}

/** Bram's greeting, which remembers where Wren is in the story. */
export function keeperGreeting(state) {
  const f = state.flags;
  if (f.lampLit) return 'You did it, Wren. Look at her burn — the whole coast can see us now.';
  if (f.lampOiled) return 'The lamp is fed. Now strike the tinderbox and give her a spark, quick!';
  if (f.hasOil) return 'Good — you found the oil. Now climb up to the lamp room and feed her before the ship loses the shore.';
  if (f.chestOpen) return 'Take the oil and the tinderbox, both. The chest holds nothing else worth the climb.';
  if (f.tookKey) return 'That key opens my sea-chest, by the window. The oil is inside — and mind the tinderbox, it is older than you are.';
  return "The lamp has gone dark, Wren. There is a ship out there in the storm, and dawn will not wait for us. Find the oil, feed the lamp, and light it.";
}

/** What Wren says when she looks at the storm through the window. */
export function windowLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'The ship is turning! Her running lights swing toward the beam — she sees us.';
  if (f.sawShip) return 'The ship is still out there, riding the swell. Her lanterns swing like a drunk firefly.';
  return 'Rain hammers the glass. Far out past the breakers, a ship fights the swell — her lanterns barely holding against the dark.';
}

/** What Wren says when she looks through the telescope on the gallery. */
export function telescopeLine(state) {
  if (state.flags.lampLit) return 'Through the glass: the ship, safe and steady, her captain waving from the rail.';
  return 'Through the glass: a three-masted ship, sails reefed, riding low. She is close to the rocks — closer than I like.';
}

/** Bram's farewell line once the lamp is lit and Wren comes back down. */
export function keeperAfterLight(state) {
  if (state.flags.talkedAfterLight) return 'Go on up and watch her come home, Wren. You earned the view.';
  state.flags.talkedAfterLight = true;
  return 'You did it, Wren. I have kept this light forty years, and tonight it was yours. Go on up — watch her come home.';
}
