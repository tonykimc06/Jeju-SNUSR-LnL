import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInitialState, initialAdmins } from "@/lib/seed";

export type SharedState = ReturnType<typeof createInitialState>;

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "gyul-state.json");

export async function readSharedState(): Promise<SharedState> {
  try {
    const raw = await readFile(dataFile, "utf8");
    return { ...(JSON.parse(raw) as SharedState), admins: initialAdmins };
  } catch {
    const initialState = createInitialState();
    await writeSharedState(initialState);
    return initialState;
  }
}

export async function writeSharedState(state: SharedState) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify({ ...state, admins: initialAdmins }, null, 2));
}
