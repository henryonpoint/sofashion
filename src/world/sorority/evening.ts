import { kit } from '../../game/guys';
import type { Outfit } from '../../game/outfit';
import type { Look } from '../../game/look';

/** What friends wear to the formal. Only their figures are dressed for the evening; nothing here is saved. */
export const EVENING: Record<string, string> = {
  carmen: 'column-gown:2 strappy-heels:0 statement-drops:3', celeste: 'mermaid-gown:1 strappy-heels:0 comet-earrings:0', delphine: 'comet-column:4 strappy-heels:0 chandelier-earrings:1', frankie: 'comet-halter:2 strappy-heels:0 big-hoops:0',
  hazel: 'capelet-gown:0 ballet-flats:4 pearl-necklace:0', ines: 'column-gown:0 strappy-heels:0 statement-drops:2', juno: 'comet-column:2 strappy-heels:5 comet-earrings:1', lumi: 'soiree-gown:0 comet-heels:1 comet-earrings:2',
  margaux: 'mermaid-gown:4 strappy-heels:1 pearl-necklace:0', marisol: 'mermaid-gown:0 strappy-heels:0 big-hoops:0', mina: 'ball-gown:6 ballet-flats:2 pearl-necklace:1', nima: 'capelet-gown:1 strappy-heels:5 pearl-necklace:0',
  nova: 'comet-column:0 comet-heels:1 comet-earrings:1', odette: 'capelet-gown:4 ballet-flats:1 pearl-necklace:2', opal: 'column-gown:3 ballet-flats:4 statement-drops:3', pia: 'ball-gown:4 strappy-heels:5 pearl-necklace:0',
  pippa: 'comet-halter:0 strappy-heels:5 chandelier-earrings:2', ruth: 'capelet-gown:2 ballet-flats:1 pearl-necklace:0', wren: 'ball-gown:5 strappy-heels:0 statement-drops:3', zadie: 'mermaid-gown:3 strappy-heels:4 big-hoops:2',
  anders: 'big-blazer:3 turtleneck:1 pleated-trousers:2 slim-loafers:1', bastien: 'big-blazer:2 turtleneck:1 cigarette-trousers:2 slim-loafers:0', dario: 'big-blazer:0 turtleneck:1 satin-trousers:1 slim-loafers:1', etienne: 'corduroy-jacket:1 turtleneck:0 satin-trousers:1 slim-loafers:1',
  hugo: 'big-blazer:4 turtleneck:1 pleated-trousers:3 slim-loafers:0', jonah: 'show-jacket:0 turtleneck:1 cigarette-trousers:2 slim-loafers:0', kenji: 'big-blazer:0 turtleneck:0 satin-trousers:1 slim-loafers:1', kofi: 'boss-blazer:0 turtleneck:0 satin-trousers:1 slim-loafers:1',
  luca: 'show-jacket:3 turtleneck:1 pleated-trousers:1 slim-loafers:1', milo: 'boss-blazer:4 turtleneck:1 satin-trousers:1 slim-loafers:1', nico: 'big-blazer:1 turtleneck:1 pleated-trousers:4 slim-loafers:0', rafi: 'show-jacket:2 turtleneck:1 satin-trousers:1 slim-loafers:1',
  sol: 'boss-blazer:6 turtleneck:1 pleated-trousers:0 slim-loafers:0', teo: 'boss-blazer:5 turtleneck:1 cigarette-trousers:2 slim-loafers:0',
  lin: 'qipao:1 silk-flats:1 pearl-drops:0', hana: 'mermaid-gown:0 strappy-heels:0 pearl-necklace:0', nok: 'chut-thai:3 strappy-heels:0 pearl-drops:0', joon: 'big-blazer:0 turtleneck:0 satin-trousers:1 slim-loafers:1', wen: 'boss-blazer:0 turtleneck:0 satin-trousers:1 slim-loafers:1',
  bruno: 'corduroy-jacket:1 turtleneck:0 pleated-trousers:1 slim-loafers:1', eli: 'boss-blazer:0 turtleneck:0 cigarette-trousers:2 slim-loafers:0', hattie: 'capelet-gown:3 ballet-flats:1 pearl-necklace:0', nadia: 'column-gown:3 strappy-heels:0 statement-drops:2'
};
/** For friends she made up herself. */
const MORE = ['mermaid-gown:2 strappy-heels:0 statement-drops:0', 'comet-column:1 strappy-heels:4 pearl-necklace:0', 'ball-gown:1 strappy-heels:5 chandelier-earrings:2', 'comet-halter:1 strappy-heels:0 comet-earrings:0']; const SUITS = ['show-jacket:0 turtleneck:1 cigarette-trousers:2 slim-loafers:0', 'boss-blazer:4 turtleneck:1 satin-trousers:1 slim-loafers:1', 'show-jacket:2 turtleneck:1 satin-trousers:1 slim-loafers:1'];
/** Their evening clothes; they keep their own glasses. */
export function evening(id: string, look: Look, own: Outfit): Outfit {
  const l = look.guy ? SUITS : MORE; const o = kit((EVENING[id] ?? l[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % l.length]!).split(' ')); return own.glasses ? { ...o, glasses: own.glasses } : o;
}
