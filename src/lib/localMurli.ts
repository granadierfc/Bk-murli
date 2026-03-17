import murliText from "../../murlis/a.txt?raw";
import { format, subDays } from "date-fns";

import type { FullMurli, MurliMetadata, MurliSection, MurliTeachings } from "@/data/mockMurli";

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

    if (group.length > 0) {
      merged.push(group.join(" "));
    }

    startIndex += takeCount;
  }

  return merged;
};

const parseMurliText = () => {
  const raw = murliText.replace(/\r\n/g, "\n");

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
  const closingLine = bodyLines.at(-1)?.startsWith("To you sweetest, beloved")
    ? bodyLines.at(-1) ?? ""
    : "";
  const mainBodyLines = closingLine ? bodyLines.slice(0, -1) : bodyLines;
  const bodyChunks = chunkLinesEvenly(mainBodyLines);

  const sections: MurliSection[] = [
    {
      id: "local-1",
      murli_id: "local-a",
      section_number: 1,
      title: "Essence And Murli Question",
      section_text: [
        `Essence: ${essence}`,
        question ? `Question: ${question}` : "",
        answer ? `Answer: ${answer}` : "",
        song ? `Song: ${song}` : "",
      ].filter(Boolean).join("\n\n"),
      concept_tag: "opening",
      is_quick_read: false,
    },
    ...bodyChunks.map((chunk, index) => ({
      id: `local-body-${index + 1}`,
      murli_id: "local-a",
      section_number: index + 2,
      title: `Murli ${index + 1}`,
      section_text: mergeLinesIntoParagraphs(chunk).join("\n\n"),
      concept_tag: "body",
      is_quick_read: false,
    })),
    {
      id: "local-dharna",
      murli_id: "local-a",
      section_number: bodyChunks.length + 2,
      title: "Good Morning And Dharna",
      section_text: [closingLine, dharnaText].filter(Boolean).join("\n\n"),
      concept_tag: "dharna",
      is_quick_read: false,
    },
    {
      id: "local-blessing",
      murli_id: "local-a",
      section_number: bodyChunks.length + 3,
      title: "Blessing And Slogan",
      section_text: blessingText,
      concept_tag: "blessing",
      is_quick_read: false,
    },
    {
      id: "local-avyakt",
      murli_id: "local-a",
      section_number: bodyChunks.length + 4,
      title: "Avyakt Signal",
      section_text: avyaktText,
      concept_tag: "avyakt",
      is_quick_read: false,
    },
  ];

  const quickSections: MurliSection[] = [
    {
      id: "local-quick-1",
      murli_id: "local-a",
      section_number: 1,
      title: "Essence",
      section_text: essence,
      concept_tag: "essence",
      is_quick_read: true,
    },
    {
      id: "local-quick-2",
      murli_id: "local-a",
      section_number: 2,
      title: "Question And Answer",
      section_text: [question ? `Question: ${question}` : "", answer ? `Answer: ${answer}` : ""].filter(Boolean).join("\n\n"),
      concept_tag: "question-answer",
      is_quick_read: true,
    },
    {
      id: "local-quick-3",
      murli_id: "local-a",
      section_number: 3,
      title: "Main Reminder",
      section_text:
        "Become soul conscious, forget the relations of the body, and remember the Father and the kingdom. This is the shrimat that makes the intellect divine.",
      concept_tag: "remembrance",
      is_quick_read: true,
    },
    {
      id: "local-quick-4",
      murli_id: "local-a",
      section_number: 4,
      title: "Bharat And Inheritance",
      section_text:
        "Bharat was once heaven, pure and prosperous. The Father now comes again to give the inheritance of liberation-in-life and happiness.",
      concept_tag: "inheritance",
      is_quick_read: true,
    },
    {
      id: "local-quick-5",
      murli_id: "local-a",
      section_number: 5,
      title: "Dharna",
      section_text:
        "Do not perform sinful actions in this final birth. Become pure, become a charitable soul, and practise soul-consciousness.",
      concept_tag: "dharna",
      is_quick_read: true,
    },
    {
      id: "local-quick-6",
      murli_id: "local-a",
      section_number: 6,
      title: "Blessing",
      section_text:
        "Remain full of power, free from old sanskars and obstacles, and maintain balance in every action.",
      concept_tag: "blessing",
      is_quick_read: true,
    },
  ];

  const metadata: MurliMetadata = {
    id: "local-meta",
    murli_id: "local-a",
    summary:
      "The Father reminds the children that they are souls, that Bharat was once heaven, and that by following shrimat now they can reclaim their inheritance of happiness and purity.",
    keywords: ["soul-consciousness", "shrimat", "inheritance", "Bharat", "purity", "salvation"],
    themes: ["Soul Consciousness", "Inheritance From The Father", "Truth And Falsehood", "Purity"],
    key_quotes: [
      "Forget all the relations of your bodies and remember the Father and the kingdom.",
      "You have taken the full 84 births.",
      "Become soul conscious and constantly remember the Father alone.",
    ],
    reading_time_minutes: 16,
  };

  const teachings: MurliTeachings = {
    id: "local-teachings",
    murli_id: "local-a",
    extracted_teachings: [
      "Only the Father grants liberation and the inheritance of heaven.",
      "Soul-consciousness makes the intellect divine.",
      "Bharat moved from heaven to hell through the cycle and now returns through confluence-age effort.",
      "This is the final birth, so purity and remembrance are essential.",
    ],
    concept_tags: ["soul-consciousness", "inheritance", "purity", "cycle"],
    question_prompts: [
      "What relations or body-conscious attachments do I still find hardest to forget?",
      "How often do I remember the Father and the kingdom during the day?",
      "What does it mean for me to become one with a divine intellect in practical life?",
    ],
  };

  return { sections, quickSections, metadata, teachings };
};

const parsedMurli = parseMurliText();

export const getLocalMurli = (date: string): FullMurli => ({
  id: `local-${date}`,
  murli_date: date,
  title: "Daily Murli",
  language: "en",
  full_text: murliText,
  is_published: true,
  displayDate: format(new Date(`${date}T00:00:00`), "EEEE, do MMMM yyyy"),
  sections: parsedMurli.sections.map((section) => ({ ...section, murli_id: `local-${date}` })),
  quickSections: parsedMurli.quickSections.map((section) => ({ ...section, murli_id: `local-${date}` })),
  metadata: { ...parsedMurli.metadata, murli_id: `local-${date}` },
  teachings: { ...parsedMurli.teachings, murli_id: `local-${date}` },
});

export const getLocalMurliDates = (days = 14) =>
  Array.from({ length: days }, (_, index) => {
    const date = format(subDays(new Date(), index), "yyyy-MM-dd");
    return {
      id: `local-${date}`,
      murli_date: date,
      title: "Daily Murli",
    };
  });
