export type LoyloQuestionType =
  | 'questionOnly'
  | 'radio'
  | 'checkbox'
  | 'short:text'
  | 'short:number'
  | 'short:math'
  | 'text';

export interface LoyloQuestion {
  id: string;
  type: LoyloQuestionType;
  question: string;
  required: boolean;
  score: number | null;
  correctChoiceIndices: number[]; // 1-indexed choice indices e.g. [1] or [1, 3]
  explanation: string;
  choices: string[]; // Options for radio/checkbox, OR acceptable answers for short:*
}

export interface GenerateTestRequest {
  sourceText?: string;
  fileData?: {
    mimeType: string;
    base64: string;
  };
  gradeLevel?: string; // 小学校, 中学校, 高校, etc.
  subject?: string; // 国語, 数学, 英語, 理科, 社会, etc.
  questionCount?: number;
  defaultScore?: number;
  questionTypes?: LoyloQuestionType[];
  typeCounts?: Partial<Record<LoyloQuestionType, number>>;
  additionalInstructions?: string;
}

export interface SamplePreset {
  id: string;
  title: string;
  subject: string;
  grade: string;
  description: string;
  questions: Omit<LoyloQuestion, 'id'>[];
}
