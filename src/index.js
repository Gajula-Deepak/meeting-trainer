const fs = require("fs");
const path = require("path");

function readNotesDir(notesDir) {
  const abs = path.resolve(notesDir);
  if (!fs.existsSync(abs)) {
    console.error(`Notes folder not found: ${abs}`);
    process.exit(1);
  }

  const files = fs.readdirSync(abs).filter((f) => f.endsWith(".txt") || f.endsWith(".md"));

  if (files.length === 0) {
    console.warn("No .txt or .md files found in notes/. Add some meeting notes first.");
  }

  return files.map((file) => {
    const fullPath = path.join(abs, file);
    const text = fs.readFileSync(fullPath, "utf-8");
    return { file, fullPath, text };
  });
}

// Very simple header parser: looks for lines like
// Project: XYZ, Role: Developer, Date: 2025-11-10
function parseHeader(rawText) {
  const lines = rawText.split("\n").map((l) => l.trim());
  let project = "General";
  let role = "All";
  let date = null;

  for (const line of lines.slice(0, 10)) {
    const lower = line.toLowerCase();

    if (lower.startsWith("project:")) {
      project = line.split(":")[1]?.trim() || project;
    }
    if (lower.startsWith("role:")) {
      role = line.split(":")[1]?.trim() || role;
    }
    if (lower.startsWith("date:")) {
      date = line.split(":")[1]?.trim() || date;
    }
  }

  return { project, role, date };
}

function splitSections(rawText) {
  return rawText
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function extractThemes(sections) {
  const stopwords = new Set([
    "the","a","an","and","or","of","to","in","on","for","is","are","with","by",
    "this","that","it","as","at","from","be","was","were","can","will","we",
    "you","they","their","our","your","also","into","about","what","how",
    "when","where","why","which","who","whom","than","then","there","here",
    "meeting","minutes","note","notes","agenda","discussion"
  ]);

  const fullText = sections.join(" ").toLowerCase();
  const tokens = fullText
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stopwords.has(t) && !/^\d+$/.test(t));

  const freq = {};
  for (const t of tokens) {
    freq[t] = (freq[t] || 0) + 1;
  }

  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([term]) => term);

  return sorted;
}

function extractStepsAndFaqs(sections) {
  const tutorials = [];
  const faqs = [];

  for (const sec of sections) {
    const lines = sec.split("\n").map((l) => l.trim());
    const header = lines[0] || "";
    const headerLower = header.toLowerCase();

    // Treat sections with "how to", "steps" in header as tutorials
    const looksLikeSteps =
      headerLower.includes("how to") ||
      headerLower.includes("steps") ||
      headerLower.includes("procedure");

    if (looksLikeSteps) {
      const steps = lines
        .slice(1)
        .filter((l) => l.startsWith("-") || l.match(/^\d+\./))
        .map((l) => l.replace(/^[-\d.]\s*/, "").trim())
        .filter((l) => l.length > 0);

      if (steps.length > 0) {
        tutorials.push({
          title: header.replace(/^#+\s*/, "").trim() || "How-To",
          steps,
        });
      }
    }

    // FAQs: look for questions and answer lines after them
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.endsWith("?") && line.length > 5) {
        const q = line;
        const answerLines = [];
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].length === 0) break;
          answerLines.push(lines[j]);
        }
        if (answerLines.length > 0) {
          faqs.push({
            question: q,
            answer: answerLines.join(" "),
          });
        }
      }
    }
  }

  return { tutorials, faqs };
}

function buildTopicMap(allNotes) {
  const topicMap = {};
  allNotes.forEach((note) => {
    note.themes.forEach((theme) => {
      if (!topicMap[theme]) {
        topicMap[theme] = [];
      }
      topicMap[theme].push({
        file: note.file,
        project: note.project,
        role: note.role,
        date: note.date,
      });
    });
  });
  return topicMap;
}

function buildChangeLog(topicMap) {
  const changes = {};
  Object.entries(topicMap).forEach(([theme, occurrences]) => {
    const dates = occurrences
      .map((o) => o.date)
      .filter(Boolean)
      .sort();
    changes[theme] = {
      firstSeen: dates[0] || null,
      lastSeen: dates[dates.length - 1] || null,
      count: occurrences.length,
      occurrences,
    };
  });
  return changes;
}

function writeFile(relPath, content) {
  const fullPath = path.join(__dirname, "..", relPath);
  fs.writeFileSync(fullPath, content, "utf-8");
  console.log(`✅ Wrote ${relPath}`);
}

function writeJson(relPath, data) {
  writeFile(relPath, JSON.stringify(data, null, 2));
}

function buildMarkdownModules(allNotes) {
  // Group by project, then role
  const byProject = {};
  for (const note of allNotes) {
    if (!byProject[note.project]) byProject[note.project] = {};
    if (!byProject[note.project][note.role]) {
      byProject[note.project][note.role] = [];
    }
    byProject[note.project][note.role].push(note);
  }

  let md = "# Training Modules from Recurring Meetings\n\n";

  Object.entries(byProject).forEach(([project, roles]) => {
    md += `## Project: ${project}\n\n`;

    Object.entries(roles).forEach(([role, notes]) => {
      md += `### Role: ${role}\n\n`;

      // Collect tutorials and FAQs across these notes
      const tutorials = [];
      const faqs = [];
      const themes = new Set();

      notes.forEach((note) => {
        note.tutorials.forEach((t) => tutorials.push({ ...t, source: note.file }));
        note.faqs.forEach((f) => faqs.push({ ...f, source: note.file }));
        note.themes.forEach((th) => themes.add(th));
      });

      if (themes.size > 0) {
        md += `**Key Themes:** ${Array.from(themes).join(", ")}\n\n`;
      }

      if (tutorials.length > 0) {
        md += `#### How-To Guides\n\n`;
        tutorials.forEach((t, idx) => {
          md += `**${idx + 1}. ${t.title}**  _(from ${t.source})_\n\n`;
          t.steps.forEach((step, i) => {
            md += `   ${i + 1}. ${step}\n`;
          });
          md += `\n`;
        });
      }

      if (faqs.length > 0) {
        md += `#### FAQs\n\n`;
        faqs.forEach((f, idx) => {
          md += `**Q${idx + 1}. ${f.question}**\n\n`;
          md += `${f.answer}\n\n`;
        });
      }

      md += `---\n\n`;
    });
  });

  return md;
}

function main() {
  const notesRaw = readNotesDir("notes");

  const parsedNotes = notesRaw.map(({ file, fullPath, text }) => {
    const header = parseHeader(text);
    const sections = splitSections(text);
    const themes = extractThemes(sections);
    const { tutorials, faqs } = extractStepsAndFaqs(sections);

    return {
      file,
      fullPath,
      project: header.project,
      role: header.role,
      date: header.date,
      sections,
      themes,
      tutorials,
      faqs,
    };
  });

  const topicMap = buildTopicMap(parsedNotes);
  const changeLog = buildChangeLog(topicMap);
  const markdown = buildMarkdownModules(parsedNotes);

  writeJson("output/topic-map.json", topicMap);
  writeJson("output/change-log.json", changeLog);
  writeFile("output/training-modules.md", markdown);
}

main();