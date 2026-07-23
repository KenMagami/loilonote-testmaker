import { LoyloQuestion } from '../types';

/**
 * Escapes a CSV cell according to standard CSV rules.
 */
function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Escapes a TSV cell for clipboard pasting.
 */
function escapeTsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // In TSV, quotes and newlines need escaping, tabs become spaces
  const cleanStr = str.replace(/\t/g, ' ');
  if (cleanStr.includes('\n') || cleanStr.includes('"')) {
    return `"${cleanStr.replace(/"/g, '""')}"`;
  }
  return cleanStr;
}

/**
 * Converts a LoyloQuestion into a row array of string cell values.
 * Columns:
 * 0: 問題形式 (Question Type)
 * 1: 問題 (Question text)
 * 2: 解答必須 (1 or empty)
 * 3: 配点 (Points string or empty)
 * 4: 正解の選択肢 (1, 1,3, or empty)
 * 5: 解説 (Explanation)
 * 6+: 選択肢 or 正解 1, 2, 3...
 */
export function questionToRowArray(q: LoyloQuestion): string[] {
  const isQuestionOnly = q.type === 'questionOnly';
  const isText = q.type === 'text';
  const isShort = q.type.startsWith('short:');

  const colA_type = q.type;
  const colB_question = q.question || '';
  const colC_required = isQuestionOnly ? '' : q.required ? '1' : '';
  
  let colD_score = '';
  if (!isQuestionOnly && q.score !== null && q.score !== undefined) {
    colD_score = String(q.score);
  }

  let colE_correctChoices = '';
  if (q.type === 'radio') {
    if (q.correctChoiceIndices && q.correctChoiceIndices.length > 0) {
      colE_correctChoices = String(q.correctChoiceIndices[0]);
    }
  } else if (q.type === 'checkbox') {
    if (q.correctChoiceIndices && q.correctChoiceIndices.length > 0) {
      const sorted = [...q.correctChoiceIndices].sort((a, b) => a - b);
      colE_correctChoices = sorted.join(',');
    }
  }

  const colF_explanation = q.explanation || '';

  const row = [
    colA_type,
    colB_question,
    colC_required,
    colD_score,
    colE_correctChoices,
    colF_explanation,
  ];

  // Add options / acceptable answers
  if (!isQuestionOnly && !isText && Array.isArray(q.choices)) {
    row.push(...q.choices);
  }

  return row;
}

export const LOILO_CSV_HEADER = [
  '問題形式',
  '問題',
  '解答必須',
  '配点',
  '正解の選択肢',
  '解説',
  '選択肢 or 正解 1',
  '選択肢 or 正解 2',
  '選択肢 or 正解 3',
  '選択肢 or 正解 4',
  '選択肢 or 正解 5',
  '選択肢 or 正解 6',
];

/**
 * Builds full CSV content with header option.
 */
export function generateLoyloCsv(
  questions: LoyloQuestion[],
  includeHeader: boolean = true
): string {
  const rows: string[][] = [];

  if (includeHeader) {
    rows.push(LOILO_CSV_HEADER);
  }

  for (const q of questions) {
    rows.push(questionToRowArray(q));
  }

  return rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
}

/**
 * Builds tab-separated values (TSV) for direct LoyloNote template copy-paste.
 */
export function generateLoyloTsv(
  questions: LoyloQuestion[],
  includeHeader: boolean = false
): string {
  const rows: string[][] = [];

  if (includeHeader) {
    rows.push(LOILO_CSV_HEADER);
  }

  for (const q of questions) {
    rows.push(questionToRowArray(q));
  }

  return rows.map((r) => r.map(escapeTsvCell).join('\t')).join('\n');
}

/**
 * Triggers file download in browser with UTF-8 BOM.
 */
export function downloadLoyloCsvFile(
  questions: LoyloQuestion[],
  filename: string = 'ロイロノート_テストデータ.csv'
): void {
  const csvString = generateLoyloCsv(questions, true);
  // Prepend UTF-8 BOM (\uFEFF) so Excel and LoyloNote read Japanese correctly
  const blob = new Blob(['\uFEFF' + csvString], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
