// The puzzle: every hotspot in both scenes, what it says, and what it does.
// The chain is small and story-shaped: take the brass key, unlock the sea-chest,
// carry the oil and tinderbox upstairs, feed the lamp, strike a spark — and the
// ship comes home. Bram remembers what Wren has already done.

import { addItem, hasItem, removeItem } from './inventory.js';
import { keeperAfterLight, keeperGreeting, say, telescopeLine, windowLine } from './dialogue.js';
import { playSfx } from './audio.js';

/** The ground line Wren walks on in each scene. */
export function groundYFor(scene) {
  return scene === 'room' ? 520 : 560;
}

/** Where Wren stands to reach a hotspot (canvas x). */
function walkX(hs) {
  return hs.walkX ?? hs.x + hs.w / 2;
}

/**
 * The hotspots of a scene, as data: a rectangle, a label, a verb that changes
 * with the story, and an act(G, state) that runs when Wren arrives.
 * G is the game controller from main.js: { say, goScene, winSoon, toast, sfx }.
 */
export function hotspotsForScene(scene, state) {
  if (scene === 'room') return roomHotspots(state);
  return galleryHotspots(state);
}

function roomHotspots(state) {
  const f = state.flags;
  const list = [
    {
      id: 'window', x: 88, y: 84, w: 252, h: 252, walkX: 300,
      label: () => 'Storm window',
      verb: () => 'Look',
      act(G) {
        f.sawShip = true;
        say(state, 'Wren', windowLine(state));
      },
    },
    {
      id: 'keeper', x: 384, y: 348, w: 96, h: 172, walkX: 520,
      label: () => 'Old Bram',
      verb: () => 'Talk',
      act(G) {
        f.talked = true;
        const line = f.lampLit ? keeperAfterLight(state) : keeperGreeting(state);
        say(state, 'Bram', line);
      },
    },
    {
      id: 'chest', x: 880, y: 400, w: 150, h: 120, walkX: 950,
      label: () => 'Sea-chest',
      verb: () => (f.chestOpen ? 'Look inside' : 'Unlock'),
      act(G) {
        if (f.chestOpen) {
          say(state, 'Wren', 'Empty now, but for the smell of salt and old rope.');
          return;
        }
        if (!hasItem(state, 'key')) {
          say(state, 'Wren', 'Locked fast. The brass key hangs on its hook by the door.');
          return;
        }
        f.chestOpen = true;
        addItem(state, 'oil');
        addItem(state, 'tinder');
        playSfx('unlock');
        say(state, 'Bram', 'The oil, and the tinderbox — take them both. The lamp is waiting.');
      },
    },
    {
      id: 'stairs', x: 1120, y: 140, w: 100, h: 380, walkX: 1140,
      label: () => 'Stairs to the lamp',
      verb: () => 'Climb',
      act(G) {
        G.goScene('gallery');
      },
    },
  ];
  if (!f.tookKey) {
    list.push({
      id: 'key', x: 984, y: 162, w: 54, h: 66, walkX: 1010,
      label: () => 'Brass key',
      verb: () => 'Take',
      act(G) {
        f.tookKey = true;
        addItem(state, 'key');
        playSfx('pickup');
        say(state, 'Wren', 'The brass key. Heavy — and still warm from Bram’s hand.');
      },
    });
  }
  return list;
}

function galleryHotspots(state) {
  const f = state.flags;
  return [
    {
      id: 'lamp', x: 556, y: 232, w: 168, h: 240, walkX: 560,
      label: () => 'The great lamp',
      verb: () => (f.lampLit ? 'Look' : f.lampOiled ? 'Light it' : 'Feed with oil'),
      act(G) {
        if (f.lampLit) {
          say(state, 'Wren', 'She burns! The beam sweeps the sea — the ship can see us now.');
          return;
        }
        if (!f.lampOiled) {
          if (!hasItem(state, 'oil')) {
            say(state, 'Wren', 'The lamp is dry as bone. She needs oil before she will burn.');
            return;
          }
          f.lampOiled = true;
          removeItem(state, 'oil');
          playSfx('pour');
          say(state, 'Wren', 'Oil glugs into the reservoir. She is ready — she only needs a spark.');
          return;
        }
        if (!hasItem(state, 'tinder')) {
          say(state, 'Wren', 'She is fed, but I need a spark. The tinderbox is down in the sea-chest.');
          return;
        }
        f.lampLit = true;
        playSfx('strike');
        say(state, 'Wren', 'A spark — a flame — the lamp catches! Light her up, Lantern Rock!');
        G.winSoon();
      },
    },
    {
      id: 'telescope', x: 138, y: 452, w: 150, h: 108, walkX: 210,
      label: () => 'Telescope',
      verb: () => 'Look',
      act(G) {
        say(state, 'Wren', telescopeLine(state));
      },
    },
    {
      id: 'sea', x: 760, y: 470, w: 320, h: 86, walkX: 900,
      label: () => 'The sea below',
      verb: () => 'Look',
      act(G) {
        say(state, 'Wren', f.lampLit
          ? 'The waves still run high, but the ship rides them easy now, steering by our light.'
          : 'Black water, white foam, and rocks like teeth. No ship should be out in this — and one is.');
      },
    },
    {
      id: 'stairsdown', x: 1120, y: 240, w: 100, h: 320, walkX: 1140,
      label: () => 'Stairs down',
      verb: () => 'Climb down',
      act(G) {
        G.goScene('room');
      },
    },
  ];
}

/** Using a held item on a hotspot: the story-shaped combinations, then a shrug. */
export function tryUseItem(G, state, itemId, hotspot) {
  const f = state.flags;
  if (itemId === 'key' && hotspot.id === 'chest') {
    hotspot.act(G);
    return true;
  }
  if (itemId === 'oil' && hotspot.id === 'lamp') {
    hotspot.act(G);
    return true;
  }
  if (itemId === 'tinder' && hotspot.id === 'lamp') {
    hotspot.act(G);
    return true;
  }
  const names = { key: 'the brass key', oil: 'the lamp oil', tinder: 'the tinderbox' };
  say(state, 'Wren', `Using ${names[itemId]} on ${hotspot.label().toLowerCase()} does nothing. Bram would laugh.`);
  return true;
}

/** Run a pending action once Wren has walked to its hotspot. */
export function runPending(G, state) {
  const pending = state.pending;
  if (!pending) return;
  state.pending = null;
  if (pending.item) tryUseItem(G, state, pending.item, pending.hotspot);
  else pending.hotspot.act(G);
}

/** Send Wren walking to a hotspot; the action runs when she arrives. */
export function walkToHotspot(state, hotspot, item) {
  state.wren.targetX = walkX(hotspot);
  state.pending = { hotspot, item: item ?? null };
}
