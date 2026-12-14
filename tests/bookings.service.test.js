// Tests unitaires des règles métier de bookings.service.
// Le repository est remplacé par un faux (mock) : pas besoin de base de données.
jest.mock("../src/repositories/bookings.repository", () => ({
  findByRoom: jest.fn(),
  insert: jest.fn(),
}));
jest.mock("../src/repositories/rooms.repository", () => ({
  findById: jest.fn(),
}));

const repository = require("../src/repositories/bookings.repository");
const roomsRepository = require("../src/repositories/rooms.repository");
const {
  checkRules,
  createBooking,
  validateInput,
  BookingRuleError,
  ValidationError,
} = require("../src/services/bookings.service");

// Le cours B3 DEV du 26/11 en F205, comme dans db/init.sql
const coursB3 = {
  title: "B3 DEV — Environnement de développement",
  start_at: "2026-11-26 11:00:00",
  end_at: "2026-11-26 13:00:00",
};

function slot(start, end) {
  return { roomId: 2, title: "Test", start, end };
}

describe("horaires d'ouverture (8h–18h)", () => {
  test("accepte un créneau dans la journée", () => {
    expect(() =>
      checkRules(slot("2026-12-15T09:00", "2026-12-15T11:00"), []),
    ).not.toThrow();
  });

  test("accepte un créneau qui commence à 8h pile", () => {
    expect(() =>
      checkRules(slot("2026-12-15T08:00", "2026-12-15T10:00"), []),
    ).not.toThrow();
  });

  test("accepte un créneau qui finit à 18h pile", () => {
    expect(() =>
      checkRules(slot("2026-12-15T16:00", "2026-12-15T18:00"), []),
    ).not.toThrow();
  });

  test("refuse un créneau qui commence avant 8h", () => {
    expect(() =>
      checkRules(slot("2026-12-15T07:30", "2026-12-15T09:00"), []),
    ).toThrow(BookingRuleError);
  });

  test("refuse un créneau qui finit après 18h", () => {
    expect(() =>
      checkRules(slot("2026-12-15T17:00", "2026-12-15T18:30"), []),
    ).toThrow(BookingRuleError);
  });

  test("refuse un créneau de nuit sur deux jours", () => {
    expect(() =>
      checkRules(slot("2026-12-15T23:00", "2026-12-16T01:00"), []),
    ).toThrow(BookingRuleError);
  });
});

describe("durée maximale (4h)", () => {
  test("accepte exactement 4 heures", () => {
    expect(() =>
      checkRules(slot("2026-12-15T08:00", "2026-12-15T12:00"), []),
    ).not.toThrow();
  });

  test("refuse plus de 4 heures", () => {
    expect(() =>
      checkRules(slot("2026-12-15T08:00", "2026-12-15T12:30"), []),
    ).toThrow("4 heures au maximum");
  });
});

describe("chevauchements avec le cours de 11h à 13h", () => {
  test.each([
    ["commence pendant le cours", "2026-11-26T12:00", "2026-11-26T14:00"],
    ["finit pendant le cours", "2026-11-26T10:00", "2026-11-26T12:00"],
    ["est inclus dans le cours", "2026-11-26T11:30", "2026-11-26T12:30"],
    ["a exactement le même horaire", "2026-11-26T11:00", "2026-11-26T13:00"],
    // Le cas du ticket : 10h30–13h30 englobe le cours de 11h–13h
    [
      "englobe le cours (cas du ticket)",
      "2026-11-26T10:30",
      "2026-11-26T13:30",
    ],
  ])("refuse un créneau qui %s", (_cas, start, end) => {
    expect(() => checkRules(slot(start, end), [coursB3])).toThrow(
      "Créneau déjà réservé",
    );
  });

  test.each([
    [
      "se termine quand le cours commence",
      "2026-11-26T09:00",
      "2026-11-26T11:00",
    ],
    [
      "commence quand le cours se termine",
      "2026-11-26T13:00",
      "2026-11-26T15:00",
    ],
    ["est un autre jour", "2026-11-27T11:00", "2026-11-27T13:00"],
  ])("accepte un créneau qui %s", (_cas, start, end) => {
    expect(() => checkRules(slot(start, end), [coursB3])).not.toThrow();
  });
});

