// THE LAST LIGHTHOUSE — Maren's lines: the old keeper remembers what you did.
// Every puzzle step, every wrong try and every return visit has her voice in it.

export const MAREN_NAME = 'MAREN — keeper before you';

const LINES = {
  intro: 'Maren: "Storm at 23:47, same as the night I took this chair. The lamp is dark, Ansel. A ship is coming in."',
  takeKey: 'Maren: "That key opens the store room. I hung it there the day my hands stopped trusting the cold."',
  storeLocked: 'Maren: "Locked. The key hangs by the lamp — I never trusted my own memory either."',
  storeOpen: 'Maren: "There. Oil and crank, same shelf, same order, forty years."',
  takeOil: 'Maren: "Half a can. She drinks slow when she is cold — pour it gentle."',
  oilLamp: 'Maren: "Good. She drank it dry in \'89 too, the night the trawler came home."',
  takeWick: 'Maren: "A clean wick. Trim it square, or she will smoke and sulk."',
  wickLamp: 'Maren: "Square and true. You listened. Your father never did — he trimmed round and blamed the wind."',
  takeFlint: 'Maren: "Flint from the pier box. One spark is all she ever needed."',
  lightLamp: 'Maren: "There she is. Look at her breathe. Forty years, and she still wakes on the first spark."',
  takeCrank: 'Maren: "The crank turns the gear. Wind it slow — the teeth are older than you."',
  crankGear: 'Maren: "Hear that? The lens is turning again. I used to fall asleep to that sound."',
  takeLens: 'Maren: "My lens. I polished it every Sunday. Seat it gentle — she remembers every hand that held her."',
  seatLens: 'Maren: "BEAM. There it goes, out over the black water. The ship will see us now, Ansel. You kept the light."',
  wrongLamp: 'Maren: "Not that. The lamp only takes what belongs to her — oil first, then wick, then spark."',
  wrongItem: 'Maren: "That does not belong there. Think, Ansel — what does the lamp ask for next?"',
  alreadyDone: 'Maren: "Done already. She does not need it twice — move on, the ship is waiting."',
  lookLampDark: 'Maren: "Dark as a held breath. Oil her, wick her, wake her — in that order."',
  lookShip: 'Maren: "The Meridian Star, out past the rocks. If she cannot see us, she will not see the rocks either."',
  lookSea: 'Maren: "The sea does not forgive a dark tower. It never has."',
  lookStair: 'Maren: "Ninety-nine steps. I counted them every night for forty years. You will too."',
  talkMaren: 'Maren: "I am still here, boy. The tower keeps its keepers, even the retired ones."',
  ending: 'Maren: "The beam is out. The Meridian Star turns for home. You are the keeper now — truly."',
};

export function marenLine(key) {
  return LINES[key] || LINES.talkMaren;
}

export function lampHint(light) {
  if (light === 0) return LINES.lookLampDark;
  if (light === 1) return 'Maren: "Oil in. Now she needs a wick — the drawer on the stair landing."';
  if (light === 2) return 'Maren: "Wick fitted. Now a spark — flint waits in the pier box."';
  if (light === 3) return 'Maren: "She burns! Now turn her — the crank is in the store room."';
  if (light === 4) return 'Maren: "She turns. One thing left: my lens, in the cabinet by the lamp."';
  return LINES.ending;
}
