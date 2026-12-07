import type { PanelCategory } from '@workspace/api-client-react';

export const PUNS: Record<PanelCategory, string[]> = {
  workout: ["I guess you're running out of excuses.", 'Weight for it... gains incoming.', 'Squat goals, literally.', "You're on a roll. A foam roll.", 'Hard pass on cardio? Never heard of her.'],
  cooking: ["Don't go bacon my heart!", 'You whisk-ed it all. Respect.', 'Absolutely egg-cellent work.', 'Lettuce celebrate this.', "That's nacho average pancake."],
  eating: ['Brew-tiful choice.', 'This snack has a lot of pizzazz.', "You're one in a melon.", 'Espresso yourself, bestie.', 'Toast-ally earned.'],
  work: ['Hope that meeting was worth its weight in emails.', 'Keep calm and Ctrl+S.', "You're really on the clock-ery.", 'Byte-sized hustle, maximal effort.', 'That code is so-fly-ware.'],
  commute: ["Traffic? You're just car-ried away.", 'Train of thought: arriving soon.', 'Bus-ted for being late again.', 'Wheel see you when you get here.', 'Highway to the snack zone.'],
  party: ['Disco-ver your inner diva.', 'Karaoke? Microphone check, one two.', "You're the life of the parsley.", 'Get this party started... gently.', 'Sing like nobody is filming. They are.'],
  chores: ['Sweeping changes, I see.', 'Laundry day: a load off your mind.', 'Dish-tinguished effort.', 'Mop-ping up the competition.', 'You bag-ged that errand.'],
  creative: ["You've got a novel idea there.", 'Brush up on your genius.', 'Pixel perfect energy.', 'Making art? Easel-y the best.', 'Play on, maestro.'],
  sleep: ['Nap-oleon would be proud.', 'Dream big, snooze bigger.', 'Pillow talk: you earned it.', 'Rest in peace and quiet.', 'Sheet happens.'],
  pet: ['Paw-sitively iconic walk.', "That's im-paw-sible to beat.", 'Fur real the best part of the day.', 'Purr-fect timing.', "Who's a good human? You are."],
  default: ['Mission: im-possible? Not for you.', 'Cape-able of anything today.', 'Plot armor fully equipped.', 'Hero of the hour, no notes.', 'This is your origin story.'],
};
export const FAIL_PUNS = ['RIP to the plan, long live the vibes.', 'Plot twist accepted. Character development.', "That's the way the cookie crumbles.", 'Tomorrow is a whole new comic strip.', 'The excuse is honestly a masterpiece.'];

export function randomPun(cat: PanelCategory, failed: boolean, avoid?: string) {
  const pool = failed ? [...FAIL_PUNS, ...PUNS[cat]] : PUNS[cat];
  const options = pool.filter((p) => p !== avoid);
  return options[Math.floor(Math.random() * options.length)];
}
