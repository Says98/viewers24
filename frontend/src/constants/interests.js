export const INTEREST_OPTIONS = [
  "Marathi Drama",
  "Orchestra",
  "Singing Show",
  "Cultural Programs",
  "Fashion Show",
  "Podcast",
  "Flash Mob",
  "Karaoke Show",
  "Standup Comedy",
  "Kavi Sammelan",
  "other",
];

export const OTHER_INTEREST_VALUE = "other";

export const formatInterestLabel = (value) =>
  value === OTHER_INTEREST_VALUE ? "Other" : value;

export const SELECTABLE_INTEREST_OPTIONS = INTEREST_OPTIONS.filter(
  (option) => option !== OTHER_INTEREST_VALUE
);

export const INTEREST_DESCRIPTION_LIST = SELECTABLE_INTEREST_OPTIONS.join(", ");
