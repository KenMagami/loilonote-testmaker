import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Upload,
  X,
  SlidersHorizontal,
  FileCode,
  Plus,
  Minus,
  RotateCcw,
  Calculator,
  Grid,
} from 'lucide-react';
import { GenerateTestRequest, LoyloQuestionType } from '../types';

interface SourceUploaderProps {
  onGenerate: (req: GenerateTestRequest) => Promise<void>;
  isGenerating: boolean;
}

export const SourceUploader: React.FC<SourceUploaderProps> = ({
  onGenerate,
  isGenerating,
}) => {
  const [sourceText, setSourceText] = useState('');
  const [gradeLevel, setGradeLevel] = useState('中学校');
  const [subject, setSubject] = useState('理科');
  const [questionCount, setQuestionCount] = useState(5);
  const [defaultScore, setDefaultScore] = useState(20);
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<LoyloQuestionType[]>([]);

  // Per-type question counts state (どんな問題形式を何問出すか)
  const [useTypeBreakdown, setUseTypeBreakdown] = useState(false);
  const [typeCounts, setTypeCounts] = useState<Record<LoyloQuestionType, number>>({
    radio: 0,
    checkbox: 0,
    'short:text': 0,
    'short:number': 0,
    'short:math': 0,
    text: 0,
    questionOnly: 0,
  });

  // File Upload state
  const [file, setFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileMimeType, setFileMimeType] = useState<string | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setFileMimeType(selectedFile.type || 'application/octet-stream');

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      setFileBase64(base64Data);
      if (selectedFile.type.startsWith('image/')) {
        setFilePreviewUrl(result);
      } else {
        setFilePreviewUrl(null);
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFileBase64(null);
    setFileMimeType(null);
    setFilePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleTypeFilter = (type: LoyloQuestionType) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const getSumOfCounts = (counts: Record<LoyloQuestionType, number>): number => {
    return (Object.values(counts) as number[]).reduce((a, b) => a + (b || 0), 0);
  };

  const handleTypeCountChange = (type: LoyloQuestionType, count: number) => {
    const validCount = Math.max(0, Math.min(100, count));
    const nextCounts = { ...typeCounts, [type]: validCount };
    setTypeCounts(nextCounts);

    // Calculate total from breakdown
    const totalFromBreakdown = getSumOfCounts(nextCounts);
    if (totalFromBreakdown > 0) {
      setUseTypeBreakdown(true);
      setQuestionCount(Math.min(100, totalFromBreakdown));
    }
  };

  const handleDistributeEvenly = () => {
    const activeTypes =
      selectedTypes.length > 0
        ? selectedTypes
        : allQuestionTypes.map((t) => t.type);

    if (activeTypes.length === 0) return;

    const targetTotal = Math.max(1, Math.min(100, questionCount));
    const baseCount = Math.floor(targetTotal / activeTypes.length);
    let remainder = targetTotal % activeTypes.length;

    const newCounts: Record<LoyloQuestionType, number> = {
      radio: 0,
      checkbox: 0,
      'short:text': 0,
      'short:number': 0,
      'short:math': 0,
      text: 0,
      questionOnly: 0,
    };

    activeTypes.forEach((t) => {
      newCounts[t] = baseCount + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
    });

    setTypeCounts(newCounts);
    setUseTypeBreakdown(true);
  };

  const handleResetTypeBreakdown = () => {
    setTypeCounts({
      radio: 0,
      checkbox: 0,
      'short:text': 0,
      'short:number': 0,
      'short:math': 0,
      text: 0,
      questionOnly: 0,
    });
    setUseTypeBreakdown(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceText.trim() && !fileBase64) return;

    const totalBreakdown = getSumOfCounts(typeCounts);
    const hasBreakdown = useTypeBreakdown && totalBreakdown > 0;
    const finalQuestionCount = hasBreakdown ? totalBreakdown : questionCount;

    onGenerate({
      sourceText: sourceText.trim(),
      fileData:
        fileBase64 && fileMimeType
          ? { base64: fileBase64, mimeType: fileMimeType }
          : undefined,
      gradeLevel,
      subject,
      questionCount: Math.min(100, Math.max(1, finalQuestionCount)),
      defaultScore,
      questionTypes: selectedTypes,
      typeCounts: hasBreakdown ? typeCounts : undefined,
      additionalInstructions: additionalInstructions.trim(),
    });
  };

  const allQuestionTypes: {
    type: LoyloQuestionType;
    label: string;
    desc: string;
  }[] = [
    { type: 'radio', label: '単一選択 (radio)', desc: '正解が1つの選択問題' },
    { type: 'checkbox', label: '複数選択 (checkbox)', desc: '正解が複数の選択問題' },
    { type: 'short:text', label: '記述:文字列 (short:text)', desc: '単語・言葉の短文筆記' },
    { type: 'short:number', label: '記述:数値 (short:number)', desc: '数値のみの解答欄' },
    { type: 'short:math', label: '記述:数式 (short:math)', desc: 'LaTeX数式による解答欄' },
    { type: 'text', label: '自由記述 (text)', desc: '長文・思考記述問題' },
    { type: 'questionOnly', label: '指示/問題文のみ (questionOnly)', desc: 'リード文・図表の提示のみ' },
  ];

  const totalBreakdownSum = getSumOfCounts(typeCounts);

  return (
    <div className="bg-white/15 backdrop-blur-2xl rounded-3xl border border-white/25 shadow-2xl overflow-hidden mb-8 text-white">
      {/* Header Banner */}
      <div className="bg-white/10 p-5 border-b border-white/15 text-white">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <h2 className="text-lg font-bold">1. テスト作成用ソースの準備・AI自動生成</h2>
          </div>
          <p className="text-xs text-white/70">
            プロンプトの入力やプリント・黒板の写真アップロードからロイロノート用問題をAIが一発生成します（最大100問・形式別問題数の個別に設定可能）。
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Source Text & File Input area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Source Text Input */}
          <div className="lg:col-span-2 space-y-3">
            <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider">
              問題作成プロンプト
            </label>
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="例：【中学理科】「光の屈折と反射」についての基本から応用問題を作成してください。境界面、入射角、屈折角、全反射などの重要語句を含めた問題にしてください。"
              className="w-full h-44 p-3.5 text-sm bg-black/20 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-black/30 transition-all text-white placeholder-white/40 resize-none font-sans"
            />
          </div>

          {/* Right 1 Col: File & Image Upload */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider">
              資料・プリント画像添付（OCR対応）
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`h-44 border-2 border-dashed rounded-xl p-4 text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
                file
                  ? 'border-emerald-300 bg-emerald-500/20'
                  : 'border-white/30 bg-black/10 hover:border-white/60 hover:bg-black/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.txt,.md"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <div className="relative w-full h-full flex flex-col items-center justify-center">
                  {filePreviewUrl ? (
                    <img
                      src={filePreviewUrl}
                      alt="Uploaded preview"
                      className="max-h-24 rounded-lg object-contain mb-2 border border-white/20"
                    />
                  ) : (
                    <div className="p-3 bg-white/20 rounded-full text-white mb-2">
                      <FileCode className="w-6 h-6" />
                    </div>
                  )}
                  <p className="text-xs font-semibold text-white truncate max-w-full px-2">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-white/70">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFile();
                    }}
                    className="absolute top-0 right-0 p-1 bg-white/20 hover:bg-red-500 hover:text-white text-white rounded-full transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-white/70">
                  <div className="p-2.5 bg-white/10 rounded-full text-white group-hover:scale-110 transition-transform border border-white/20">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">
                      画像・PDF・ファイルをドラッグ＆ドロップ
                    </p>
                    <p className="text-[11px] text-white/60 mt-0.5">
                      プリント写真から文字を自動認識します
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Basic Parameters: Grade, Subject, Count (up to 100), Default Score (0, 1, 2...) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-2 border-t border-white/15">
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              対象学年
            </label>
            <select
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="w-full text-xs bg-black/20 border border-white/20 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              <option className="bg-slate-900 text-white" value="小学校">小学校</option>
              <option className="bg-slate-900 text-white" value="中学校">中学校</option>
              <option className="bg-slate-900 text-white" value="高等学校">高等学校</option>
              <option className="bg-slate-900 text-white" value="大学・一般">大学・一般</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              教科
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs bg-black/20 border border-white/20 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              <option className="bg-slate-900 text-white" value="国語">国語</option>
              <option className="bg-slate-900 text-white" value="数学・算数">数学・算数</option>
              <option className="bg-slate-900 text-white" value="英語">英語</option>
              <option className="bg-slate-900 text-white" value="理科">理科</option>
              <option className="bg-slate-900 text-white" value="社会">社会</option>
              <option className="bg-slate-900 text-white" value="情報・その他">情報・その他</option>
            </select>
          </div>

          {/* Question Count (Max 100) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-white/80">
                作成問題数 (1〜100問)
              </label>
              {useTypeBreakdown && totalBreakdownSum > 0 && (
                <span className="text-[10px] bg-amber-300 text-indigo-950 font-bold px-1.5 py-0.5 rounded-md">
                  形式指定: 計{totalBreakdownSum}問
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={100}
                value={useTypeBreakdown && totalBreakdownSum > 0 ? totalBreakdownSum : questionCount}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(100, Number(e.target.value)));
                  setQuestionCount(val);
                }}
                className="w-full text-xs bg-black/20 border border-white/20 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-white/50 font-extrabold text-base"
              />
            </div>
            {/* Quick Presets */}
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              <span className="text-[10px] text-white/60">目安:</span>
              {[5, 10, 20, 50, 100].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setQuestionCount(num)}
                  className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                    questionCount === num && !useTypeBreakdown
                      ? 'bg-amber-300 text-indigo-950 font-bold border-amber-300'
                      : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/20'
                  }`}
                >
                  {num}問
                </button>
              ))}
            </div>
          </div>

          {/* Default Score (Free input e.g. 0, 1, 2, 5, 10...) */}
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              1問あたりの基本配点 (自由入力)
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={defaultScore}
                onChange={(e) => setDefaultScore(Number(e.target.value))}
                className="w-full text-xs bg-black/20 border border-white/20 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-white/50 font-extrabold text-base"
              />
              <span className="absolute right-3 top-2.5 text-xs text-white/60 font-bold">
                点
              </span>
            </div>
            {/* Quick score buttons */}
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              <span className="text-[10px] text-white/60">例:</span>
              {[0, 1, 2, 5, 10, 20].map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setDefaultScore(sc)}
                  className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                    defaultScore === sc
                      ? 'bg-emerald-400 text-indigo-950 font-bold border-emerald-400'
                      : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/20'
                  }`}
                >
                  {sc}点
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feature 3: Question Type Breakdown (どんな問題形式の問題を何問出すか) */}
        <div className="bg-black/20 backdrop-blur-md p-5 rounded-2xl border border-white/15 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/15 pb-3">
            <div>
              <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Grid className="w-4 h-4 text-amber-300" />
                <span>出題形式ごとの問題数指定（個別内訳設定）</span>
              </h3>
              <p className="text-[11px] text-white/70 mt-0.5">
                ラジオ選択、複数選択、記述式など、問題形式ごとに作成したい問題数をそれぞれ指定できます。
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDistributeEvenly}
                className="px-3 py-1 text-xs bg-white/15 hover:bg-white/25 text-white font-semibold rounded-xl border border-white/25 transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                title="現在の合計問題数を、選択中または全形式に均等に割り振ります"
              >
                <Calculator className="w-3.5 h-3.5 text-amber-300" />
                <span>均等割り当て</span>
              </button>

              {useTypeBreakdown && (
                <button
                  type="button"
                  onClick={handleResetTypeBreakdown}
                  className="px-3 py-1 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-200 font-semibold rounded-xl border border-red-300/30 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>リセット</span>
                </button>
              )}
            </div>
          </div>

          {/* Type count inputs grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {allQuestionTypes.map(({ type, label, desc }) => {
              const currentCount = typeCounts[type] || 0;
              return (
                <div
                  key={type}
                  className={`p-3 rounded-xl border transition-all ${
                    currentCount > 0
                      ? 'bg-white/20 border-white shadow-md'
                      : 'bg-white/5 border-white/15 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-white truncate" title={label}>
                      {label.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-white/60 font-mono">
                      {type}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/60 mb-2.5 truncate">{desc}</p>

                  <div className="flex items-center justify-between bg-black/30 rounded-lg p-1 border border-white/10">
                    <button
                      type="button"
                      onClick={() => handleTypeCountChange(type, currentCount - 1)}
                      disabled={currentCount <= 0}
                      className="w-7 h-7 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-md disabled:opacity-30 cursor-pointer transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={currentCount}
                      onChange={(e) =>
                        handleTypeCountChange(type, Number(e.target.value))
                      }
                      className="w-12 text-center text-xs font-bold text-amber-300 bg-transparent focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => handleTypeCountChange(type, currentCount + 1)}
                      className="w-7 h-7 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-md cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Instructions Option */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white font-semibold transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {showAdvanced
                ? 'AIへの詳細指示をたたむ'
                : '難易度・問題傾向の追加指示を入力'}
            </span>
          </button>

          {showAdvanced && (
            <div className="mt-3 p-4 bg-black/20 backdrop-blur-md rounded-2xl border border-white/15 text-white space-y-3">
              <label className="block text-xs font-semibold text-white/90">
                AIへの追加指示（難易度や特定の出題方向）
              </label>
              <input
                type="text"
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
                placeholder="例：引っ掛け問題を1問含める、英語は和訳選択をメインにする、0点・1点などの部分点問題を入れる"
                className="w-full text-xs bg-black/20 border border-white/20 rounded-xl p-2.5 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isGenerating || (!sourceText.trim() && !fileBase64)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-3.5 text-base font-extrabold text-indigo-700 bg-white hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-2xl shadow-xl hover:shadow-2xl transition-all cursor-pointer hover:scale-102"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-5 h-5 animate-spin text-indigo-600" />
                <span>作成中...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>作成</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
