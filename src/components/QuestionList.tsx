import React from 'react';
import { Plus, Calculator, FileCheck, Layers, FileSpreadsheet } from 'lucide-react';
import { LoyloQuestion, LoyloQuestionType } from '../types';
import { QuestionCard } from './QuestionCard';

interface QuestionListProps {
  questions: LoyloQuestion[];
  onUpdateQuestion: (index: number, updated: LoyloQuestion) => void;
  onDeleteQuestion: (index: number) => void;
  onDuplicateQuestion: (index: number) => void;
  onMoveQuestion: (fromIndex: number, toIndex: number) => void;
  onAddQuestion: (type?: LoyloQuestionType) => void;
  onBalanceScores: () => void;
  totalScore: number;
}

export const QuestionList: React.FC<QuestionListProps> = ({
  questions,
  onUpdateQuestion,
  onDeleteQuestion,
  onDuplicateQuestion,
  onMoveQuestion,
  onAddQuestion,
  onBalanceScores,
  totalScore,
}) => {
  return (
    <div className="space-y-6">
      {/* Header bar for Question Manager */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/20 backdrop-blur-2xl p-5 rounded-3xl border border-white/30 shadow-2xl text-white">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-300" />
            <span>2. 問題一覧・編集スタジオ（全 {questions.length} 問）</span>
          </h2>
          <p className="text-xs text-white/70 mt-0.5">
            各問題の問題形式、問題文、正解、解説を直接編集できます。
          </p>
        </div>

        {/* Total score & Balance button */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-white/70 block">合計配点</span>
            <span
              className={`text-lg font-extrabold ${
                totalScore === 100
                  ? 'text-emerald-300'
                  : totalScore > 0
                  ? 'text-amber-300'
                  : 'text-white/60'
              }`}
            >
              {totalScore} <span className="text-xs font-normal">/ 100 点</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onBalanceScores}
            disabled={questions.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl backdrop-blur-md transition-all shadow-md disabled:opacity-40 cursor-pointer"
            title="配点のある問題で100点満点になるよう均等配分します"
          >
            <Calculator className="w-3.5 h-3.5 text-amber-300" />
            <span>配点を均等割り</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {questions.length === 0 ? (
        <div className="bg-white/15 backdrop-blur-2xl rounded-3xl border-2 border-dashed border-white/30 p-12 text-center text-white shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-white/20 text-white flex items-center justify-center mx-auto mb-3 border border-white/30 shadow-md">
            <FileSpreadsheet className="w-6 h-6 text-amber-300" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">
            まだ問題がありません
          </h3>
          <p className="text-xs text-white/70 mb-6 max-w-sm mx-auto">
            上のソース自動生成機能を使うか、下の「問題を追加」ボタンから手動で問題を作成してください。
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => onAddQuestion('radio')}
              className="px-5 py-2.5 text-xs font-bold text-indigo-600 bg-white hover:bg-indigo-50 rounded-xl shadow-lg transition-all cursor-pointer"
            >
              + 単一選択問題を追加
            </button>
            <button
              onClick={() => onAddQuestion('short:text')}
              className="px-5 py-2.5 text-xs font-bold text-white bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl backdrop-blur-md transition-all cursor-pointer"
            >
              + 記述式問題を追加
            </button>
          </div>
        </div>
      ) : (
        /* Questions Cards List */
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={idx}
              totalCount={questions.length}
              onUpdate={(updated) => onUpdateQuestion(idx, updated)}
              onDelete={() => onDeleteQuestion(idx)}
              onDuplicate={() => onDuplicateQuestion(idx)}
              onMoveUp={() => onMoveQuestion(idx, idx - 1)}
              onMoveDown={() => onMoveQuestion(idx, idx + 1)}
            />
          ))}

          {/* Add Question Button */}
          <div className="flex items-center justify-center pt-2">
            <button
              type="button"
              onClick={() => onAddQuestion('radio')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-indigo-600 bg-white hover:bg-indigo-50 rounded-2xl shadow-xl transition-all cursor-pointer hover:scale-102"
            >
              <Plus className="w-4 h-4 text-indigo-600" />
              <span>新しい問題を追加</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
