import React, { useState } from 'react';
import { Header } from './components/Header';
import { SourceUploader } from './components/SourceUploader';
import { QuestionList } from './components/QuestionList';
import { CsvPreviewModal } from './components/CsvPreviewModal';
import { LoyloFormatGuideModal } from './components/LoyloFormatGuideModal';
import {
  GenerateTestRequest,
  LoyloQuestion,
  LoyloQuestionType,
} from './types';
import {
  downloadLoyloCsvFile,
  generateLoyloTsv,
} from './utils/loiloFormatter';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function App() {
  const [questions, setQuestions] = useState<LoyloQuestion[]>([]);
  const [hasCreated, setHasCreated] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedTSV, setCopiedTSV] = useState(false);

  // Toast / Alert notification state
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'error' | 'info';
  } | null>({
    text: 'ロイロノートテスト作成ツールへようこそ！プロンプトや資料画像を入力して「作成」を押してください。',
    type: 'info',
  });

  // Modal states
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Total Score Calculation
  const totalScore = questions.reduce((acc, q) => acc + (q.score || 0), 0);

  // Generate Questions via AI API
  const handleGenerateQuestions = async (req: GenerateTestRequest) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '問題の生成に失敗しました。');
      }

      if (Array.isArray(data.questions) && data.questions.length > 0) {
        const newQuestions: LoyloQuestion[] = data.questions.map(
          (q: any, i: number) => ({
            id: `q-${Date.now()}-${i}`,
            type: q.type || 'radio',
            question: q.question || '',
            required: typeof q.required === 'boolean' ? q.required : true,
            score: typeof q.score === 'number' ? q.score : 10,
            correctChoiceIndices: Array.isArray(q.correctChoiceIndices)
              ? q.correctChoiceIndices
              : [1],
            explanation: q.explanation || '',
            choices: Array.isArray(q.choices) ? q.choices : [],
          })
        );

        setQuestions(newQuestions);
        setHasCreated(true);
        showToast(
          `ロイロノート用問題 ${newQuestions.length} 問を作成しました！`,
          'success'
        );
      } else {
        throw new Error('問題が正常に返されませんでした。');
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || '問題作成中にエラーが発生しました。', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Question Editors
  const handleUpdateQuestion = (index: number, updated: LoyloQuestion) => {
    const next = [...questions];
    next[index] = updated;
    setQuestions(next);
  };

  const handleDeleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
    showToast('問題を削除しました。', 'info');
  };

  const handleDuplicateQuestion = (index: number) => {
    const target = questions[index];
    const duplicated: LoyloQuestion = {
      ...target,
      id: `q-${Date.now()}-${Math.random()}`,
      question: `${target.question} (コピー)`,
    };
    const next = [...questions];
    next.splice(index + 1, 0, duplicated);
    setQuestions(next);
    showToast('問題を複製しました。', 'info');
  };

  const handleMoveQuestion = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= questions.length) return;
    const next = [...questions];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    setQuestions(next);
  };

  const handleAddQuestion = (type: LoyloQuestionType = 'radio') => {
    const newQ: LoyloQuestion = {
      id: `q-${Date.now()}`,
      type,
      question: '新しい問題文を入力してください。',
      required: true,
      score: 10,
      correctChoiceIndices: type === 'radio' ? [1] : type === 'checkbox' ? [1, 2] : [],
      explanation: '問題の解説メッセージ',
      choices:
        type === 'radio' || type === 'checkbox'
          ? ['選択肢 1', '選択肢 2', '選択肢 3', '選択肢 4']
          : type.startsWith('short:')
          ? ['正解パターン1']
          : [],
    };
    setQuestions([...questions, newQ]);
    setHasCreated(true);
    showToast('新しい問題を追加しました。', 'success');
  };

  // Balance Scores to exactly 100 points
  const handleBalanceScores = () => {
    const scoredQuestions = questions.filter(
      (q) => q.type !== 'questionOnly' && (q.type !== 'text' || (q.score && q.score > 0))
    );
    if (scoredQuestions.length === 0) return;

    const baseScore = Math.floor(100 / scoredQuestions.length);
    let remainder = 100 - baseScore * scoredQuestions.length;

    const next = questions.map((q) => {
      if (q.type === 'questionOnly') return q;
      if (q.type === 'text' && (!q.score || q.score === 0)) return q;

      let scoreForThis = baseScore;
      if (remainder > 0) {
        scoreForThis += 1;
        remainder -= 1;
      }
      return { ...q, score: scoreForThis };
    });

    setQuestions(next);
    showToast('採点対象の問題で100点満点になるよう配点を均等割りしました！', 'success');
  };

  // Copy TSV to Clipboard
  const handleCopyTSV = () => {
    const tsv = generateLoyloTsv(questions, false);
    navigator.clipboard.writeText(tsv);
    setCopiedTSV(true);
    showToast(
      'クリップボードにコピーしました！ロイロノートのテンプレート表へそのまま貼り付けできます。',
      'success'
    );
    setTimeout(() => setCopiedTSV(false), 2500);
  };

  // Download CSV
  const handleDownloadCsv = () => {
    downloadLoyloCsvFile(questions);
    showToast('ロイロノート対応のCSVファイルをダウンロードしました。', 'success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#6366f1] via-[#a855f7] to-[#ec4899] text-white font-sans pb-16 antialiased selection:bg-pink-500 selection:text-white">
      {/* Top Header */}
      <Header
        totalQuestions={questions.length}
        totalScore={totalScore}
        onOpenPreview={() => setIsPreviewOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onDownloadCsv={handleDownloadCsv}
        onCopyTsv={handleCopyTSV}
        copied={copiedTSV}
        onResetQuestions={() => {
          if (confirm('すべての問題を消去してもよろしいですか？')) {
            setQuestions([]);
            setHasCreated(false);
            showToast('問題をすべて消去しました。', 'info');
          }
        }}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Toast Notification Banner */}
        {toastMessage && (
          <div
            className={`mb-6 p-4 rounded-2xl border backdrop-blur-xl shadow-xl flex items-center justify-between transition-all ${
              toastMessage.type === 'success'
                ? 'bg-emerald-500/25 border-emerald-300/40 text-white'
                : toastMessage.type === 'error'
                ? 'bg-red-500/25 border-red-300/40 text-white'
                : 'bg-white/20 border-white/30 text-white'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
              {toastMessage.type === 'success' && (
                <CheckCircle className="w-5 h-5 text-emerald-300 shrink-0" />
              )}
              {toastMessage.type === 'error' && (
                <AlertCircle className="w-5 h-5 text-red-300 shrink-0" />
              )}
              {toastMessage.type === 'info' && (
                <Info className="w-5 h-5 text-sky-300 shrink-0" />
              )}
              <span>{toastMessage.text}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-xs font-bold text-white/70 hover:text-white ml-4 shrink-0 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              閉じる
            </button>
          </div>
        )}

        {/* Section 1: Source Uploader & AI Generation */}
        <SourceUploader
          onGenerate={handleGenerateQuestions}
          isGenerating={isGenerating}
        />

        {/* Section 2: Interactive Question List & Editor (現れるのは作成するを押した後/問題が存在する時) */}
        {(hasCreated || questions.length > 0) && (
          <QuestionList
            questions={questions}
            onUpdateQuestion={handleUpdateQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onDuplicateQuestion={handleDuplicateQuestion}
            onMoveQuestion={handleMoveQuestion}
            onAddQuestion={handleAddQuestion}
            onBalanceScores={handleBalanceScores}
            totalScore={totalScore}
          />
        )}
      </main>

      {/* Preview Modal */}
      <CsvPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        questions={questions}
      />

      {/* Format Specification Guide Modal */}
      <LoyloFormatGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
