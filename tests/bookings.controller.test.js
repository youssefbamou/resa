// Codes HTTP renvoyés par POST /api/bookings : 201, 400, 409, et 500 pour le reste
jest.mock("../src/services/bookings.service", () => {
  const actual = jest.requireActual("../src/services/bookings.service");
  return { ...actual, createBooking: jest.fn() };
});
jest.mock("../src/repositories/bookings.repository", () => ({}));
jest.mock("../src/repositories/rooms.repository", () => ({}));

const service = require("../src/services/bookings.service");
const controller = require("../src/controllers/bookings.controller");

function fakeRes() {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
}

describe("POST /api/bookings", () => {
  test("201 quand la réservation est créée", async () => {
    service.createBooking.mockResolvedValue({ id: 1 });
    const res = fakeRes();
    await controller.create({ body: {} }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test("400 avec un message clair quand l'entrée est invalide", async () => {
    service.createBooking.mockRejectedValue(
      new service.ValidationError(
        "La date de fin doit être après la date de début",
      ),
    );
    const res = fakeRes();
    await controller.create({ body: {} }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "La date de fin doit être après la date de début",
    });
  });

  test("409 quand le créneau est déjà pris", async () => {
    service.createBooking.mockRejectedValue(
      new service.BookingRuleError("Créneau déjà réservé : cours", 409),
    );
    const res = fakeRes();
    await controller.create({ body: {} }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(409);
  });

  test("une erreur inattendue part vers le gestionnaire d'erreurs (500)", async () => {
    const boom = new Error("connexion perdue");
    service.createBooking.mockRejectedValue(boom);
    const res = fakeRes();
    const next = jest.fn();
    await controller.create({ body: {} }, res, next);
    expect(next).toHaveBeenCalledWith(boom);
    expect(res.status).not.toHaveBeenCalled();
  });
});
