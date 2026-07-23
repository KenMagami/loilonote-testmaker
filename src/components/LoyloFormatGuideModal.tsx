import React from 'react';
import { X, HelpCircle, FileSpreadsheet, CheckCircle, Info } from 'lucide-react';

interface LoyloFormatGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoyloFormatGuideModal: React.FC<LoyloFormatGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900/85 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-white animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-white/10 border-b border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 text-amber-300 rounded-xl border border-white/20">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">ロイロノート テストテンプレートCSV仕様解説</h3>
              <p className="text-xs text-white/70">
                ロイロノート・スクール公式のデータ列構成と各問題形式ルール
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

        {/* Content Body */}
        <div className="p-6 overflow-auto flex-1 space-y-6 text-white/90 text-xs sm:text-sm font-sans">
          {/* Overview Note */}
          <div className="p-4 bg-black/20 border border-white/20 rounded-2xl text-white text-xs flex items-start gap-3 backdrop-blur-md">
            <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold mb-1 text-white">ロイロノートCSVの列順序（全共通）:</strong>
              1. <code>問題形式</code> (A列) | 2. <code>問題</code> (B列) | 3. <code>解答必須</code> (C列) | 4. <code>配点</code> (D列) | 5. <code>正解の選択肢</code> (E列) | 6. <code>解説</code> (F列) | 7. <code>選択肢 or 正解 1, 2, 3...</code> (G列以降)
            </div>
          </div>

          {/* Specification Table */}
          <div className="overflow-x-auto border border-white/20 rounded-2xl bg-white/95 text-slate-900 shadow-inner">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-300 font-bold">
                  <th className="p-3 border-r border-slate-300">問題形式 (Col A)</th>
                  <th className="p-3 border-r border-slate-300">問題文 (Col B)</th>
                  <th className="p-3 border-r border-slate-300 text-center">必須 (C)</th>
                  <th className="p-3 border-r border-slate-300 text-center">配点 (D)</th>
                  <th className="p-3 border-r border-slate-300 text-center">正解の選択肢 (E)</th>
                  <th className="p-3 border-r border-slate-300">解説 (F)</th>
                  <th className="p-3">G列以降の入力データ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-slate-700">questionOnly</td>
                  <td className="p-3 border-r border-slate-200">問題・大問の指示文</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">問題文や解説以外は無視されます</td>
                  <td className="p-3 text-slate-400 italic">空欄</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-blue-700">radio</td>
                  <td className="p-3 border-r border-slate-200">単一選択問題文</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">10</td>
                  <td className="p-3 border-r border-slate-200 text-center font-mono font-bold text-blue-700">1</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">解説コメント</td>
                  <td className="p-3 font-mono text-[11px]">選択肢1, 選択肢2, 選択肢3, 選択肢4...</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-indigo-700">checkbox</td>
                  <td className="p-3 border-r border-slate-200">複数選択問題文</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">10</td>
                  <td className="p-3 border-r border-slate-200 text-center font-mono font-bold text-indigo-700">1,3</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">解説コメント</td>
                  <td className="p-3 font-mono text-[11px]">選択肢1, 選択肢2, 選択肢3, 選択肢4...</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-emerald-700">short:text</td>
                  <td className="p-3 border-r border-slate-200">文字列の短文記述</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">10</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">解説コメント</td>
                  <td className="p-3 font-mono text-[11px]">正解文字列1, 正解文字列2 (許容範囲)</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-teal-700">short:number</td>
                  <td className="p-3 border-r border-slate-200">数値の短文記述</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">10</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">解説コメント</td>
                  <td className="p-3 font-mono text-[11px]">正解数値1, 正解数値2 (例: 10, 10.0)</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-purple-700">short:math</td>
                  <td className="p-3 border-r border-slate-200">数式の短文記述</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">10</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">解説コメント</td>
                  <td className="p-3 font-mono text-[11px]">LaTeX形式数式 (例: 2x+3y=10, \frac&#123;1&#125;&#123;2&#125;)</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-amber-700">text (採点有り)</td>
                  <td className="p-3 border-r border-slate-200">自由記述問題</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold text-amber-700">10</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">配点を指定した場合、自動で採点有りになります</td>
                  <td className="p-3 text-slate-400 italic">空欄</td>
                </tr>

                <tr>
                  <td className="p-3 border-r border-slate-200 font-mono font-bold text-amber-700">text (採点無し)</td>
                  <td className="p-3 border-r border-slate-200">自由記述課題</td>
                  <td className="p-3 border-r border-slate-200 text-center font-bold">1</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">空欄</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-center text-slate-400">-</td>
                  <td className="p-3 border-r border-slate-200 text-slate-600">配点を指定しない場合、採点無しになります</td>
                  <td className="p-3 text-slate-400 italic">空欄</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white/10 border-t border-white/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 font-bold text-indigo-600 bg-white hover:bg-indigo-50 rounded-xl transition-all text-xs cursor-pointer shadow-md"
          >
            理解しました
          </button>
        </div>
      </div>
    </div>
  );
};
