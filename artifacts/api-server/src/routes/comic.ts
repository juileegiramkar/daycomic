import { Router, type IRouter, type Request, type Response } from "express";
import { randomInt, randomUUID } from "node:crypto";
import { db, crewsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  GetCrewResponse, CreateCrewBody, JoinCrewBody, AddPanelBody, UpdatePanelBody,
  ReactToPanelBody, AddCommentBody, GetCrewParams, JoinCrewParams, AddPanelParams,
  UpdatePanelParams, ReactToPanelParams, AddCommentParams,
  AddPanelResponse, UpdatePanelResponse, ReactToPanelResponse, AddCommentResponse,
} from "@workspace/api-zod";
import { type CrewData, type Crew, type Panel, demoMembers, demoPanels, makePanel, today } from "../lib/comic";

const router: IRouter = Router();
class InputError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
const assertName = (name: string) => {
  if (!name.trim()) throw new InputError("Please enter a name.");
};
function validateAvatar(avatar: { skinTone: string; hairColor: string; outfitColor: string }) {
  for (const color of [avatar.skinTone, avatar.hairColor, avatar.outfitColor]) {
    if (!/^#[0-9a-f]{6}$/i.test(color)) throw new InputError("Choose valid avatar colors.");
  }
}
function shape(row: typeof crewsTable.$inferSelect): Crew {
  const data = row.data as CrewData;
  const panels = data.panels.filter(panel => panel.date === today());
  return GetCrewResponse.parse({
    code: row.code, name: row.name, isDemo: row.isDemo, date: today(), members: data.members, panels,
    summary: { total: panels.length, completed: panels.filter(p => p.status === "completed").length,
      twists: panels.filter(p => p.status === "excuse_fail").length,
      comments: panels.reduce((sum, p) => sum + p.comments.length, 0) },
  });
}
async function ensureDemo() {
  await db.insert(crewsTable).values({
    code: "COZY", name: "The Cozy Crew", isDemo: true,
    data: { members: demoMembers, panels: demoPanels() },
  }).onConflictDoNothing();
  await db.transaction(async tx => {
    const [row] = await tx.select().from(crewsTable).where(eq(crewsTable.code, "COZY")).for("update");
    const data = row!.data as CrewData;
    if (!data.panels.some(p => p.date === today())) {
      data.panels.push(...demoPanels());
      await tx.update(crewsTable).set({ data }).where(eq(crewsTable.code, "COZY"));
    }
  });
}
async function getCrew(code: string) {
  if (code.toUpperCase() === "COZY") await ensureDemo();
  const [row] = await db.select().from(crewsTable).where(eq(crewsTable.code, code.toUpperCase()));
  if (!row) throw new InputError("That crew doesn't exist. Check the four-letter code.", 404);
  return shape(row);
}
function route(handler: (req: Request, res: Response) => Promise<void>) {
  return async (req: Request, res: Response): Promise<void> => {
    try { await handler(req, res); }
    catch (error) {
      if (error instanceof InputError) { res.status(error.status).json({ error: error.message }); return; }
      if (error instanceof Error && error.name === "ZodError") { res.status(400).json({ error: "Please check the information you entered." }); return; }
      req.log.error({ err: error }, "Comic request failed");
      res.status(500).json({ error: "Couldn't save this chapter. Please try again." });
    }
  };
}
router.get("/demo", route(async (_req, res) => { res.json(await getCrew("COZY")); }));
router.get("/crews/:code", route(async (req, res) => {
  const { code } = GetCrewParams.parse(req.params);
  res.json(await getCrew(code));
}));
router.post("/crews", route(async (req, res) => {
  const input = CreateCrewBody.parse(req.body);
  assertName(input.name); assertName(input.member.name); validateAvatar(input.member.avatar);
  const member = { ...input.member, name: input.member.name.trim(), id: randomUUID() };
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = Array.from({ length: 4 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[randomInt(26)]).join("");
    if (code === "COZY") continue;
    const inserted = await db.insert(crewsTable).values({
      code, name: input.name.trim(), data: { members: [member], panels: [] },
    }).onConflictDoNothing().returning({ code: crewsTable.code });
    if (inserted.length) { res.status(201).json({ code, memberId: member.id }); return; }
  }
  throw new InputError("Couldn't find a room code. Try again.", 503);
}));
router.post("/crews/:code/members", route(async (req, res) => {
  const { code: rawCode } = JoinCrewParams.parse(req.params);
  const code = rawCode.toUpperCase();
  const input = JoinCrewBody.parse(req.body);
  assertName(input.name); validateAvatar(input.avatar);
  const member = { ...input, name: input.name.trim(), id: randomUUID() };
  await db.transaction(async tx => {
    const [row] = await tx.select().from(crewsTable).where(eq(crewsTable.code, code)).for("update");
    if (!row) throw new InputError("Crew not found. Check your room code.", 404);
    const data = row.data as CrewData;
    if (data.members.length >= 4) throw new InputError("This crew is full. Switch to an existing member or create your own crew.", 409);
    data.members.push(member);
    await tx.update(crewsTable).set({ data }).where(eq(crewsTable.code, code));
  });
  res.status(201).json({ code, memberId: member.id });
}));
router.post("/crews/:code/panels", route(async (req, res) => {
  const { code: rawCode } = AddPanelParams.parse(req.params);
  const code = rawCode.toUpperCase();
  const input = AddPanelBody.parse(req.body);
  if (!input.text.trim()) throw new InputError("Give your panel a little story.");
  const date = new Date(input.date + "T12:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== input.date) throw new InputError("Choose a valid date.");
  const panel = makePanel(input.memberId, input.text, input.time, input.date);
  await db.transaction(async tx => {
    const [row] = await tx.select().from(crewsTable).where(eq(crewsTable.code, code)).for("update");
    if (!row) throw new InputError("Crew not found.", 404);
    const data = row.data as CrewData;
    if (!data.members.some(m => m.id === input.memberId)) throw new InputError("Choose a crew member first.", 403);
    data.panels.push(panel);
    await tx.update(crewsTable).set({ data }).where(eq(crewsTable.code, code));
  });
  res.status(201).json(AddPanelResponse.parse(panel));
}));
async function changePanel(id: string, memberId: string, edit: (panel: Panel, data: CrewData) => void): Promise<Panel> {
  // Locate by JSON containment; lock the room before editing so simultaneous
  // comments, reactions and status changes cannot overwrite each other.
  const [candidate] = await db.select({ code: crewsTable.code }).from(crewsTable)
    .where(sql`${crewsTable.data}->'panels' @> ${JSON.stringify([{ id }])}::jsonb`).limit(1);
  if (!candidate) throw new InputError("Panel not found.", 404);
  return db.transaction(async tx => {
    const [row] = await tx.select().from(crewsTable).where(eq(crewsTable.code, candidate.code)).for("update");
    const data = row!.data as CrewData;
    if (!data.members.some(m => m.id === memberId)) throw new InputError("Choose a member of this crew first.", 403);
    const panel = data.panels.find(p => p.id === id)!;
    edit(panel, data);
    await tx.update(crewsTable).set({ data }).where(eq(crewsTable.code, candidate.code));
    return panel;
  });
}
router.patch("/panels/:id", route(async (req, res) => {
  const { id } = UpdatePanelParams.parse(req.params);
  const input = UpdatePanelBody.parse(req.body);
  const panel = await changePanel(id, input.memberId, panel => {
    if (panel.memberId !== input.memberId) throw new InputError("Only the panel's owner can change their story.", 403);
    if (input.status === "excuse_fail" && !input.excuse?.trim()) throw new InputError("Tell us the plot twist first.");
    panel.status = input.status;
    panel.excuse = input.status === "excuse_fail" ? input.excuse! : "";
  });
  res.json(UpdatePanelResponse.parse(panel));
}));
router.post("/panels/:id/reactions", route(async (req, res) => {
  const { id } = ReactToPanelParams.parse(req.params);
  const input = ReactToPanelBody.parse(req.body);
  const panel = await changePanel(id, input.memberId, panel => {
    const existing = panel.reactions.findIndex(r => r.memberId === input.memberId && r.stamp === input.stamp);
    if (existing >= 0) panel.reactions.splice(existing, 1);
    else panel.reactions.push(input);
  });
  res.json(ReactToPanelResponse.parse(panel));
}));
router.post("/panels/:id/comments", route(async (req, res) => {
  const { id } = AddCommentParams.parse(req.params);
  const input = AddCommentBody.parse(req.body);
  if (!input.text.trim()) throw new InputError("Write a little banter first.");
  const panel = await changePanel(id, input.memberId, panel => {
    panel.comments.push({ id: randomUUID(), memberId: input.memberId, text: input.text.trim(), createdAt: new Date().toISOString() });
  });
  res.status(201).json(AddCommentResponse.parse(panel));
}));
export default router;
