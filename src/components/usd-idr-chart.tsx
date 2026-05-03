"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from "recharts";
import { TrendingUp, TrendingDown, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChartProps {
  data: { date: string; value: number }[];
  benchmark: number;
}

export function USDIDRChart({ data, benchmark }: ChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="premium-card p-6 text-center text-muted-foreground text-sm">
        Loading chart...
      </div>
    );
  }

  const lastValue = data[data.length - 1].value;
  const firstValue = data[0].value;
  const totalChange = lastValue - firstValue;
  const totalChangePct = (totalChange / firstValue) * 100;

  // Apakah rupiah lagi tembus APBN?
  const isAboveAPBN = lastValue > benchmark;
  const deviationPct = ((lastValue - benchmark) / benchmark) * 100;

  // Untuk shading: area di atas APBN line (warning zone)
  // Recharts ReferenceArea perlu y1 & y2 — kita pake max value sebagai y2
  const chartMax = Math.max(...data.map((d) => d.value), benchmark) + 200;

  // Dynamic "so what" message berdasarkan deviation
  let soWhatTitle = "";
  let soWhatMsg = "";
  let soWhatType: "danger" | "warning" | "info" | "success" = "info";

  if (deviationPct > 5) {
    soWhatType = "danger";
    soWhatTitle = "Tekanan rupiah cukup tinggi";
    soWhatMsg = `Rupiah lemah ${deviationPct.toFixed(1)}% dari APBN. Dampak konkret: subsidi BBM membengkak, utang luar negeri makin mahal dalam rupiah, harga gadget/skincare impor naik ~${(deviationPct * 1.2).toFixed(0)}%, BI kemungkinan tahan suku bunga (cicilan KPR/KTA stuck mahal).`;
  } else if (deviationPct > 2) {
    soWhatType = "warning";
    soWhatTitle = "Rupiah mulai tertekan";
    soWhatMsg = `Lemah ${deviationPct.toFixed(1)}% dari APBN. Dampak mulai kerasa di harga barang impor (gadget, subscription Netflix/Spotify yang quoted USD). Belum darurat, tapi BI mulai intervensi pake cadangan devisa.`;
  } else if (deviationPct > 0) {
    soWhatType = "info";
    soWhatTitle = "Rupiah sedikit melemah";
    soWhatMsg = `Lemah ${deviationPct.toFixed(1)}% dari APBN — masih dalam toleransi normal. Harga barang impor relatif stabil. Pemerintah & BI belum perlu action khusus.`;
  } else {
    soWhatType = "success";
    soWhatTitle = "Rupiah dalam kondisi sehat";
    soWhatMsg = `Sesuai atau lebih kuat dari asumsi APBN. Subsidi & utang LN terkendali, daya beli rupiah terjaga, ruang kebijakan moneter BI lebih luas.`;
  }

  const soWhatStyles = {
    danger: { bg: "bg-danger-bg", border: "border-danger/30", text: "text-danger-fg", icon: AlertTriangle },
    warning: { bg: "bg-warning-bg", border: "border-warning/30", text: "text-warning-fg", icon: AlertTriangle },
    info: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-900", icon: Info },
    success: { bg: "bg-success-bg", border: "border-success/30", text: "text-success-fg", icon: Info },
  };
  const sw = soWhatStyles[soWhatType];
  const SoWhatIcon = sw.icon;

  return (
    <div className="premium-card p-6 animate-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h3 className="text-base font-semibold font-display">USD / IDR</h3>
          <p className="text-xs text-muted-foreground">30 hari terakhir</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-brand" />
            <span className="text-muted-foreground">Realtime</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0 border-t-2 border-dashed border-danger" />
            <span className="text-muted-foreground">APBN 2026</span>
          </div>
          {isAboveAPBN && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-danger/20 rounded-sm border border-danger/40" />
              <span className="text-muted-foreground">Zona waspada</span>
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 30, right: 70, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(221 83% 53%)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="hsl(221 83% 53%)" stopOpacity={0} />
              </linearGradient>
              {/* Pattern untuk warning zone (di atas APBN) */}
              <pattern id="warningPattern" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                <rect width="8" height="8" fill="hsl(0 86% 97%)" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="hsl(0 84% 60%)" strokeWidth="0.8" strokeOpacity="0.25" />
              </pattern>
            </defs>

            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={30}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              domain={[
                (dataMin: number) => Math.min(dataMin, benchmark) - 200,
                (dataMax: number) => Math.max(dataMax, benchmark) + 200,
              ]}
              tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
            />

            <Tooltip
              contentStyle={{
                background: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                fontSize: "12px",
                padding: "8px 12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
              formatter={(value: number) => [`Rp ${value.toLocaleString("id-ID")}`, "USD/IDR"]}
            />

            {/* Warning zone shading (di atas APBN line) */}
            <ReferenceArea
              y1={benchmark}
              y2={chartMax}
              fill="url(#warningPattern)"
              fillOpacity={0.6}
              ifOverflow="extendDomain"
            />

            {/* APBN reference line */}
            <ReferenceLine
              y={benchmark}
              stroke="hsl(0 84% 60%)"
              strokeDasharray="6 4"
              strokeWidth={1.5}
              label={{
                value: `🇮🇩 APBN 2026: Rp ${benchmark.toLocaleString("id-ID")}`,
                position: "insideTopLeft",
                fontSize: 11,
                fontWeight: 600,
                fill: "hsl(0 74% 42%)",
                offset: 10,
              }}
            />

            {/* Main line */}
            <Area
              type="monotone"
              dataKey="value"
              stroke="hsl(221 83% 53%)"
              strokeWidth={2.5}
              fill="url(#colorValue)"
              dot={false}
              activeDot={{ r: 5, fill: "hsl(221 83% 53%)", stroke: "white", strokeWidth: 2 }}
            />

            {/* Last price tag floating - posisinya di kanan, dynamic */}
            <ReferenceLine
              x={data[data.length - 1].date}
              stroke="transparent"
              label={({ viewBox }: any) => {
                const { x, y } = viewBox || { x: 0, y: 0 };
                // Cari y position dari last value
                const yScale = data.length;
                return (
                  <g>
                    <rect
                      x={x + 8}
                      y={20}
                      width={90}
                      height={28}
                      rx={6}
                      fill="hsl(221 83% 53%)"
                    />
                    <text
                      x={x + 53}
                      y={37}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="white"
                    >
                      Rp {lastValue.toLocaleString("id-ID")}
                    </text>
                  </g>
                );
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Quick stats below chart */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-muted-foreground">30 hari</p>
            <p className={cn(
              "font-bold tabular-nums flex items-center gap-1",
              totalChange > 0 ? "text-danger-fg" : "text-success-fg"
            )}>
              {totalChange > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {totalChange > 0 ? "+" : ""}{totalChange.toLocaleString("id-ID")} ({totalChangePct > 0 ? "+" : ""}{totalChangePct.toFixed(2)}%)
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">vs APBN</p>
            <p className={cn(
              "font-bold tabular-nums",
              isAboveAPBN ? "text-danger-fg" : "text-success-fg"
            )}>
              {isAboveAPBN ? "+" : ""}{(lastValue - benchmark).toLocaleString("id-ID")} ({deviationPct > 0 ? "+" : ""}{deviationPct.toFixed(2)}%)
            </p>
          </div>
        </div>
      </div>

      {/* SO WHAT explanation - dynamic berdasarkan deviation */}
      <div className={cn("mt-4 rounded-xl border p-4", sw.bg, sw.border)}>
        <div className="flex items-start gap-2">
          <SoWhatIcon className={cn("w-4 h-4 mt-0.5 flex-shrink-0", sw.text)} />
          <div className="flex-1">
            <p className={cn("text-xs font-bold uppercase tracking-wider mb-1.5", sw.text)}>
              💭 So What? — {soWhatTitle}
            </p>
            <p className={cn("text-sm leading-relaxed", sw.text)}>
              {soWhatMsg}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
