/** The decorating styles, in the order of the buttons. A thing lists the ones it suits in `styles`; the first look of a style is in looks.json or looks/<style>.json. */
export type StyleGroup = 'magazine' | 'now' | 'play';
export interface StyleDef { id: string; name: string; group: StyleGroup }
export const STYLE_GROUPS: readonly { id: StyleGroup; name: string }[] = [{ id: 'magazine', name: 'Magazine' }, { id: 'now', name: 'Right now' }, { id: 'play', name: 'Playful' }];
export const STYLES: readonly StyleDef[] = [
  { id: 'quiet', name: 'Quiet luxury', group: 'magazine' }, { id: 'paris', name: 'Paris apartment', group: 'magazine' }, { id: 'midcentury', name: 'Mid-century', group: 'magazine' }, { id: 'coastal', name: 'Coastal', group: 'magazine' }, { id: 'bleached', name: 'Barefoot beach', group: 'magazine' }, { id: 'loft', name: 'New York loft', group: 'magazine' }, { id: 'farmhouse', name: 'Modern country', group: 'magazine' }, { id: 'deco', name: 'Art deco', group: 'magazine' },
  { id: 'soft', name: 'Soft modern', group: 'now' }, { id: 'cherry', name: 'Cherry and cocoa', group: 'now' }, { id: 'seventies', name: 'Seventies chrome', group: 'now' }, { id: 'palazzo', name: 'Palazzo pop', group: 'now' }, { id: 'thrifted', name: 'Thrifted', group: 'now' },
  { id: 'modern', name: 'Modern', group: 'play' }, { id: 'pastel', name: 'Pastel', group: 'play' }, { id: 'classic', name: 'Classic', group: 'play' }, { id: 'boho', name: 'Boho', group: 'play' }, { id: 'cottage', name: 'Cottage', group: 'play' }, { id: 'retro', name: 'Retro', group: 'play' }, { id: 'beachy', name: 'Beachy', group: 'play' }, { id: 'luxurious', name: 'Luxurious', group: 'play' },
  { id: 'skyline', name: 'Harbor lights', group: 'magazine' }, { id: 'engawa', name: 'Garden house', group: 'magazine' }, { id: 'alpine', name: 'Mountain chic', group: 'magazine' }, { id: 'lodge', name: 'Cozy cabin', group: 'magazine' },
];
/** What a room is for. A room without one is a studio: everything in one. */
export const ROOM_KINDS = ['living', 'dining', 'kitchen', 'bed', 'bath', 'powder', 'kids', 'closet'] as const;
export type RoomKind = typeof ROOM_KINDS[number];
