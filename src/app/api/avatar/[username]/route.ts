import { getMinecraftAvatar } from "@/services/avatar.service";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ username: string }>;
  }
) {
  try {
    const { username } = await params;

    const result = await getMinecraftAvatar(username);

    return NextResponse.redirect(result.publicUrl);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to get avatar",
      },
      {
        status: 500,
      }
    );
  }
}