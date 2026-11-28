// Zone ids are IANA time zone ids (e.g. "Asia/Kolkata"). Daylight saving is automatic.
const DEFAULT_CITIES = [
  { name: 'Tokyo',     zone: 'Asia/Tokyo' },
  { name: 'Hong Kong', zone: 'Asia/Hong_Kong' },
  { name: 'Mumbai',    zone: 'Asia/Kolkata' },
  { name: 'London',    zone: 'Europe/London' },
  { name: 'New York',  zone: 'America/New_York' },
  { name: 'Chicago',   zone: 'America/Chicago' }
];

// Offered first in "Add city..." (every IANA zone is listed after these).
const CITY_CATALOG = [
  ['Tokyo','Asia/Tokyo'],['Osaka','Asia/Tokyo'],['Seoul','Asia/Seoul'],
  ['Hong Kong','Asia/Hong_Kong'],['Shanghai','Asia/Shanghai'],['Beijing','Asia/Shanghai'],
  ['Taipei','Asia/Taipei'],['Singapore','Asia/Singapore'],['Kuala Lumpur','Asia/Kuala_Lumpur'],
  ['Manila','Asia/Manila'],['Jakarta','Asia/Jakarta'],['Bangkok','Asia/Bangkok'],
  ['Ho Chi Minh City','Asia/Ho_Chi_Minh'],['Mumbai','Asia/Kolkata'],['Bengaluru','Asia/Kolkata'],
  ['Hyderabad','Asia/Kolkata'],['Chennai','Asia/Kolkata'],['New Delhi','Asia/Kolkata'],
  ['Kolkata','Asia/Kolkata'],['Karachi','Asia/Karachi'],['Dubai','Asia/Dubai'],
  ['Riyadh','Asia/Riyadh'],['Doha','Asia/Qatar'],['Tel Aviv','Asia/Jerusalem'],
  ['Istanbul','Europe/Istanbul'],['Moscow','Europe/Moscow'],['Johannesburg','Africa/Johannesburg'],
  ['Nairobi','Africa/Nairobi'],['Cairo','Africa/Cairo'],['Lagos','Africa/Lagos'],
  ['London','Europe/London'],['Bournemouth','Europe/London'],['Glasgow','Europe/London'],
  ['Dublin','Europe/Dublin'],['Lisbon','Europe/Lisbon'],['Paris','Europe/Paris'],
  ['Brussels','Europe/Brussels'],['Madrid','Europe/Madrid'],['Frankfurt','Europe/Berlin'],
  ['Amsterdam','Europe/Amsterdam'],['Zurich','Europe/Zurich'],['Geneva','Europe/Zurich'],
  ['Milan','Europe/Rome'],['Luxembourg','Europe/Luxembourg'],['Stockholm','Europe/Stockholm'],
  ['Warsaw','Europe/Warsaw'],['Athens','Europe/Athens'],['Sydney','Australia/Sydney'],
  ['Melbourne','Australia/Melbourne'],['Brisbane','Australia/Brisbane'],['Perth','Australia/Perth'],
  ['Auckland','Pacific/Auckland'],['New York','America/New_York'],['Jersey City','America/New_York'],
  ['Wilmington','America/New_York'],['Columbus','America/New_York'],['Tampa','America/New_York'],
  ['Toronto','America/Toronto'],['Chicago','America/Chicago'],['Houston','America/Chicago'],
  ['Dallas','America/Chicago'],['Plano','America/Chicago'],['Mexico City','America/Mexico_City'],
  ['Denver','America/Denver'],['Phoenix','America/Phoenix'],['Los Angeles','America/Los_Angeles'],
  ['San Francisco','America/Los_Angeles'],['Seattle','America/Los_Angeles'],['Vancouver','America/Vancouver'],
  ['Honolulu','Pacific/Honolulu'],['Sao Paulo','America/Sao_Paulo'],['Buenos Aires','America/Argentina/Buenos_Aires'],
  ['Bogota','America/Bogota'],['Santiago','America/Santiago'],['UTC','UTC']
];

module.exports = { DEFAULT_CITIES, CITY_CATALOG };
