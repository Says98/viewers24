const EVENT_GENRES = [
  'Music',
  'Marathi Drama',
  'Orchestra',
  'Singing Show',
  'Cultural Programs',
  'Fashion Show',
  'Podcast',
  'Flash Mob',
  'Karaoke Show',
  'Standup Comedy',
  'Kavi Sammelan',
  'Dance',
  'Poetry',
  'Workshop',
  'other'
];

const EVENT_CITIES = [
  'Mumbai',
  'Navi Mumbai',
  'Thane',
  'Kalyan',
  'Dombivli',
  'Mira-Bhayandar',
  'Vasai-Virar',
  'Panvel',
  'Airoli',
  'Vashi',
  'Borivali',
  'Andheri',
  'Bandra',
  'Powai',
  'Pune'
];

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

const MAX_THUMBNAIL_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_ARTIST_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;
const MAX_ARTISTS_PER_EVENT = 20;
const MAX_COMMENT_LENGTH = 1000;

module.exports = {
  EVENT_GENRES,
  EVENT_CITIES,
  DAYS_OF_WEEK,
  MAX_THUMBNAIL_SIZE_BYTES,
  MAX_ARTIST_IMAGE_SIZE_BYTES,
  MAX_ARTISTS_PER_EVENT,
  MAX_COMMENT_LENGTH
};
