import { headers } from "next/headers";
import { apiGet } from "@/lib/api";
import type { AdminGameDTO } from "@tgs/shared";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminGames } from "@/components/AdminGames";
import { PageShell, CenteredMessage } from "@/components/ui";

// Server-rendered gate: the backend's session is verified here, on the
// server, before any admin markup or data exists. An unauthenticated
// request gets back HTML containing only the login form — <AdminGames> is
// never invoked and no game data is ever fetched or serialized into the
// response. There is no client-side flag to bypass, because the decision is
// made before any admin content is built. The backend independently
// re-checks the session on every /api/admin/* call too (see apps/api/src/
// routes/admin.ts), so this page's judgment is never the only thing
// standing between an unauthenticated request and admin data.
export default async function AdminPage() {
  const cookieHeader = (await headers()).get("cookie") ?? undefined;

  const { authenticated } = await apiGet<{ authenticated: boolean }>("/api/admin/session", cookieHeader);

  if (!authenticated) {
    return (
      <CenteredMessage>
        <AdminLogin />
      </CenteredMessage>
    );
  }

  const games = await apiGet<AdminGameDTO[]>("/api/admin/games", cookieHeader);

  return (
    <PageShell>
      <AdminGames initialGames={games} />
    </PageShell>
  );
}
