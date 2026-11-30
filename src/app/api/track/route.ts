import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const trackSchema = z.object({
  type: z.enum([
    "BUSINESS_VIEW",
    "BUSINESS_WHATSAPP",
    "BUSINESS_INSTAGRAM",
    "BANNER_VIEW",
    "BANNER_CLICK",
    "JOB_VIEW",
    "RESUME_VIEW",
  ]),
  id: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = trackSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { type, id } = parsed.data;

    switch (type) {
      case "BUSINESS_VIEW":
        await prisma.business.update({
          where: { id },
          data: { viewsCount: { increment: 1 } },
        });
        break;
      case "BUSINESS_WHATSAPP":
        await prisma.business.update({
          where: { id },
          data: { whatsappClicks: { increment: 1 } },
        });
        break;
      case "BUSINESS_INSTAGRAM":
        await prisma.business.update({
          where: { id },
          data: { instagramClicks: { increment: 1 } },
        });
        break;
      case "BANNER_VIEW":
        await prisma.promoBanner.update({
          where: { id },
          data: { viewsCount: { increment: 1 } },
        });
        break;
      case "BANNER_CLICK":
        await prisma.promoBanner.update({
          where: { id },
          data: { clicksCount: { increment: 1 } },
        });
        break;
      case "JOB_VIEW":
        await prisma.job.update({
          where: { id },
          data: { viewsCount: { increment: 1 } },
        });
        break;
      case "RESUME_VIEW":
        await prisma.resume.update({
          where: { id },
          data: { viewsCount: { increment: 1 } },
        });
        break;
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
