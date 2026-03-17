// api route: POST /api/imessage
// executes applescript to send a message to the cfb pickem group chat
// only works locally on mac — not intended for production

import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";

const execAsync = promisify(exec);

// path to the imessage shell script
const SCRIPT_PATH = path.join(process.cwd(), "scripts", "imessage.sh");

// POST /api/imessage — send a message to the group chat
// body: { message }
export async function POST(request) {
  // only allow in local/dev environment
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "iMessage only available in local dev" },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { message } = body ?? {};

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  // sanitize message — remove double quotes to prevent applescript injection
  const safe = message.replace(/"/g, "'");

  try {
    const { stdout, stderr } = await execAsync(`bash "${SCRIPT_PATH}" "${safe}"`);
    return NextResponse.json({
      success: true,
      output: stdout?.trim() ?? null,
      error: stderr?.trim() ?? null,
    });
  } catch (err) {
    console.error("iMessage send failed:", err?.message);
    return NextResponse.json(
      { error: "Failed to send message", detail: err?.message },
      { status: 500 }
    );
  }
}
