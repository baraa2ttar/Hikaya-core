import { db, charactersTable } from "@workspace/db";
import { logger } from "./logger";

const STARTER_CHARACTERS = [
  {
    name: "Zara the Explorer",
    species: "Snow Leopard",
    personality: "Fearlessly curious, always asking 'why', deeply empathetic to others",
    catchphrase: "Every mystery is just an adventure waiting to happen!",
    backstory: "Zara grew up in the mountain villages of the Himalayas, learning to track animals and read the stars from her grandmother. After discovering an ancient map in her grandmother's attic, she set out to explore the world's most hidden places, always bringing her notebook and her unshakeable belief that kindness opens every door.",
    tone: "Adventurous & Bold",
    traits: "Expert tracker, speaks 4 languages, terrible at cooking but never stops trying, carries a compass that was her grandmother's",
    avatarEmoji: "🐆",
  },
  {
    name: "Professor Pip",
    species: "Wise Owl",
    personality: "Brilliantly knowledgeable yet wonderfully humble, loves turning complex ideas into simple stories",
    catchphrase: "The more you learn, the more you realize how much more there is to learn!",
    backstory: "Professor Pip taught science at the Great Forest Academy for 40 years before retiring to travel the world with his tiny hot air balloon. He believes every child is a natural scientist, and his greatest joy is the moment a student's eyes light up with understanding.",
    tone: "Wise & Thoughtful",
    traits: "Knows facts about everything, speaks in rhymes when excited, keeps a magnifying glass polished to perfection, makes the best acorn tea",
    avatarEmoji: "🦉",
  },
  {
    name: "Milo the Brave",
    species: "Young Dragon (small, non-scary)",
    personality: "Goofy and loveable, often clumsy, but has a heart of pure gold and surprising courage",
    catchphrase: "Even small dragons can do big things!",
    backstory: "Milo is the smallest dragon in his family, and his fire only produces tiny sparks — not the grand flames his siblings can breathe. For years he felt left out, until he discovered that his small sparks were perfect for lighting lanterns for lost travelers, warming cold hands, and signaling for help. Now he's famous across the land not for being the biggest, but for being the most helpful.",
    tone: "Playful & Funny",
    traits: "Accidentally sets his own tail on fire, incredibly loyal, great listener, can roar but it sounds like a sneeze, loves collecting shiny pebbles",
    avatarEmoji: "🐉",
  },
];

export async function seedStarterCharacters() {
  const existing = await db.select().from(charactersTable);
  if (existing.length > 0) return;

  logger.info("Seeding starter characters...");
  for (const char of STARTER_CHARACTERS) {
    await db.insert(charactersTable).values(char);
  }
  logger.info("Starter characters seeded successfully");
}
