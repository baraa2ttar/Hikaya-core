import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, episodesTable, charactersTable } from "@workspace/db";
import OpenAI from "openai";
import {
  CreateEpisodeBody,
  GetEpisodeParams,
  DeleteEpisodeParams,
  GetEpisodeResponse,
  ListEpisodesResponse,
} from "@workspace/api-zod";

const openaiClient = new OpenAI({ apiKey: process.env["OPENAI_API_KEY"] });

const router: IRouter = Router();

router.get("/episodes", async (req, res): Promise<void> => {
  const characterId = req.query["characterId"];
  let rows;
  if (characterId) {
    const id = parseInt(String(characterId), 10);
    rows = await db
      .select()
      .from(episodesTable)
      .where(eq(episodesTable.characterId, id))
      .orderBy(desc(episodesTable.createdAt));
  } else {
    rows = await db
      .select()
      .from(episodesTable)
      .orderBy(desc(episodesTable.createdAt));
  }
  res.json(ListEpisodesResponse.parse(rows));
});

router.post("/episodes", async (req, res): Promise<void> => {
  const parsed = CreateEpisodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { characterId, moral, customTheme } = parsed.data;

  const [character] = await db
    .select()
    .from(charactersTable)
    .where(eq(charactersTable.id, characterId));

  if (!character) {
    res.status(404).json({ error: "Character not found" });
    return;
  }

  const existing = await db
    .select()
    .from(episodesTable)
    .where(eq(episodesTable.characterId, characterId));
  const episodeNumber = existing.length + 1;

  const systemPrompt = `You are a master children's storyteller creating educational scripts for a children's animated show called "HikayaCore". Your stories are warm, engaging, age-appropriate (4-8 years), and weave in the chosen moral lesson naturally — never preachy or lecture-like.

Character Profile:
- Name: ${character.name}
- Species: ${character.species}
- Personality: ${character.personality}
- Tone: ${character.tone}
- Key Traits: ${character.traits}
- Catchphrase: ${character.catchphrase ?? "none"}
- Backstory: ${character.backstory}

Story Guidelines:
- Episode number ${episodeNumber} in the ${character.name} series
- Write in a lively, engaging script format with scene descriptions in [brackets]
- Include dialogue that feels natural and fun for children
- The story should have a clear beginning, middle, and end
- Naturally demonstrate the moral through the character's journey — don't state it explicitly until the very end
- Include at least one fun challenge or problem for ${character.name} to solve
- Keep it 600-900 words
- End with ${character.name}'s catchphrase if they have one`;

  const userPrompt = `Write Episode ${episodeNumber} of ${character.name}'s adventures.

Moral to explore: "${moral}"${customTheme ? `\nCustom theme/setting: ${customTheme}` : ""}

Generate:
1. An exciting episode title (one line, starting with "Title: ")
2. The full episode script`;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullScript = "";
  let title = `${character.name} and the Lesson of ${moral}`;

  try {
    const stream = await openaiClient.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 2048,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullScript += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    const titleMatch = fullScript.match(/^Title:\s*(.+)/m);
    if (titleMatch?.[1]) {
      title = titleMatch[1].trim();
    }

    const [saved] = await db
      .insert(episodesTable)
      .values({
        characterId,
        characterName: character.name,
        title,
        moral,
        script: fullScript,
        episodeNumber,
      })
      .returning();

    res.write(`data: ${JSON.stringify({ done: true, episodeId: saved!.id })}\n\n`);
  } catch (err) {
    req.log.error({ err }, "Episode generation failed");
    res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
  }

  res.end();
});

router.get("/episodes/:id", async (req, res): Promise<void> => {
  const params = GetEpisodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select()
    .from(episodesTable)
    .where(eq(episodesTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Episode not found" });
    return;
  }
  res.json(GetEpisodeResponse.parse(row));
});

router.delete("/episodes/:id", async (req, res): Promise<void> => {
  const params = DeleteEpisodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .delete(episodesTable)
    .where(eq(episodesTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Episode not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
