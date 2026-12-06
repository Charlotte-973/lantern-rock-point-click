// Screenshot states: the game reads ?shot=<name> from its URL and sets itself
// up in that exact state, so screenshots are real renders of the game's own code
// in a browser — the same code paths a player reaches by playing.

import { keeperGreeting, say } from './dialogue.js';

/** Put `state` into the named screenshot state. Unknown names do nothing. */
export function applyShot(state, name) {
  const f = state.flags;
  if (name === 'title') {
    state.screen = 'title';
    return;
  }
  if (name === 'room') {
    // The cover: the keeper's room mid-story — dialogue open, three things in
    // the pack, the sea-chest open, the keeper waiting to be talked to.
    state.screen = 'play';
    state.scene = 'room';
    f.talked = true;
    f.tookKey = true;
    f.chestOpen = true;
    f.hasOil = true;
    f.hasTinder = true;
    state.inv = ['key', 'oil', 'tinder'];
    state.wren.x = 560;
    state.wren.targetX = 560;
    state.hover = 'chest';
    say(state, 'Bram', keeperGreeting(state));
    return;
  }
  if (name === 'gallery') {
    // The lamp room: the lamp fed with oil, the tinderbox held, ready to strike.
    state.screen = 'play';
    state.scene = 'gallery';
    f.tookKey = true;
    f.chestOpen = true;
    f.lampOiled = true;
    state.inv = ['tinder'];
    state.selected = 'tinder';
    state.wren.x = 520;
    state.wren.targetX = 520;
    state.hover = 'lamp';
    say(state, 'Wren', 'The lamp is fed with oil. Now give her a spark.');
    return;
  }
  if (name === 'win') {
    // Dawn: the beam sweeping, the ship coming home.
    state.screen = 'win';
    f.lampLit = true;
    f.winMs = 92000;
    state.inv = ['key', 'tinder'];
    return;
  }
}