describe("codes d'erreur des règles", () => {
  test("un conflit de créneau est un 409", () => {
    expect(() =>
      checkRules(slot("2026-11-26T10:30", "2026-11-26T13:30"), [coursB3]),
    ).toThrow(expect.objectContaining({ status: 409 }));
  });

  test("un créneau hors horaires est un 400", () => {
    expect(() =>
      checkRules(slot("2026-12-15T07:00", "2026-12-15T09:00"), []),
    ).toThrow(expect.objectContaining({ status: 400 }));
  });
});

describe("validation des entrées (400)", () => {
  test("accepte une entrée valide et nettoie le titre", () => {
    expect(
      validateInput({
        roomId: "2",
        title: "  Réunion  ",
        start: "2026-12-15T09:00",
        end: "2026-12-15T10:00",
      }),
    ).toEqual({
      roomId: 2,
      title: "Réunion",
      start: "2026-12-15T09:00",
      end: "2026-12-15T10:00",
    });
  });

  test.each([
    ["sans corps", undefined, "objet JSON"],
    [
      "sans salle",
      { ...slot("2026-12-15T09:00", "2026-12-15T10:00"), roomId: "" },
      "salle",
    ],
    [
      "avec un titre vide",
      { ...slot("2026-12-15T09:00", "2026-12-15T10:00"), title: "   " },
      "titre",
    ],
    [
      "avec un titre trop long",
      {
        ...slot("2026-12-15T09:00", "2026-12-15T10:00"),
        title: "x".repeat(201),
      },
      "200 caractères",
    ],
    ["sans date de début", slot("", "2026-12-15T10:00"), "date de début"],
    [
      "avec une date impossible",
      slot("2026-02-31T09:00", "2026-02-31T10:00"),
      "date de début",
    ],
    [
      "avec une date de fin invalide",
      slot("2026-12-15T09:00", "demain"),
      "date de fin",
    ],
    [
      "avec une fin avant le début",
      slot("2026-12-15T11:00", "2026-12-15T10:00"),
      "après la date de début",
    ],
    [
      "avec une fin égale au début",
      slot("2026-12-15T10:00", "2026-12-15T10:00"),
      "après la date de début",
    ],
  ])("refuse une réservation %s", (_cas, input, message) => {
    expect(() => validateInput(input)).toThrow(ValidationError);
    expect(() => validateInput(input)).toThrow(message);
  });
});

describe("createBooking", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    roomsRepository.findById.mockResolvedValue({ id: 2, name: "F205" });
  });

  test("refuse une salle qui n'existe pas", async () => {
    roomsRepository.findById.mockResolvedValue(undefined);
    await expect(
      createBooking({
        ...slot("2026-12-15T09:00", "2026-12-15T10:00"),
        roomId: 99,
      }),
    ).rejects.toThrow("Cette salle n'existe pas");
    expect(repository.insert).not.toHaveBeenCalled();
  });

  test("refuse une fin avant le début sans toucher à la base", async () => {
    await expect(
      createBooking(slot("2026-12-15T11:00", "2026-12-15T10:00")),
    ).rejects.toThrow(ValidationError);
    expect(repository.findByRoom).not.toHaveBeenCalled();
    expect(repository.insert).not.toHaveBeenCalled();
  });

  test("refuse le cas du ticket et n'enregistre rien", async () => {
    repository.findByRoom.mockResolvedValue([coursB3]);
    await expect(
      createBooking(slot("2026-11-26T10:30", "2026-11-26T13:30")),
    ).rejects.toThrow(BookingRuleError);
    expect(repository.insert).not.toHaveBeenCalled();
  });

  test("enregistre un créneau libre", async () => {
    repository.findByRoom.mockResolvedValue([coursB3]);
    repository.insert.mockResolvedValue({ id: 42 });
    await expect(
      createBooking(slot("2026-11-26T14:00", "2026-11-26T16:00")),
    ).resolves.toEqual({ id: 42 });
    expect(repository.insert).toHaveBeenCalledTimes(1);
  });
});
