import type { Decorator } from './decorate';

/** The decorated room she is in now, for the decorating panel. Any place whose code makes a Decorator sets it. */
export const decorators: { now: Decorator | null } = { now: null };
