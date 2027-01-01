import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { getPendingInvites } from "@/actions/songset.actions";

// Convites pendentes do usuário logado, consultados pelo sino de notificações
export async function GET() {
  const session = await getServerSession(options);
  if (!session) {
    return NextResponse.json({ message: "Access denied" }, { status: 401 });
  }

  return NextResponse.json({ invites: await getPendingInvites(session.user.id) });
}
