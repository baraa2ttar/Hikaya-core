import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, charactersTable } from "@workspace/db";
import {
  CreateCharacterBody,
  UpdateCharacterBody,
  GetCharacterParams,
  UpdateCharacterParams,
  DeleteCharacterParams,
  GetCharacterResponse,
  ListCharactersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/characters", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(charactersTable)
    .orderBy(charactersTable.createdAt);
  res.json(ListCharactersResponse.parse(rows));
});

router.post("/characters", async (req, res): Promise<void> => {
  const parsed = CreateCharacterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const data = {
    ...parsed.data,
    avatarEmoji: parsed.data.avatarEmoji ?? "🌟",
  };
  const [row] = await db.insert(charactersTable).values(data).returning();
  res.status(201).json(GetCharacterResponse.parse(row));
});

router.get("/characters/:id", async (req, res): Promise<void> => {
  const params = GetCharacterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select()
    .from(charactersTable)
    .where(eq(charactersTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Character not found" });
    return;
  }
  res.json(GetCharacterResponse.parse(row));
});

router.patch("/characters/:id", async (req, res): Promise<void> => {
  const params = UpdateCharacterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCharacterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .update(charactersTable)
    .set(parsed.data)
    .where(eq(charactersTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Character not found" });
    return;
  }
  res.json(GetCharacterResponse.parse(row));
});

router.delete("/characters/:id", async (req, res): Promise<void> => {
  const params = DeleteCharacterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .delete(charactersTable)
    .where(eq(charactersTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Character not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
