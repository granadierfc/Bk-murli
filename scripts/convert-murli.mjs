import fs from "node:fs";
import path from "node:path";

const usage = `Usage:
  node scripts/convert-murli.mjs <input.txt> [--date YYYY-MM-DD] [--title "Daily Murli"] [--output output.json] [--published]

Examples:
  node scripts/convert-murli.mjs murlis/a.txt --date 2026-03-17
  node scripts/convert-murli.mjs murlis/a.txt --date 2026-03-17 --output murlis/a.json --published
`;

const readArg = (args, flag) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};

const hasFlag = (args, flag) => args.includes(flag);

const chunkLinesEvenly = (lines) => {
  const normalizedLines = lines.map((line) => line.trim()).filter(Boolean);
  const totalChars = normalizedLines.reduce((sum, line) => sum + line.length, 0);
  const targetCards = Math.max(11, Math.min(11, Math.ceil(totalChars / 1300)));
  const chunks = [];
  let startIndex = 0;
  let processedChars = 0;

  while (startIndex < normalizedLines.length) {
    const remainingCards = targetCards - chunks.length;

    if (remainingCards <= 1) {
      chunks.push(normalizedLines.slice(startIndex));
      break;
    }

    const remainingLines = normalizedLines.length - startIndex;
    const remainingChars = totalChars - processedChars;
    const targetLineCount = Math.ceil(remainingLines / remainingCards);
    const targetCharCount = Math.ceil(remainingChars / remainingCards);

    let endIndex = startIndex;
    let currentLength = 0;

    while (endIndex < normalizedLines.length) {
      const nextLine = normalizedLines[endIndex];
      currentLength += nextLine.length;
      endIndex += 1;

      const currentCount = endIndex - startIndex;
      const enoughLines = currentCount >= Math.max(5, targetLineCount);
      const enoughChars = currentLength >= targetCharCount * 0.82;
      const hardCharLimit = currentLength >= targetCharCount * 1.08;
      const linesLeft = normalizedLines.length - endIndex;

      if ((enoughLines && enoughChars) || hardCharLimit || linesLeft < remainingCards - 1) {
        break;
      }
    }

    chunks.push(normalizedLines.slice(startIndex, endIndex));
    processedChars += currentLength;
    startIndex = endIndex;
  }

  return chunks;
};

const mergeLinesIntoParagraphs = (lines) => {
  const paragraphTarget = Math.max(2, Math.min(4, Math.ceil(lines.length / 3)));
  const merged = [];
  let startIndex = 0;

  for (let paragraphIndex = 0; paragraphIndex < paragraphTarget; paragraphIndex += 1) {
    const remainingParagraphs = paragraphTarget - paragraphIndex;
    const remainingLines = lines.length - startIndex;
    const takeCount = Math.max(1, Math.ceil(remainingLines / remainingParagraphs));
    const group = lines.slice(startIndex, startIndex + takeCount);

    if (group.length > 0) {
      merged.push(group.join(" "));
    }

    startIndex += takeCount;
  }

  return merged;
};

const pickMainQuote = (bodyLines) => {
  const quoteCandidates = bodyLines.filter((line) =>
    /Father says|remember the Father|divine intellect|inheritance|soul conscious/i.test(line),
  );

  return quoteCandidates.slice(0, 3);
};

const pickTeachings = (bodyLines) => {
  const candidates = bodyLines.filter((line) =>
    /Father says|inheritance|soul conscious|purif|salvation|84 births|divine intellect/i.test(line),
  );

  return [...new Set(candidates)].slice(0, 4);
};

const buildQuickRead = ({ essence, question, answer, bodyLines, dharnaText, blessingText }) => {
  const bodyJoined = bodyLines.join(" ");
  const inheritanceLine =
    bodyLines.find((line) => /inheritance|heaven|liberation-in-life/i.test(line)) ?? "";
  const remembranceLine =
    bodyLines.find((line) => /remember the Father|soul conscious|divine intellect/i.test(line)) ?? "";
  const closingBlessing = blessingText.split("\n").map((line) => line.trim()).filter(Boolean)[0] ?? "";

  return [
    {
      title: "Essence",
      text: essence,
      tag: "essence",
    },
    {
      title: "Question And Answer",
      text: [question ? `Question: ${question}` : "", answer ? `Answer: ${answer}` : ""].filter(Boolean).join("\n\n"),
      tag: "question-answer",
    },
    {
      title: "Main Reminder",
      text:
        remembranceLine ||
        "Become soul conscious, remember the Father and the kingdom, and follow shrimat with a divine intellect.",
      tag: "remembrance",
    },
    {
      title: "Inheritance",
      text:
        inheritanceLine ||
        bodyJoined.match(/[^.]*inheritance[^.]*\./i)?.[0] ||
        "The Father gives the inheritance of heaven and liberation-in-life.",
      tag: "inheritance",
    },
    {
      title: "Dharna",
      text: dharnaText.replace(/^Essence for dharna:\s*/i, "").trim(),
      tag: "dharna",
    },
    {
      title: "Blessing",
      text: closingBlessing.replace(/^Blessing:\s*/i, "").trim(),
      tag: "blessing",
    },
  ];
};

