// ABOUTME: Protocol reading and parsing utilities
// ABOUTME: Reads markdown files with frontmatter, converts to HTML

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import gfm from "remark-gfm";

const protocolsDirectory = path.join(process.cwd(), "content/protocols");

export interface Protocol {
  slug: string;
  title: string;
  category: string;
  protocolNumber: string;
  frequency: string;
  content: string;
}

export interface ProtocolMeta {
  slug: string;
  title: string;
  category: string;
  protocolNumber: string;
  frequency: string;
}

export const CATEGORIES: Record<string, string> = {
  arrival: "הגעת דגים",
  feeding: "האכלה",
  "water-quality-quarantine": "איכות מים - קרנטינה",
  "water-quality-fattening": "איכות מים - פיטום",
  treatments: "טיפולים",
  "pool-procedures": "פרוצדורות בריכות",
  monitoring: "מעקב דגים",
  "tank-procedures": "פרוצדורות מיכלים",
  transfers: "העברות",
  lab: "מעבדה",
};

export function getAllProtocols(): ProtocolMeta[] {
  if (!fs.existsSync(protocolsDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(protocolsDirectory);
  const protocols = fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, "");
      const fullPath = path.join(protocolsDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data } = matter(fileContents);

      return {
        slug,
        title: data.title || slug,
        category: data.category || "uncategorized",
        protocolNumber: data.protocolNumber || "",
        frequency: data.frequency || "",
      };
    });

  return protocols.sort((a, b) => a.title.localeCompare(b.title, "he"));
}

export function getProtocolsByCategory(): Record<string, ProtocolMeta[]> {
  const protocols = getAllProtocols();
  const byCategory: Record<string, ProtocolMeta[]> = {};

  for (const protocol of protocols) {
    const category = protocol.category;
    if (!byCategory[category]) {
      byCategory[category] = [];
    }
    byCategory[category].push(protocol);
  }

  return byCategory;
}

export async function getProtocol(slug: string): Promise<Protocol | null> {
  const fullPath = path.join(protocolsDirectory, `${slug}.md`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  // Convert markdown to HTML with GFM support (tables, checkboxes)
  const processedContent = await remark().use(gfm).use(html).process(content);

  // Transform checkbox HTML to interactive checkboxes
  let htmlContent = processedContent.toString();
  htmlContent = htmlContent.replace(
    /<li>\s*<input[^>]*type="checkbox"[^>]*disabled[^>]*>\s*/g,
    '<li class="checklist-item"><input type="checkbox"> '
  );

  return {
    slug,
    title: data.title || slug,
    category: data.category || "uncategorized",
    protocolNumber: data.protocolNumber || "",
    frequency: data.frequency || "",
    content: htmlContent,
  };
}

export function getAllProtocolSlugs(): string[] {
  if (!fs.existsSync(protocolsDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(protocolsDirectory);
  return fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => fileName.replace(/\.md$/, ""));
}
