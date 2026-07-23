import React from 'react';
import {
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Plus,
  CheckCircle2,
  Circle,
  CheckSquare,
  Square,
  HelpCircle,
  Code2,
} from 'lucide-react';
import { LoyloQuestion, LoyloQuestionType } from '../types';

interface QuestionCardProps {
  question: LoyloQuestion;
  index: number;
  totalCount: number;
  onUpdate: (updated: LoyloQuestion) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  totalCount,
  onUpdate,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
}) => {
  const isQuestionOnly = question.type === 'questionOnly';
  const isText = question.type === 'text';
  const isRadio = question.type === 'radio';
  const isCheckbox = question.type === 'checkbox';
  const isShort = question.type.startsWith('short:');

  // Change question type handler
  const handleTypeChange = (newType: LoyloQuestionType) => {
    let newChoices = [...question.choices];
    let newCorrect = [...question.correctChoiceIndices];

    if (newType === 'questionOnly') {
      newChoices = [];
      newCorrect = [];
    } else if (newType === 'text') {
      newChoices = [];
      newCorrect = [];
    } else if (newType === 'radio' && newChoices.length === 0) {
      newChoices = ['選択肢 1', '選択肢 2', '選択肢 3', '選択肢 4'];
      newCorrect = [1];
    } else if (newType === 'checkbox' && newChoices.length === 0) {
      newChoices = ['選択肢 1', '選択肢 2', '選択肢 3', '選択肢 4'];
      newCorrect = [1, 3];
    } else if (newType.startsWith('short:') && newChoices.length === 0) {
      newChoices = ['正解1'];
      newCorrect = [];
    }

    onUpdate({
      ...question,
      type: newType,
      choices: newChoices,
      correctChoiceIndices: newCorrect,
      score: newType === 'questionOnly' ? null : question.score ?? 10,
    });
  };

  // Option text change handler
  const handleChoiceTextChange = (cIndex: number, value: string) => {
    const updated = [...question.choices];
    updated[cIndex] = value;
    onUpdate({ ...question, choices: updated });
  };

  // Add new choice / acceptable answer
  const handleAddChoice = () => {
    const defaultVal = isShort ? `正解${question.choices.length + 1}` : `選択肢 ${question.choices.length + 1}`;
    onUpdate({
      ...question,
      choices: [...question.choices, defaultVal],
    });
  };

  // Delete choice
  const handleDeleteChoice = (cIndex: number) => {
    const target1Based = cIndex + 1;
    const updatedChoices = question.choices.filter((_, i) => i !== cIndex);
    // Shift correctChoiceIndices
    const updatedCorrect = question.correctChoiceIndices
      .filter((idx) => idx !== target1Based)
      .map((idx) => (idx > target1Based ? idx - 1 : idx));

    onUpdate({
      ...question,
      choices: updatedChoices,
      correctChoiceIndices: updatedCorrect,
    });
  };

  // Toggle correct choice index for radio (1 answer) or checkbox (multiple)
  const handleToggleCorrectChoice = (cIndex: number) => {
    const target1Based = cIndex + 1;
    if (isRadio) {
      onUpdate({ ...question, correctChoiceIndices: [target1Based] });
    } else if (isCheckbox) {
      let updated: number[];
      if (question.correctChoiceIndices.includes(target1Based)) {
        updated = question.correctChoiceIndices.filter((i) => i !== target1Based);
      } else {
        updated = [...question.correctChoiceIndices, target1Based];
      }
      onUpdate({ ...question, correctChoiceIndices: updated });
    }
  };

  // Type Badge Colors for Frosted Glass
  const getTypeBadgeClass = (type: LoyloQuestionType) => {
    switch (type) {
      case 'questionOnly':
        return 'bg-white/20 text-white border-white/30';
      case 'radio':
        return 'bg-sky-400/25 text-sky-100 border-sky-300/40';
      case 'checkbox':
        return 'bg-purple-400/25 text-purple-100 border-purple-300/40';
      case 'short:text':
        return 'bg-emerald-400/25 text-emerald-100 border-emerald-300/40';
      case 'short:number':
        return 'bg-teal-400/25 text-teal-100 border-teal-300/40';
      case 'short:math':
        return 'bg-indigo-400/25 text-indigo-100 border-indigo-300/40';
      case 'text':
        return 'bg-amber-400/25 text-amber-100 border-amber-300/40';
      default:
        return 'bg-white/20 text-white border-white/30';
    }
  };

  return (
    <div className="bg-white/15 backdrop-blur-2xl rounded-3xl border border-white/25 shadow-2xl p-5 mb-4 hover:border-white/40 transition-all text-white group">
      {/* Top Bar: Question Index, Type Selector, Score, Required, Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/15 mb-4">
        <div className="flex items-center gap-2.5">
          {/* Question Number Badge */}
          <span className="w-8 h-8 rounded-xl bg-white text-indigo-600 font-extrabold text-xs flex items-center justify-center shadow-md">
            Q{index + 1}
          </span>

          {/* Question Type Select */}
          <select
            value={question.type}
            onChange={(e) => handleTypeChange(e.target.value as LoyloQuestionType)}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-white/50 ${getTypeBadgeClass(
              question.type
            )}`}
          >
            <option className="bg-slate-900 text-white" value="radio">単一選択 (radio)</option>
            <option className="bg-slate-900 text-white" value="checkbox">複数選択 (checkbox)</option>
            <option className="bg-slate-900 text-white" value="short:text">記述:文字列 (short:text)</option>
            <option className="bg-slate-900 text-white" value="short:number">記述:数値 (short:number)</option>
            <option className="bg-slate-900 text-white" value="short:math">記述:数式 (short:math)</option>
            <option className="bg-slate-900 text-white" value="text">自由記述 (text)</option>
            <option className="bg-slate-900 text-white" value="questionOnly">指示文のみ (questionOnly)</option>
          </select>
        </div>

        {/* Right Controls: Score, Required Checkbox, Reorder & Delete */}
        <div className="flex items-center gap-3">
          {!isQuestionOnly && (
            <>
              {/* Score Input */}
              <div className="flex items-center gap-1.5 bg-black/20 border border-white/20 rounded-xl px-2.5 py-1 text-xs">
                <span className="text-white/70 font-medium">配点:</span>
                <input
                  type="number"
                  min={0}
                  value={question.score ?? ''}
                  onChange={(e) =>
                    onUpdate({
                      ...question,
                      score: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  placeholder="なし"
                  className="w-12 text-center font-bold text-white bg-transparent focus:outline-none"
                />
                <span className="text-white/70">点</span>
              </div>

              {/* Required Toggle */}
              <label className="flex items-center gap-1.5 text-xs text-white/90 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => onUpdate({ ...question, required: e.target.checked })}
                  className="rounded border-white/30 text-indigo-500 focus:ring-white/50 w-4 h-4 bg-black/20"
                />
                <span className="font-medium">解答必須</span>
              </label>
            </>
          )}

          {/* Action Icons */}
          <div className="flex items-center gap-1 border-l border-white/20 pl-2">
            <button
              onClick={onMoveUp}
              disabled={index === 0}
              className="p-1.5 text-white/60 hover:text-white disabled:opacity-20 rounded-lg hover:bg-white/20 transition-colors"
              title="上へ移動"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              onClick={onMoveDown}
              disabled={index === totalCount - 1}
              className="p-1.5 text-white/60 hover:text-white disabled:opacity-20 rounded-lg hover:bg-white/20 transition-colors"
              title="下へ移動"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              onClick={onDuplicate}
              className="p-1.5 text-white/60 hover:text-white rounded-lg hover:bg-white/20 transition-colors"
              title="問題の複製"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 text-white/60 hover:text-red-300 rounded-lg hover:bg-red-500/20 transition-colors"
              title="問題を削除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Question Text Textarea */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-white/80 mb-1">
            {isQuestionOnly ? '問題・指示文' : '問題文'}
          </label>
          <textarea
            value={question.question}
            onChange={(e) => onUpdate({ ...question, question: e.target.value })}
            placeholder={
              isQuestionOnly
                ? '【指示】以下の問題に答えなさい。'
                : '問題文を入力してください...'
            }
            rows={2}
            className="w-full text-xs sm:text-sm p-3.5 bg-black/20 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-black/30 transition-all font-sans text-white placeholder-white/40 resize-y"
          />
        </div>

        {/* Radio & Checkbox Choices List */}
        {(isRadio || isCheckbox) && (
          <div className="space-y-2.5 bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/15">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-white/90">
                選択肢と正解（{isRadio ? 'ラジオボタンで正解1つ選択' : 'チェックボックスで正解を複数選択'}）
              </span>
              <button
                type="button"
                onClick={handleAddChoice}
                className="inline-flex items-center gap-1 text-xs text-amber-300 font-bold hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>選択肢を追加</span>
              </button>
            </div>

            <div className="space-y-2">
              {question.choices.map((choice, cIndex) => {
                const choice1Based = cIndex + 1;
                const isCorrect = question.correctChoiceIndices.includes(choice1Based);

                return (
                  <div key={cIndex} className="flex items-center gap-2.5">
                    {/* Correct Choice Toggle Icon */}
                    <button
                      type="button"
                      onClick={() => handleToggleCorrectChoice(cIndex)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isCorrect
                          ? 'text-white bg-emerald-500/50 border border-emerald-300/50'
                          : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
                      }`}
                      title={isCorrect ? '正解として指定中' : 'クリックして正解に指定'}
                    >
                      {isRadio ? (
                        isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )
                      ) : isCorrect ? (
                        <CheckSquare className="w-4 h-4 text-emerald-300" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>

                    <span className="text-xs font-mono font-bold text-white/70 min-w-5">
                      {choice1Based}.
                    </span>

                    {/* Choice Input */}
                    <input
                      type="text"
                      value={choice}
                      onChange={(e) => handleChoiceTextChange(cIndex, e.target.value)}
                      placeholder={`選択肢 ${choice1Based}`}
                      className={`flex-1 text-xs sm:text-sm p-2.5 rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-white/50 ${
                        isCorrect
                          ? 'border-emerald-300/60 bg-emerald-500/20 font-semibold text-white'
                          : 'border-white/20 bg-black/20 text-white placeholder-white/40'
                      }`}
                    />

                    {/* Remove choice */}
                    {question.choices.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteChoice(cIndex)}
                        className="p-1.5 text-white/40 hover:text-red-300 rounded-lg hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Short Answer Acceptable Variants List */}
        {isShort && (
          <div className="space-y-2.5 bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/15">
            <div className="flex items-center justify-between mb-1">
              <div>
                <span className="text-xs font-bold text-white/90">正解・許容表記パターン（G列以降に入力）</span>
                <p className="text-[11px] text-white/60">
                  {question.type === 'short:math'
                    ? 'LaTeX形式の正解（例: \\frac{1}{2}, x^2+1）を入力できます'
                    : '表記揺れ（大文字小文字・半角全角など）に対応するため複数登録できます'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddChoice}
                className="inline-flex items-center gap-1 text-xs text-amber-300 font-bold hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>正解パターン追加</span>
              </button>
            </div>

            <div className="space-y-2">
              {question.choices.map((choice, cIndex) => (
                <div key={cIndex} className="flex items-center gap-2.5">
                  <span className="text-xs font-mono font-bold text-white/70 min-w-12">
                    正解 {cIndex + 1}:
                  </span>
                  <input
                    type="text"
                    value={choice}
                    onChange={(e) => handleChoiceTextChange(cIndex, e.target.value)}
                    placeholder={
                      question.type === 'short:math'
                        ? '例: 2x+3y=10 または \\frac{1}{2}'
                        : '正解の文字列・数値'
                    }
                    className="flex-1 text-xs sm:text-sm p-2.5 bg-black/20 border border-white/20 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                  {question.choices.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteChoice(cIndex)}
                      className="p-1.5 text-white/40 hover:text-red-300 rounded-lg hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Free text note */}
        {isText && (
          <div className="p-3 bg-amber-500/20 border border-amber-300/30 rounded-xl text-xs text-amber-100 flex items-start gap-2 backdrop-blur-md">
            <HelpCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <strong>自由記述問題:</strong> ロイロノートの仕様上、配点を指定すると「採点有り」、配点を空欄にすると「採点無し」の自由記述課題になります。選択肢・正解設定は不要です。
            </div>
          </div>
        )}

        {/* Explanation / Commentary Field */}
        <div>
          <label className="block text-xs font-semibold text-white/80 mb-1">
            解説（採点時・振り返り時に生徒へ表示されるメッセージ）
          </label>
          <input
            type="text"
            value={question.explanation}
            onChange={(e) => onUpdate({ ...question, explanation: e.target.value })}
            placeholder="解説や採点基準・ヒントなどを入力..."
            className="w-full text-xs p-2.5 bg-black/20 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/50 text-white placeholder-white/40"
          />
        </div>
      </div>
    </div>
  );
};
