import ko from './ko.json';

export type MessageKey = keyof typeof ko;

/** All user-facing copy goes through here so a second language only adds a file. */
export const t = (key: MessageKey) => ko[key];
