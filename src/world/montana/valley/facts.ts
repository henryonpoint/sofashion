import type { Season, TimeOfDay } from '../../../game/types';
import type { WildId } from '../../../game/wild';

/** One short true thing about each of them. `when`: seasons it shows itself, `hour`: times of day; left out means always. */
export const FACTS: Record<WildId, { name: string; fact: string; when?: Season[]; hour?: TimeOfDay[] }> = {
  bison: { name: 'Bison', fact: 'It looks slow, but it can run 35 miles an hour.' },
  calf: { name: 'Bison calf', fact: 'Calves are born rust red. People call them red dogs.', when: ['spring', 'summer'] },
  elk: { name: 'Elk', fact: 'In autumn the bull elk sings. It is called a bugle.' },
  prong: { name: 'Pronghorn', fact: 'It is the fastest land animal in North America.' },
  moose: { name: 'Moose', fact: 'A moose can hold its breath and eat plants under water.' },
  bear: { name: 'Grizzly bears', fact: 'Bears sleep all winter. Cubs are born in the den.', when: ['spring', 'summer', 'autumn'] },
  wolf: { name: 'Wolves', fact: 'Wolves howl to find each other again.', hour: ['sunset', 'night'] },
  fox: { name: 'Red fox', fact: 'It can hear a mouse under deep snow, then it dives in.' },
  otter: { name: 'River otters', fact: 'Otters slide on their bellies. It is faster than walking.' },
  eagle: { name: 'Bald eagle', fact: 'Its nest can be as big as a car. It uses it every year.' },
  blue: { name: 'Mountain bluebird', fact: 'It comes back while there is still snow on the ground.', when: ['spring', 'summer', 'autumn'] },
  fall: { name: 'The great fall', fact: 'The river cut this canyon out of yellow rock.' },
};
