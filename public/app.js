// Les données (titres, salles, messages d'erreur) sont toujours insérées avec
// textContent, jamais avec innerHTML : un titre contenant du HTML s'affiche
// comme du texte et n'est jamais exécuté (protection contre le XSS).

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadRooms() {
  const res = await fetch("/api/rooms");
  const rooms = await res.json();
  const select = document.getElementById("room");
  select.replaceChildren(
    ...rooms.map((r) => {
      const option = el("option", null, `${r.name} (${r.capacity} places)`);
      option.value = r.id;
      return option;
    }),
  );
}

function formatDate(value) {
  return new Date(value.replace(" ", "T")).toLocaleString("fr-FR");
}

function render(bookings) {
  const list = document.getElementById("bookings");
  list.replaceChildren(
    ...bookings.map((b) => {
      const item = el("li", "booking");
      const line = el("div");
      line.append(el("b", null, b.room), ` — ${b.title}`);
      item.append(
        line,
        el(
          "div",
          "booking__when",
          `${formatDate(b.start_at)} → ${formatDate(b.end_at)}`,
        ),
      );
      return item;
    }),
  );
}

async function loadBookings() {
  const res = await fetch("/api/bookings");
  render(await res.json());
}

async function search() {
  const q = document.getElementById("q").value;
  const res = await fetch("/api/bookings/search?q=" + encodeURIComponent(q));
  render(await res.json());
}

async function book(event) {
  // Formulaire HTML : Entrée ou clic sur « Réserver » envoient la réservation
  event.preventDefault();
  const body = {
    roomId: document.getElementById("room").value,
    title: document.getElementById("title").value,
    start: document.getElementById("start").value,
    end: document.getElementById("end").value,
  };
  const res = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  const message = document.getElementById("message");
  message.textContent = res.ok ? "Réservation enregistrée" : data.error;
  message.className = res.ok
    ? "message message--success"
    : "message message--error";
  loadBookings();
}

document.getElementById("booking-form").addEventListener("submit", book);
document.getElementById("q").addEventListener("input", search);

loadRooms();
loadBookings();
