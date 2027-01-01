import { NextResponse } from 'next/server';
import { errorResponse, getSetId } from '@/lib/permissions';
import { Prisma } from '@prisma/client';
import { deleteSongSet, getSongSet, updateSongSet } from '@/actions/songset.actions';

export async function GET(req: Request) {
  const url = new URL(req.url)
  const publicId = url.pathname.slice(url.pathname.lastIndexOf('/') + 1);

  try {
    const sets = await getSongSet(await getSetId(publicId));
    
    return NextResponse.json(sets)
  } catch (error) {
    return NextResponse.json({
      message: "Song Set not found"
    })
  }
}

export async function PUT(req: Request, res: Response) {
  const set: SongSetPostData = await req.json();
  const publicId = req.url.slice(req.url.lastIndexOf('/') + 1);

  try {
    const newSet = await updateSongSet(set, await getSetId(publicId));

    return NextResponse.json({
      user: newSet
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return NextResponse.json({
          message: "Duplicated"
        })
      }
    }

    return errorResponse(error);
  }
}

export async function DELETE(req: Request) {
  const publicId = req.url.slice(req.url.lastIndexOf('/') + 1);

  try {
    await deleteSongSet(await getSetId(publicId));

    return NextResponse.json({})
  } catch (error) {
    return errorResponse(error);
  }
}