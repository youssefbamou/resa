// Tests unitaires des règles métier de bookings.service.
// Le repository est remplacé par un faux (mock) : pas besoin de base de données.
jest.mock("../src/repositories/bookings.repository", () => ({
  findByRoom: jest.fn(),
  insert: jest.fn(),
}));

const repository = require("../src/repositories/bookings.repository");
const {
  checkRules,
  createBooking,
  BookingRuleError,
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

describe("createBooking", () => {
  beforeEach(() => jest.clearAllMocks());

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