const parseMurliText = (rawText, fallbackTitle) => {
  const raw = rawText.replace(/\r\n/g, "\n");

  const essence = raw.match(/^Essence:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const question = raw.match(/^Question:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const answer = raw.match(/^Answer:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const song = raw.match(/^Song:\s*(.+)$/m)?.[1]?.trim() ?? "";

  const bodyStart = raw.indexOf("Om shanti.");
  const dharnaStart = raw.indexOf("Essence for dharna:");
  const blessingStart = raw.indexOf("Blessing:");
  const avyaktStart = raw.indexOf("Avyakt Signal:");

  const bodyText = bodyStart >= 0 && dharnaStart > bodyStart ? raw.slice(bodyStart, dharnaStart).trim() : "";
  const dharnaText = dharnaStart >= 0 && blessingStart > dharnaStart ? raw.slice(dharnaStart, blessingStart).trim() : "";
  const blessingText = blessingStart >= 0 && avyaktStart > blessingStart ? raw.slice(blessingStart, avyaktStart).trim() : "";
  const avyaktText = avyaktStart >= 0 ? raw.slice(avyaktStart).trim() : "";

  const bodyLines = bodyText.split("\n").map((line) => line.trim()).filter(Boolean);
  const closingLine = bodyLines.at(-1)?.startsWith("To you sweetest, beloved") ? bodyLines.at(-1) ?? "" : "";
  const mainBodyLines = closingLine ? bodyLines.slice(0, -1) : bodyLines;
  const bodyChunks = chunkLinesEvenly(mainBodyLines);

  const cards = [
    {
      title: "Opening",
      text: [
        essence ? `Essence: ${essence}` : "",
        question ? `Question: ${question}` : "",
        answer ? `Answer: ${answer}` : "",
        song ? `Song: ${song}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
      tag: "opening",
    },
    ...bodyChunks.map((chunk, index) => ({
      title: `Card ${index + 2}`,
      text: mergeLinesIntoParagraphs(chunk).join("\n\n"),
      tag: "body",
    })),
    {
      title: "Good Morning And Dharna",
      text: [closingLine, dharnaText].filter(Boolean).join("\n\n"),
      tag: "dharna",
    },
    {
      title: "Blessing And Slogan",
      text: blessingText,
      tag: "blessing",
    },
    {
      title: "Avyakt Signal",
      text: avyaktText,
      tag: "avyakt",
    },
  ].filter((card) => card.text.trim());

  const keyQuotes = pickMainQuote(mainBodyLines);
  const teachings = pickTeachings(mainBodyLines);

  return {
    title: fallbackTitle,
    fullText: rawText,
    cards,
    quickRead: buildQuickRead({
      essence,
      question,
      answer,
      bodyLines: mainBodyLines,
      dharnaText,
      blessingText,
    }),
    insights: {
      summary:
        essence ||
        "The Father reminds the children of soul-consciousness, their inheritance from the Father, and the effort needed to become pure.",
      keywords: ["soul-consciousness", "inheritance", "purity", "shrimat", "Bharat"],
      themes: ["Soul Consciousness", "Inheritance From The Father", "Purity"],
      keyQuotes,
      teachings,
      prompts: [
        "Which point from today’s Murli stayed with me the most?",
        "Where am I still acting from body consciousness?",
        "How can I remember the Father more naturally today?",
      ],
      readingTimeMinutes: Math.max(8, Math.round(mainBodyLines.join(" ").split(/\s+/).length / 170)),
    },
  };
};

const args = process.argv.slice(2);
const inputPath = args.find((arg) => !arg.startsWith("--"));

if (!inputPath || hasFlag(args, "--help")) {
  console.log(usage);
  process.exit(inputPath ? 0 : 1);
}

const date = readArg(args, "--date") ?? "";
const title = readArg(args, "--title") ?? "Daily Murli";
const outputPath = readArg(args, "--output");
const isPublished = hasFlag(args, "--published");

const absoluteInputPath = path.resolve(process.cwd(), inputPath);
const rawText = fs.readFileSync(absoluteInputPath, "utf8");
const payload = {
  murliDate: date,
  title,
  isPublished,
  ...parseMurliText(rawText, title),
};

const json = `${JSON.stringify(payload, null, 2)}\n`;

if (outputPath) {
  const absoluteOutputPath = path.resolve(process.cwd(), outputPath);
  fs.mkdirSync(path.dirname(absoluteOutputPath), { recursive: true });
  fs.writeFileSync(absoluteOutputPath, json, "utf8");
  console.log(`Saved converted Murli JSON to ${absoluteOutputPath}`);
} else {
  process.stdout.write(json);
}
