import { Router, type IRouter } from "express";
import { ListMoralsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const MORALS = [
  { id: "honesty", label: "Honesty", description: "Always tell the truth, even when it's hard", category: "Character" },
  { id: "kindness", label: "Kindness", description: "Be kind and caring to others around you", category: "Character" },
  { id: "courage", label: "Courage", description: "Be brave and face your fears", category: "Character" },
  { id: "friendship", label: "Friendship", description: "True friends support each other through everything", category: "Relationships" },
  { id: "empathy", label: "Empathy", description: "Understand and share the feelings of others", category: "Relationships" },
  { id: "teamwork", label: "Teamwork", description: "We can achieve more together than alone", category: "Relationships" },
  { id: "perseverance", label: "Perseverance", description: "Never give up, even when things get tough", category: "Growth" },
  { id: "responsibility", label: "Responsibility", description: "Take ownership of your actions and their consequences", category: "Growth" },
  { id: "curiosity", label: "Curiosity", description: "Ask questions and explore the world around you", category: "Learning" },
  { id: "creativity", label: "Creativity", description: "Use your imagination to solve problems in new ways", category: "Learning" },
  { id: "respect", label: "Respect", description: "Treat everyone and everything with dignity and care", category: "Character" },
  { id: "gratitude", label: "Gratitude", description: "Be thankful for what you have and the people in your life", category: "Character" },
  { id: "inclusion", label: "Inclusion", description: "Welcome and include everyone, celebrate differences", category: "Relationships" },
  { id: "environment", label: "Caring for Nature", description: "Protect and cherish the natural world", category: "World" },
  { id: "sharing", label: "Sharing", description: "Generosity makes the world a better place", category: "Character" },
  { id: "patience", label: "Patience", description: "Good things take time — learn to wait and trust the process", category: "Growth" },
];

router.get("/morals", async (_req, res): Promise<void> => {
  res.json(ListMoralsResponse.parse(MORALS));
});

export default router;
