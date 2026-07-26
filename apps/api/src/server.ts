import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { calendarRouter } from "./routes/calendar";
import { gamesRouter } from "./routes/games";
import { eventsRouter } from "./routes/events";
import { bookingsRouter } from "./routes/bookings";
import { organiseRouter } from "./routes/organise";
import { adminRouter } from "./routes/admin";
import { webhooksRouter } from "./routes/webhooks";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/calendar", calendarRouter);
app.use("/api", gamesRouter); // GET /api/games
app.use("/api/events", eventsRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/organise", organiseRouter);
app.use("/api/admin", adminRouter);
app.use("/api/webhooks", webhooksRouter);

const port = Number(process.env.API_PORT ?? 4000);
app.listen(port, () => {
  console.log(`[api] listening on http://localhost:${port}`);
});
