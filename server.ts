import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse large JSON payloads (for base64 uploaded files/images)
  app.use(express.json({ limit: '50mb' }));

  // Initialize Gemini AI Client
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment variables.');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Health check API
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Question Generation Endpoint for LoyloNote Test Format
  app.post('/api/generate-questions', async (req, res) => {
    try {
      const {
        sourceText,
        fileData,
        gradeLevel = '中学校',
        subject = '全般',
        questionCount = 5,
        defaultScore = 10,
        questionTypes = [],
        typeCounts = {},
        additionalInstructions = '',
      } = req.body;

      if (!sourceText && !fileData) {
        return res.status(400).json({
          error: 'テキスト資料またはファイル（画像・PDF等）を入力してください。',
        });
      }

      // Format per-type breakdown if specified
      const activeTypeCounts = Object.entries(typeCounts || {}).filter(
        ([_, count]) => typeof count === 'number' && (count as number) > 0
      );
      const typeBreakdownStr =
        activeTypeCounts.length > 0
          ? activeTypeCounts
              .map(([type, count]) => `${type}: ${count}問`)
              .join(' / ')
          : '';

      const totalTargetCount = activeTypeCounts.length > 0
        ? activeTypeCounts.reduce((sum, [_, c]) => sum + (c as number), 0)
        : questionCount;

      const ai = getGeminiClient();

      const systemInstruction = `あなたはロイロノート・スクール（LoiLoNote School）のテスト作成専門AIアシスタントです。
教員が提供した学習資料や指定されたテーマに基づいて、ロイロノートのテストテンプレートCSV形式に完全対応したテスト問題を作成してください。

【ロイロノートのテスト問題形式の仕様】
1. 'questionOnly': 問題・指示文のみ（配点なし、選択肢なし、解答欄なし）
2. 'radio': 単一選択問題（正解の選択肢は1つの番号 e.g. [1]）
3. 'checkbox': 複数選択問題（正解の選択肢は複数の番号 e.g. [1, 3]）
4. 'short:text': 文字列の短文記述問題（choices欄には模範解答および表記揺れ等の正解パターン文字列を入力）
5. 'short:number': 数値の短文記述問題（choices欄には正解数値 e.g. "10", "100" を入力）
6. 'short:math': 数式の短文記述問題（choices欄には正解のLaTeX数式 e.g. "2x+3y=10", "\\frac{1}{2}" を入力）
7. 'text': 自由記述問題（採点有りなら配点を指定、解説を記入。choicesは空）

【出力要件】
- 対象学年: ${gradeLevel}
- 教科・科目: ${subject}
- 作成合計問題数: ${totalTargetCount} 問
- 1問あたりの基本標準配点: ${defaultScore}点
${typeBreakdownStr ? `- 【最重要・内訳厳守】指定された問題形式ごとの問題数: ${typeBreakdownStr}` : questionTypes.length > 0 ? `- 希望する問題形式: ${questionTypes.join(', ')}` : ''}
${additionalInstructions ? `- 追加指示: ${additionalInstructions}` : ''}

【重要指示】
- 各問題には、生徒の理解を深める分かりやすく丁寧な「解説 (explanation)」を必ず作成してください。
- 選択肢 (choices) や正解インデックス (correctChoiceIndices) は 1-indexed (1から始まる番号) です。
- 単一選択・複数選択の選択肢は最低3〜4個作成してください。正解インデックスは適切なものを指定してください。
- 基本配点は${defaultScore}点に設定し、100点満点テストを作成する場合は全体のバランスを取ってください。配点0点や1点、2点などのカスタム配点にも柔軟に対応してください。`;

      const contentsParts: any[] = [];

      // Add image/document if provided
      if (fileData && fileData.base64 && fileData.mimeType) {
        contentsParts.push({
          inlineData: {
            mimeType: fileData.mimeType,
            data: fileData.base64,
          },
        });
      }

      // Add user prompt text
      let promptMessage = `以下の資料・内容をもとに、${gradeLevel}の${subject}のテスト問題を計${totalTargetCount}問作成してください。`;
      if (typeBreakdownStr) {
        promptMessage += `\n【形式別の問題数指定】${typeBreakdownStr}`;
      }
      if (sourceText) {
        promptMessage += `\n\n【提供資料】\n${sourceText}`;
      }

      contentsParts.push({ text: promptMessage });

      // Structured Schema
      const questionSchema = {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            description:
              "Must be one of: 'questionOnly', 'radio', 'checkbox', 'short:text', 'short:number', 'short:math', 'text'",
          },
          question: {
            type: Type.STRING,
            description: 'The test question text in Japanese.',
          },
          required: {
            type: Type.BOOLEAN,
            description: 'True if answer is required (解答必須), false otherwise.',
          },
          score: {
            type: Type.NUMBER,
            description: 'Points for this question (e.g., 10, 20). 0 or null for questionOnly.',
          },
          correctChoiceIndices: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description:
              '1-based index/indices of correct choices for radio (e.g. [1]) or checkbox (e.g. [1, 3]). Empty for other types.',
          },
          explanation: {
            type: Type.STRING,
            description: 'Explanation or answer guide for students in Japanese.',
          },
          choices: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'List of choices for radio/checkbox, OR acceptable correct answer variants for short:* types.',
          },
        },
        required: ['type', 'question', 'required', 'explanation', 'choices'],
      };

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Title of the test',
          },
          questions: {
            type: Type.ARRAY,
            items: questionSchema,
          },
        },
        required: ['title', 'questions'],
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: { parts: contentsParts },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0.3,
        },
      });

      const responseText = response.text || '{}';
      const parsedData = JSON.parse(responseText);

      res.json({
        success: true,
        title: parsedData.title || 'ロイロノート作成テスト',
        questions: parsedData.questions || [],
      });
    } catch (error: any) {
      console.error('Error generating test questions:', error);
      res.status(500).json({
        error: error.message || '問題の生成中にエラーが発生しました。',
      });
    }
  });

  // Serve static files in production or set up Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
