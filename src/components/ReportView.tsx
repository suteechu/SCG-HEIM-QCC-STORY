import React from 'react';
import { Award, Download, Heart, Printer } from 'lucide-react';
import { Criterion, Judge, QccTeamWithStats } from '../types/qcc';
import { exportQccCsv } from '../utils/qccExport';

interface ReportViewProps {
  activeYear: number;
  eventSubtitle: string;
  rankedTeams: QccTeamWithStats[];
  judges: Judge[];
  criteria: Criterion[];
  maxPossibleScore: number;
  popularAwardTeamId: string | null;
}

export const ReportView: React.FC<ReportViewProps> = ({
  activeYear,
  eventSubtitle,
  rankedTeams,
  judges,
  criteria,
  maxPossibleScore,
  popularAwardTeamId,
}) => {
  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto custom-scroll flex flex-col items-center">
      {/* Action Bar (Hidden when printing) */}
      <div className="w-full max-w-5xl flex justify-end gap-3 mb-4 no-print shrink-0">
        <button
          onClick={() => exportQccCsv(activeYear, rankedTeams, judges, criteria)}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase flex items-center gap-2 shadow"
        >
          <Download size={15} /> ดาวน์โหลด Excel (.CSV)
        </button>
        <button
          onClick={() => window.print()}
          className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-[#da291c] text-white text-xs font-black uppercase flex items-center gap-2 shadow-lg transition-all"
        >
          <Printer size={15} /> พิมพ์รายงานทางการ / บันทึก PDF
        </button>
      </div>

      {/* Printable Official A4 Sheet */}
      <div className="print-area w-full max-w-5xl bg-white text-slate-900 p-8 lg:p-12 shadow-2xl rounded-[2.5rem] border border-slate-200">
        {/* Document Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#da291c] rounded-2xl flex items-center justify-center text-white shadow-md">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-black text-[#da291c] uppercase tracking-[0.35em]">
                SCG HEIM • OFFICIAL AUDIT SUMMARY
              </p>
              <h1 className="text-2xl lg:text-3xl font-black uppercase font-heading tracking-tight">
                สรุปผลการตัดสิน QCC STORY ประจำปี {activeYear}
              </h1>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {eventSubtitle}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Report Version
            </p>
            <p className="text-base font-black font-mono-num">V9.0.Final</p>
            <p className="text-[10px] text-slate-400 font-semibold">
              วันที่พิมพ์: {new Date().toLocaleDateString('th-TH')}
            </p>
          </div>
        </div>

        {/* Summary Table */}
        <table className="w-full border-collapse text-left text-xs mb-8">
          <thead>
            <tr className="bg-slate-900 text-white uppercase text-[10px]">
              <th className="py-3 px-3 w-16 text-center rounded-tl-xl">อันดับ</th>
              <th className="py-3 px-3 w-20 text-center">รหัส</th>
              <th className="py-3 px-3">หัวข้อโครงการ QCC & ผู้รับผิดชอบ</th>
              {judges.map((j) => (
                <th key={j.id} className="py-3 px-2 text-center w-20" title={j.name}>
                  <div>{j.code}</div>
                  <div className="text-[8px] font-normal text-slate-300 truncate max-w-[72px] mx-auto">
                    {j.name}
                  </div>
                </th>
              ))}
              <th className="py-3 px-4 text-right w-28 rounded-tr-xl">
                เฉลี่ยรวม (/{maxPossibleScore})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 border-b border-slate-300">
            {rankedTeams.map((t, i) => {
              const medal =
                i === 0
                  ? '🥇 ชนะเลิศ'
                  : i === 1
                  ? '🥈 รองอันดับ 1'
                  : i === 2
                  ? '🥉 รองอันดับ 2'
                  : `${i + 1}`;
              const isPop = popularAwardTeamId === t.id;

              return (
                <tr key={t.id} className={i < 3 ? 'bg-amber-50/50 font-semibold' : ''}>
                  <td className="py-3.5 px-3 text-center font-black">{medal}</td>
                  <td className="py-3.5 px-3 text-center font-mono-num font-black text-[#da291c]">
                    {t.code}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{t.name}</span>
                      {isPop && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 text-[9px] font-black">
                          <Heart size={9} className="fill-pink-600" /> Popular Award
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      ผู้รับผิดชอบ: {t.parties} {t.department ? `(${t.department})` : ''}
                    </div>
                  </td>
                  {t.stats.judgeTotals.map((jt) => (
                    <td
                      key={jt.judge.id}
                      className="py-3.5 px-2 text-center font-mono-num text-slate-700"
                    >
                      {jt.scoredCount > 0 ? jt.total.toFixed(1) : '-'}
                    </td>
                  ))}
                  <td className="py-3.5 px-4 text-right font-mono-num text-base font-black text-slate-950">
                    {t.stats.avg.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Committee Signatures Block */}
        <div className="pt-6 border-t border-slate-200">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">
            ลงนามรับรองผลการตัดสินโดยคณะกรรมการ ({judges.length} ท่าน)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {judges.map((j) => (
              <div key={j.id} className="text-center pt-6">
                <div className="border-b border-dashed border-slate-400 mb-2 h-6" />
                <p className="text-xs font-black text-slate-800">{j.name}</p>
                <p className="text-[10px] text-slate-500">{j.role || j.code}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
