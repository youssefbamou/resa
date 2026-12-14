const repository = require("../repositories/bookings.repository");
const roomsRepository = require("../repositories/rooms.repository");

const OPENING_HOUR = 8;
const CLOSING_HOUR = 18;
const MAX_DURATION_MS = 4 * 60 * 60 * 1000;

const MAX_TITLE_LENGTH = 200;
// eslint-disable-next-line security/detect-unsafe-regex -- faux positif : regex ancrée, quantificateurs de longueur fixe, sans répétition imbriquée (pas de ReDoS)
const DATE_FORMAT = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2})?$/;

// Entrée invalide (champ manquant, date impossible…) → HTTP 400
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

// Règle métier non respectée : 400 par défaut (horaires, durée),
// 409 pour un conflit avec une réservation existante
class BookingRuleError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.code = "BOOKING_RULE";
    this.status = status;
  }
}

function toDate(value) {
  return new Date(String(value).replace(" ", "T"));
}

// Vérifie le format AAAA-MM-JJTHH:MM et que la date existe vraiment
// (le 31/02 est refusé au lieu d'être converti en 3 mars)
function isValidDateTime(value) {
  const match = DATE_FORMAT.exec(String(value));
  if (!match) return false;
  const [, year, month, day, hours, minutes] = match.map(Number);
  const date = toDate(value);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hours &&
    date.getMinutes() === minutes
  );
}

function validateInput(input) {
  if (!input || typeof input !== "object") {
    throw new ValidationError("Requête invalide : un objet JSON est attendu");
  }
  const roomId = Number(input.roomId);
  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw new ValidationError("La salle est obligatoire");
  }
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title === "") {
    throw new ValidationError("Le titre est obligatoire");
  }
  if (title.length > MAX_TITLE_LENGTH) {
    throw new ValidationError(
      `Le titre fait ${MAX_TITLE_LENGTH} caractères au maximum`,
    );
  }
  if (!isValidDateTime(input.start)) {
    throw new ValidationError("La date de début est invalide");
  }
  if (!isValidDateTime(input.end)) {
    throw new ValidationError("La date de fin est invalide");
  }
  if (toDate(input.end) <= toDate(input.start)) {
    throw new ValidationError(
      "La date de fin doit être après la date de début",
    );
  }
  return { roomId, title, start: input.start, end: input.end };
}

function minutesOfDay(date) {
  return date.getHours() * 60 + date.getMinutes();
}

// Deux créneaux se chevauchent si chacun commence avant la fin de l'autre.
// Couvre tous les cas : début ou fin dans l'autre créneau, créneau inclus
// ou créneau qui en englobe un autre (le bug du ticket). Des créneaux qui
// se touchent (13h–14h puis 14h–15h) ne se chevauchent pas.
function overlaps(a, b) {
  return a.start < b.end && a.end > b.start;
}

function sameDay(a, b) {
  return a.toDateString() === b.toDateString();
}

function checkRules(booking, existing) {
  const start = toDate(booking.start);
  const end = toDate(booking.end);
  if (
    !sameDay(start, end) ||
    minutesOfDay(start) < OPENING_HOUR * 60 ||
    minutesOfDay(end) > CLOSING_HOUR * 60
  ) {
    throw new BookingRuleError(
      "La salle est fermée sur ce créneau (ouverture 8h–18h)",
    );
  }
  if (end - start > MAX_DURATION_MS) {
    throw new BookingRuleError("Une réservation dure 4 heures au maximum");
  }
  const clash = existing.find((other) =>
    overlaps(
      { start, end },
      { start: toDate(other.start_at), end: toDate(other.end_at) },
    ),
  );
  if (clash) {
    throw new BookingRuleError(`Créneau déjà réservé : ${clash.title}`, 409);
  }
}

async function listBookings() {
  return repository.findAll();
}

async function searchBookings(q) {
  return repository.search(q);
}

async function createBooking(input) {
  const booking = validateInput(input);
  const room = await roomsRepository.findById(booking.roomId);
  if (!room) {
    throw new ValidationError("Cette salle n'existe pas");
  }
  const existing = await repository.findByRoom(booking.roomId);
  checkRules(booking, existing);
  return repository.insert(booking);
}

module.exports = {
  listBookings,
  searchBookings,
  createBooking,
  checkRules,
  validateInput,
  BookingRuleError,
  ValidationError,
};
