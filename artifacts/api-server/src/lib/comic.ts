import { randomUUID } from "node:crypto";
import { GetCrewResponse } from "@workspace/api-zod";

export type Crew = ReturnType<typeof GetCrewResponse.parse>;
export type Member = Crew["members"][number];
export type Panel = Crew["panels"][number];
export type CrewData = Pick<Crew, "members" | "panels">;
export const today = () => new Date().toISOString().slice(0, 10);

// Specific phrases precede broad keywords: "walk pup" is pet, not workout.
export function classify(text: string): Panel["category"] {
  const rules: [Panel["category"], RegExp][] = [
    ["pet", /\b(dog|cat|vet|puppy|pup|kitten|pet)\b/i],
    ["cooking", /\b(cook\w*|bak\w*|breakfast|dinner|kitchen|pancakes?)\b/i],
    ["workout", /\b(gym|run\w*|yoga|lift\w*|walk\w*|hik\w*|workout|leg day)\b/i],
    ["eating", /\b(lunch|coffee|pizza|brunch|snack|eat\w*)\b/i],
    ["commute", /\b(driv\w*|train|bus|traffic|flight|car|commut\w*)\b/i],
    ["work", /\b(office|meeting|cod\w*|study|studying|email|zoom|work)\b/i],
    ["party", /\b(party|drinks|karaoke|concert|date|movie|danc\w*)\b/i],
    ["chores", /\b(clean\w*|laundry|groceries|dishes|errands)\b/i],
    ["creative", /\b(paint\w*|read\w*|music|writ\w*|game|gaming)\b/i],
    ["sleep", /\b(sleep\w*|nap|rest|bed|tired|snooz\w*)\b/i],
  ];
  return rules.find(([, re]) => re.test(text))?.[0] ?? "default";
}

export function makePanel(memberId: string, input: string, time = "", date = today()): Panel {
  const prefix = input.match(/^\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM)?)\s*[-–—]\s*(.+)$/i);
  const text = (prefix?.[2] ?? input).trim();
  return {
    id: randomUUID(), memberId, text, time: time || prefix?.[1]?.trim() || "",
    date, category: classify(text), status: "planned", excuse: "", reactions: [], comments: [],
  };
}

export const demoMembers: Member[] = [
  { id: "demo-sarah", name: "Sarah", avatar: { skinTone: "#EDB98A", hairStyle: "long", hairColor: "#633B28", accessory: "none", outfitColor: "#ED8B79" } },
  { id: "demo-alex", name: "Alex", avatar: { skinTone: "#D08B5B", hairStyle: "curly", hairColor: "#2C2421", accessory: "glasses", outfitColor: "#94B9A1" } },
  { id: "demo-ben", name: "Ben", avatar: { skinTone: "#F3D2B3", hairStyle: "short", hairColor: "#694A31", accessory: "none", outfitColor: "#9BA7D4" } },
  { id: "demo-chloe", name: "Chloe", avatar: { skinTone: "#AE7454", hairStyle: "bun", hairColor: "#33251F", accessory: "glasses", outfitColor: "#D6A0BB" } },
];

export function demoPanels(): Panel[] {
  const plans = [
    ["Morning yoga", "Pancake breakfast", "Deep work coding", "Friday karaoke party"],
    ["Morning coffee", "Stuck in traffic", "Team meeting", "Walk the dog"],
    ["Leg day workout", "Pizza lunch", "Read a good book", "Laundry mountain"],
    ["Walk pup in the park", "Paint something lovely", "Dinner with the crew", "An early night in bed"],
  ];
  const times = ["7:30 AM", "9:00 AM", "1:00 PM", "6:30 PM"];
  return demoMembers.flatMap((member, m) => plans[m]!.map((text, n) => {
    const panel = makePanel(member.id, text, times[n]);
    panel.status = n < 2 ? "completed" : "planned";
    if ((m === 2 && n === 0) || (m === 1 && n === 2)) {
      panel.status = "excuse_fail";
      panel.excuse = m === 2 ? "Snoozed 4 times. My bed had other plans." : "A meeting that should've been an email.";
    }
    if (n < 2) {
      panel.reactions = [
        { memberId: demoMembers[(m + 1) % 4]!.id, stamp: m === 2 ? "RIP" : n === 1 ? "YUM!" : "HYPE" },
        { memberId: demoMembers[(m + 2) % 4]!.id, stamp: n === 1 ? "YUM!" : "ICONIC" },
      ];
    }
    if ((m === 0 && n === 1) || (m === 2 && n === 0) || (m === 3 && n === 0)) {
      panel.comments.push({ id: randomUUID(), memberId: demoMembers[(m + 1) % 4]!.id, text: m === 0 ? "Don't go bacon my heart!" : m === 2 ? "Guess you're running out of time." : "That's a paws-itively great start!", createdAt: new Date().toISOString() });
    }
    return panel;
  }));
}
