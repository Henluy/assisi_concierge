import { NextRequest, NextResponse } from "next/server";
import { storeKnowledge } from "@/lib/embeddings";
import { requireMerchantOwner } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";

const MAX_CONTENT_LENGTH = 8000;

export const POST = withApiHandler(
  "merchants.knowledge.POST",
  async (req: NextRequest) => {
    const body = await req.json();
    const { content, type, merchantId, metadata } = body as {
      content?: string;
      type?: string;
      merchantId?: string;
      metadata?: Record<string, unknown>;
    };

    if (!content || !merchantId) {
      return NextResponse.json(
        { error: "Missing content or merchantId" },
        { status: 400 },
      );
    }
    if (content.length > MAX_CONTENT_LENGTH) {
      return NextResponse.json({ error: "Content too long" }, { status: 413 });
    }

    const auth = await requireMerchantOwner(merchantId);
    if (!auth.ok) return auth.response;

    const knowledgeMetadata = {
      ...(metadata || {}),
      source: "merchant_upload",
      merchantId,
      type: type || "general",
      updatedAt: new Date().toISOString(),
      isMerchantKnowledge: true,
    };

    await storeKnowledge(content, knowledgeMetadata);

    return NextResponse.json({
      ok: true,
      message: "Conoscenza presa in carico e indicizzata correttamente.",
    });
  },
);
