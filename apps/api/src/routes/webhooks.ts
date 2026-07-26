import { Router } from "express";
import { prisma } from "../db";
import { sumupConfigured } from "../sumup";

export const webhooksRouter = Router();

// SumUp calls this once a hosted checkout completes. This is the ONLY place
// a signup should be marked PAID_ONLINE from a real integration — never trust
// the browser's return-URL redirect alone, since it can be skipped or replayed
// by the customer. Wire up signature verification here once SumUp credentials
// exist (see ../sumup.ts for where the checkout_reference == manageToken is
// set, and SumUp's docs for the webhook signing-secret header to check).
webhooksRouter.post("/sumup", async (req, res) => {
  if (!sumupConfigured()) {
    res.status(501).json({ error: "SumUp is not configured" });
    return;
  }

  // TODO: verify the request signature against SUMUP_WEBHOOK_SECRET before
  // trusting anything in req.body.
  const manageToken = req.body?.checkout_reference as string | undefined;
  const status = req.body?.status as string | undefined;
  if (!manageToken || status !== "PAID") {
    res.json({ ok: true });
    return;
  }

  const signup = await prisma.signup.findUnique({ where: { manageToken } });
  if (signup && !signup.cancelled && signup.paymentStatus === "UNPAID") {
    await prisma.signup.update({ where: { id: signup.id }, data: { paymentStatus: "PAID_ONLINE" } });
  }

  res.json({ ok: true });
});
