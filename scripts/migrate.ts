// ABOUTME: Migration script to copy markdown files with frontmatter
// ABOUTME: Extracts title, protocol number, frequency from existing format

import { readdir, readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const SOURCE_DIR = "../farm-protocols/checklists";
const TARGET_DIR = "./content/protocols";

const CATEGORY_MAP: Record<string, string> = {
  "1-הגעת-דגים": "arrival",
  "2-האכלה": "feeding",
  "3-איכות-מים-קרנטינה": "water-quality-quarantine",
  "4-איכות-מים-פיטום": "water-quality-fattening",
  "5-טיפולים-קרנטינה": "treatments",
  "6-פרוצדורות-בריכות": "pool-procedures",
  "7-מעקב-דגים": "monitoring",
  "8-פרוצדורות-מיכלים": "tank-procedures",
  "9-העברות": "transfers",
  מעבדה: "lab",
};

function slugify(text: string): string {
  return text
    .replace(/\.md$/, "")
    .replace(/[־\-]/g, "-")
    .toLowerCase();
}

function parseProtocol(content: string): {
  title: string;
  protocolNumber: string;
  frequency: string;
  body: string;
} {
  const lines = content.split("\n");

  // First line is title (# Title)
  const titleLine = lines[0] || "";
  const title = titleLine.replace(/^#\s*/, "").trim();

  // Second line has protocol number and frequency
  // Format: **מספר פרוטוקול:** PRO.X.X.X | **תדירות:** frequency
  const metaLine = lines[1] || "";
  let protocolNumber = "";
  let frequency = "";

  const protoMatch = metaLine.match(/מספר פרוטוקול:\*?\*?\s*([A-Z0-9.]+)/);
  if (protoMatch) {
    protocolNumber = protoMatch[1];
  }

  const freqMatch = metaLine.match(/תדירות:\*?\*?\s*(.+?)(?:\s*\||$)/);
  if (freqMatch) {
    frequency = freqMatch[1].trim();
  }

  // Body is everything after line 2
  const body = lines.slice(2).join("\n").trim();

  return { title, protocolNumber, frequency, body };
}

async function migrate() {
  // Ensure target directory exists
  if (!existsSync(TARGET_DIR)) {
    await mkdir(TARGET_DIR, { recursive: true });
  }

  const dirs = await readdir(SOURCE_DIR);
  let count = 0;

  for (const dir of dirs) {
    if (dir.startsWith(".") || dir === "README.md") continue;

    const category = CATEGORY_MAP[dir] || "uncategorized";
    const dirPath = path.join(SOURCE_DIR, dir);

    try {
      const files = await readdir(dirPath);

      for (const file of files) {
        if (!file.endsWith(".md")) continue;

        const filePath = path.join(dirPath, file);
        const content = await readFile(filePath, "utf-8");
        const { title, protocolNumber, frequency, body } = parseProtocol(content);

        const slug = slugify(file);

        // Create frontmatter
        const frontmatter = `---
title: "${title}"
category: ${category}
protocolNumber: "${protocolNumber}"
frequency: "${frequency}"
---

`;

        const newContent = frontmatter + body;
        const targetPath = path.join(TARGET_DIR, `${slug}.md`);

        await writeFile(targetPath, newContent, "utf-8");
        console.log(`✓ ${slug}`);
        count++;
      }
    } catch (err) {
      // Directory might not exist or be a file
      continue;
    }
  }

  console.log(`\nMigrated ${count} protocols`);
}

migrate().catch(console.error);
