import React from 'react';
import { Sparkles, Download, Copy, FileSpreadsheet, HelpCircle, RefreshCw } from 'lucide-react';

interface HeaderProps {
  totalQuestions: number;
  totalScore: number;
  onOpenPreview: () => void;
  onOpenGuide: () => void;
  onDownloadCsv: () => void;
  onCopyTsv: () => void;
  copied: boolean;
  onResetQuestions: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalQuestions,
  totalScore,
  onOpenPreview,
  onOpenGuide,
  onDownloadCsv,
  onCopyTsv,
  copied,
  onResetQuestions,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/20 backdrop-blur-xl border-b border-white/30 shadow-lg text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white text-indigo-600 flex items-center justify-center shadow-lg font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight">
                  ロイロノート テスト作成ツール
                </h1>
                <span className="px-2.5 py-0.5 text-[11px] font-bold bg-white/20 text-white rounded-full border border-white/30 backdrop-blur-md">
                  ロイロノート対応
                </span>
              </div>
              <p className="text-xs text-white/70">
                テストテンプレートCSV作成・AI問題自動生成メーカー
              </p>
            </div>
          </div>

          {/* Quick Stats & Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Stats badges */}
            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-xl px-3 py-1.5 text-xs text-white/90 font-medium border border-white/20 gap-3 shadow-inner">
              <div>
                問数: <span className="font-bold text-white">{totalQuestions}</span> 問
              </div>
              <div className="h-3 w-px bg-white/25"></div>
              <div>
                合計配点:{' '}
                <span
                  className={`font-bold ${
                    totalScore === 100
                      ? 'text-emerald-300'
                      : totalScore > 0
                      ? 'text-amber-300'
                      : 'text-white/60'
                  }`}
                >
                  {totalScore}
                </span>{' '}
                点
              </div>
            </div>

            {/* Guide Help Button */}
            <button
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl backdrop-blur-md transition-all shadow-md cursor-pointer"
              title="ロイロノートのフォーマット説明を見る"
            >
              <HelpCircle className="w-3.5 h-3.5 text-white/80" />
              <span>フォーマット仕様</span>
            </button>

            {/* Preview CSV */}
            <button
              onClick={onOpenPreview}
              disabled={totalQuestions === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl backdrop-blur-md disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
              <span>プレビュー</span>
            </button>

            {/* Copy TSV */}
            <button
              onClick={onCopyTsv}
              disabled={totalQuestions === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-white/30 hover:bg-white/40 border border-white/30 rounded-xl backdrop-blur-md disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md cursor-pointer"
              title="ロイロノートのテンプレートへ直貼り用にクリップボードへコピー"
            >
              <Copy className="w-3.5 h-3.5 text-amber-200" />
              <span>{copied ? 'コピー完了！' : '直貼りコピー'}</span>
            </button>

            {/* Download CSV Button */}
            <button
              onClick={onDownloadCsv}
              disabled={totalQuestions === 0}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-indigo-600 bg-white hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSVダウンロード</span>
            </button>

            {totalQuestions > 0 && (
              <button
                onClick={onResetQuestions}
                className="p-1.5 text-white/60 hover:text-white rounded-lg hover:bg-white/20 transition-colors"
                title="全問題クリア"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
