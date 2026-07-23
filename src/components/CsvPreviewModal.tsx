import React, { useState } from 'react';
import { X, Copy, Download, Table, FileCode, Check } from 'lucide-react';
import { LoyloQuestion } from '../types';
import {
  generateLoyloCsv,
  generateLoyloTsv,
  questionToRowArray,
  LOILO_CSV_HEADER,
  downloadLoyloCsvFile,
} from '../utils/loiloFormatter';

interface CsvPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: LoyloQuestion[];
}

export const CsvPreviewModal: React.FC<CsvPreviewModalProps> = ({
  isOpen,
  onClose,
  questions,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'raw'>('table');
  const [copiedTSV, setCopiedTSV] = useState(false);
  const [copiedCSV, setCopiedCSV] = useState(false);

  if (!isOpen) return null;

  const rawCsv = generateLoyloCsv(questions, true);
  const rawTsv = generateLoyloTsv(questions, false); // without header for direct paste into existing template

  const handleCopyTSV = () => {
    navigator.clipboard.writeText(rawTsv);
    setCopiedTSV(true);
    setTimeout(() => setCopiedTSV(false), 2000);
  };

  const handleCopyCSV = () => {
    navigator.clipboard.writeText(rawCsv);
    setCopiedCSV(true);
    setTimeout(() => setCopiedCSV(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900/85 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden text-white animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-5 bg-white/10 border-b border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 text-emerald-300 rounded-xl border border-white/20">
              <Table className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">ロイロノート テストデータプレビュー</h3>
              <p className="text-xs text-white/70">
                ロイロノートのCSVフォーマット通りに配置されたデータです
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 text-white/70 hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-3 bg-black/20 border-b border-white/15 flex flex-wrap items-center justify-between gap-3">
          {/* View Toggle */}
          <div className="flex bg-white/10 p-1 rounded-xl text-xs font-medium border border-white/15">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-700 font-bold shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>表（テーブル）表示</span>
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'raw'
                  ? 'bg-white text-indigo-700 font-bold shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>生テキスト (CSV/TSV)</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyTSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl transition-all shadow-md cursor-pointer"
              title="ロイロノートのExcel/スプレッドシートの入力欄へ直接貼り付けできます"
            >
              {copiedTSV ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-amber-300" />}
              <span>{copiedTSV ? 'コピー完了！' : 'テンプレートへ直貼りコピー (TSV)'}</span>
            </button>

            <button
              onClick={() => downloadLoyloCsvFile(questions)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-indigo-600 bg-white hover:bg-indigo-50 rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV保存 (UTF-8 BOM)</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-auto flex-1 bg-black/10 font-sans">
          {viewMode === 'table' ? (
            <div className="overflow-x-auto border border-white/20 rounded-2xl bg-white/95 text-slate-900 shadow-inner">
              <table className="w-full text-xs text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-300 font-bold">
                    <th className="p-2.5 border-r border-slate-300 text-center w-10">#</th>
                    <th className="p-2.5 border-r border-slate-300">問題形式 (Col A)</th>
                    <th className="p-2.5 border-r border-slate-300">問題 (Col B)</th>
                    <th className="p-2.5 border-r border-slate-300 text-center">解答必須 (C)</th>
                    <th className="p-2.5 border-r border-slate-300 text-center">配点 (D)</th>
                    <th className="p-2.5 border-r border-slate-300 text-center">正解の選択肢 (E)</th>
                    <th className="p-2.5 border-r border-slate-300">解説 (F)</th>
                    <th className="p-2.5">選択肢 / 正解 1, 2, 3... (G列以降)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {questions.map((q, idx) => {
                    const rowArr = questionToRowArray(q);
                    const colA = rowArr[0];
                    const colB = rowArr[1];
                    const colC = rowArr[2];
                    const colD = rowArr[3];
                    const colE = rowArr[4];
                    const colF = rowArr[5];
                    const colGPlus = rowArr.slice(6);

                    return (
                      <tr key={idx} className="hover:bg-indigo-50/50 transition-colors">
                        <td className="p-2.5 border-r border-slate-200 text-center font-bold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 font-mono font-semibold text-indigo-700">
                          {colA}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 max-w-xs whitespace-pre-wrap">
                          {colB}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-bold">
                          {colC}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-bold text-slate-900">
                          {colD}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-mono font-bold text-blue-700 bg-blue-50/50">
                          {colE}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 max-w-xs text-slate-600">
                          {colF}
                        </td>
                        <td className="p-2.5">
                          <div className="flex flex-wrap gap-1">
                            {colGPlus.length > 0 ? (
                              colGPlus.map((opt, oIdx) => (
                                <span
                                  key={oIdx}
                                  className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[11px]"
                                >
                                  {oIdx + 1}: {opt}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 italic">なし</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="relative">
              <textarea
                readOnly
                value={rawCsv}
                rows={16}
                className="w-full p-4 font-mono text-xs bg-black/40 text-emerald-300 rounded-2xl border border-white/20 focus:outline-none"
              />
              <button
                onClick={handleCopyCSV}
                className="absolute top-3 right-3 px-3.5 py-1.5 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl shadow-md cursor-pointer"
              >
                {copiedCSV ? 'コピー完了！' : '全テキストコピー'}
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white/10 border-t border-white/20 flex items-center justify-between text-xs text-white/70">
          <div>
            💡 ロイロノートのExcelテンプレートを開き、行をドラッグして「直貼りコピー (TSV)」でそのまま貼り付けることもできます。
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 font-bold text-white bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl transition-all cursor-pointer"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
