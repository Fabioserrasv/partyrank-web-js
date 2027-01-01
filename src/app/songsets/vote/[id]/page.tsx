import { VoteClientPage } from './clientPage';
import { getServerSession } from 'next-auth';
import { options } from '@/app/api/auth/[...nextauth]/options';
import { redirect } from 'next/navigation';
import { checkIsAllowed, handleGetSongSet } from '@/handlers/songset.handlers';
import { getScoreSuggestions } from '@/actions/score.actions';
import { canSuggestTime } from '@/lib/utils';
import './vote.scss';

type VotePageProps = {
  params: Promise<{
    // Id público do set
    id: string;
  }>
}

export default async function Vote({ params }: VotePageProps) {
  const { id } = await params;
  const session = await getServerSession(options);
  const set = await handleGetSongSet(id);
  if (session == null) redirect("/songsets");
  if (set == null) redirect("/songsets?error=not_allowed");

  const allowed = await checkIsAllowed(id);

  if (!allowed) {
    redirect("/songsets?error=not_allowed");
  }

  if(set.songs.length == 0) {
    if(set.user?.id == session.user.id) {
      redirect("/songsets/create/" + id);
    }
    redirect("/songsets?error=no_songs_in_set");
  }

  const suggestions = await getScoreSuggestions(set);

  return (
    <div className="pageserv">
      <VoteClientPage
        user={session.user}
        set={set}
        canSuggestTime={canSuggestTime(set, session.user.id)}
        suggestions={suggestions}
      />
    </div>
  )
}