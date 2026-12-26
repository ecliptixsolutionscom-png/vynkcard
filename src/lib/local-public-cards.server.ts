import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PublicCardRow } from "@/lib/card.functions";
import { ROUTE_SEED_CARDS } from "@/lib/sample-cards";

const sampleCards: Record<string, PublicCardRow> = Object.fromEntries(
  ROUTE_SEED_CARDS.map((card) => [
    card.slug,
    { slug: card.slug, title: card.name, status: "published", config: card.config },
  ]),
);

function readStore(): Record<string, PublicCardRow> {
  try {
    const file = join(process.cwd(), ".local-cards", "cards.json");
    return existsSync(file)
      ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, PublicCardRow>)
      : {};
  } catch {
    return {};
  }
}

function writeStore(cards: Record<string, PublicCardRow>) {
  const directory = join(process.cwd(), ".local-cards");
  if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "cards.json"), JSON.stringify(cards, null, 2), "utf8");
}

export async function saveLocalPublicCard(card: PublicCardRow) {
  const cards = readStore();
  cards[card.slug] = card;
  writeStore(cards);
  return card;
}

export async function getLocalPublicCard(slug: string) {
  const cards = readStore();
  return cards[slug] ?? sampleCards[slug] ?? null;
}

export async function claimLocalPublicCard(slug: string, userId: string) {
  const cards = readStore();
  const card = cards[slug];
  if (!card || (card.userId && card.userId !== userId)) return false;
  cards[slug] = { ...card, userId };
  writeStore(cards);
  return true;
}

export async function getLocalCardsForUser(userId: string) {
  return Object.values(readStore()).filter((card) => card.userId === userId);
}

export async function updateLocalCardDetails(
  slug: string,
  userId: string,
  details: { name: string; description: string; email: string; phone: string; website: string },
) {
  const cards = readStore();
  const card = cards[slug];
  if (!card || card.userId !== userId) return false;
  cards[slug] = {
    ...card,
    title: details.name,
    config: {
      ...card.config,
      business: { ...card.config.business, ...details },
    },
  };
  writeStore(cards);
  return true;
}

/**
 * Delete a card by slug, but ONLY if it belongs to the given userId.
 * Returns true when deleted, false when not found or ownership mismatch.
 * Never deletes a card owned by a different user.
 */
export async function deleteLocalCardForUser(slug: string, userId: string): Promise<boolean> {
  const cards = readStore();
  const card = cards[slug];
  // Card must exist AND belong to this user
  if (!card || card.userId !== userId) return false;
  delete cards[slug];
  writeStore(cards);
  return true;
}

/**
 * Check whether a slug is available in the local JSON store.
 * Returns true when the slug is NOT yet taken.
 * Used by createCardWithSlugFn to enforce uniqueness before writing.
 */
export async function checkLocalSlugAvailable(slug: string): Promise<boolean> {
  const cards = readStore();
  // Also check seed/sample cards so users can't publish over demo cards
  return !cards[slug] && !sampleCards[slug];
}
