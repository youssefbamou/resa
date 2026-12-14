const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const roomsRoutes = require("./routes/rooms.routes");
const bookingsRoutes = require("./routes/bookings.routes");

const app = express();

// Ne pas annoncer la technologie du serveur (en-tête X-Powered-By: Express)
app.disable("x-powered-by");

// En-têtes de sécurité, dont une Content-Security-Policy : le navigateur
// n'exécute que les scripts servis par l'application elle-même.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        // Sinon le navigateur force https, ce qui casse http://localhost
        upgradeInsecureRequests: null,
      },
    },
  }),
);

// CORS limité à l'origine de l'application (aucun autre site ne peut l'appeler)
app.use(cors({ origin: process.env.APP_ORIGIN || "http://localhost:3000" }));

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.use("/api/rooms", roomsRoutes);
app.use("/api/bookings", bookingsRoutes);

// Gestion des erreurs : le détail (message, pile d'appels) reste dans les logs
// du serveur et n'est jamais renvoyé au client.
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: "Corps de requête JSON invalide" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Erreur interne du serveur" });
});

module.exports = app;
