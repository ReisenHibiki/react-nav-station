import {NextRequest, NextResponse} from "next/server";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  console.log(file.name)

  return NextResponse.json({ message: "File uploaded successfully" });
}