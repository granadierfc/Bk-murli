export interface ImportedSection {
  title: string;
  text: string;
  tag?: string;
}

export interface ImportedQuizOption {
  text: string;
  is_correct: boolean;
}

export interface ImportedQuizQuestion {
  question_text: string;
  question_type: "mcq" | "true_false";
  options: ImportedQuizOption[];
  explanation: string;
}

const chunkLinesEvenly = (lines: string[]) => {
  const normalizedLines = lines.map((line) => line.trim()).filter(Boolean);
  const totalChars = normalizedLines.reduce((sum, line) => sum + line.length, 0);
  const targetCards = Math.max(11, Math.min(11, Math.ceil(totalChars / 1300)));
  const chunks: string[][] = [];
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

const mergeLinesIntoParagraphs = (lines: string[]) => {
  const paragraphTarget = Math.max(2, Math.min(4, Math.ceil(lines.length / 3)));
  const merged: string[] = [];
  let startIndex = 0;

  for (let paragraphIndex = 0; paragraphIndex < paragraphTarget; paragraphIndex += 1) {
    const remainingParagraphs = paragraphTarget - paragraphIndex;
    const remainingLines = lines.length - startIndex;
    const takeCount = Math.max(1, Math.ceil(remainingLines / remainingParagraphs));
    const group = lines.slice(startIndex, startIndex + takeCount);

    if (group.length > 0) merged.push(group.join(" "));
    startIndex += takeCount;
  }

  return merged;
};

export const formatSectionsForTextarea = (
  sections: Array<{ title?: string; text?: string; section_text?: string; tag?: string; concept_tag?: string }>,
) =>
  sections
    .map((section) =>
      [
        `Title: ${section.title ?? ""}`,
        section.tag || section.concept_tag ? `Tag: ${section.tag ?? section.concept_tag}` : "",
        section.text ?? section.section_text ?? "",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n---\n");

export const parseSectionsFromTextarea = (text: string, label: string) => {
  const blocks = text
    .split(/\n\s*---+\s*\n/g)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    throw new Error(`${label} is empty.`);
  }

  return blocks.map((block, index) => {
    const lines = block.split("\n");
    const titleLine = lines[0]?.trim() ?? "";
    const tagLine = lines[1]?.trim() ?? "";

    const title = titleLine.toLowerCase().startsWith("title:")
      ? titleLine.replace(/^title:\s*/i, "").trim()
      : titleLine || `Card ${index + 1}`;

    const hasTag = tagLine.toLowerCase().startsWith("tag:");
    const conceptTag = hasTag ? tagLine.replace(/^tag:\s*/i, "").trim() : "";
    const contentStartIndex = hasTag ? 2 : 1;
    const sectionText = lines.slice(contentStartIndex).join("\n").trim();

    if (!sectionText) throw new Error(`${label} card ${index + 1} has no text.`);

    return {
      section_number: index + 1,
      title,
      concept_tag: conceptTag,
      section_text: sectionText,
    };
  });
};

export const parseTraditionalMurliTxt = (rawText: string) => {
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

  const cards: ImportedSection[] = [
    {
      title: "Opening",
      text: [essence ? `Essence: ${essence}` : "", question ? `Question: ${question}` : "", answer ? `Answer: ${answer}` : "", song ? `Song: ${song}` : ""]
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

  return {
    fullText: rawText,
    summary: essence,
    prompts: ["Which point from today stayed with me?", "What will I practise from this Murli today?"],
    cards,
  };
};

export const parseQuizTxt = (text: string): ImportedQuizQuestion[] => {
  const blocks = text
    .split(/\n\s*---+\s*\n/g)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) throw new Error("Quiz file is empty.");

  return blocks.map((block, index) => {
    const lines = block.split("\n");
    let questionText = "";
    let questionType: "mcq" | "true_false" = "mcq";
    let explanation = "";
    const options: ImportedQuizOption[] = [];

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) return;

      if (/^question:/i.test(line)) {
        questionText = line.replace(/^question:\s*/i, "").trim();
        return;
      }

      if (/^type:/i.test(line)) {
        questionType = line.replace(/^type:\s*/i, "").trim().toLowerCase() === "true_false" ? "true_false" : "mcq";
        return;
      }

      if (/^explanation:/i.test(line)) {
        explanation = line.replace(/^explanation:\s*/i, "").trim();
        return;
      }

      if (/^[*-]/.test(line)) {
        options.push({
          text: line.replace(/^[*-]\s*/, "").trim(),
          is_correct: line.startsWith("*"),
        });
      }
    });

    if (!questionText) throw new Error(`Quiz question ${index + 1} is missing "Question:".`);

    if (questionType === "true_false") {
      return {
        question_text: questionText,
        question_type: "true_false",
        options: [
          { text: "True", is_correct: options[0]?.is_correct ?? true },
          { text: "False", is_correct: options[1]?.is_correct ?? false },
        ],
        explanation,
      };
    }

    if (options.length < 2) throw new Error(`Quiz question ${index + 1} needs at least two options.`);
    if (!options.some((option) => option.is_correct)) {
      throw new Error(`Quiz question ${index + 1} needs one correct option marked with *.`);
    }

    return {
      question_text: questionText,
      question_type: "mcq",
      options,
      explanation,
    };
  });
};
