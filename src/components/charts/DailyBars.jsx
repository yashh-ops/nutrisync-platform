import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Tooltip in the app's own look. Hover on desktop, touch and hold on phones.
const tooltipStyle = { background: '#FCFCF7', border: '1px solid #E3E3D3', borderRadius: 10, fontSize: 12, fontFamily: '"IBM Plex Mono", monospace', boxShadow: '0 8px 24px rgba(28,56,38,0.12)' };

// One bar per day, with an optional line for that day's target. Days without records have `value: null`,
// so they show as empty space rather than as a bar of zero.
export default function DailyBars({ data, tick, valueLabel, targetLabel, unit = '' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#E3E3D3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={tick} tick={{ fontSize: 11, fill: '#5F6659' }} interval="preserveStartEnd" />
        <YAxis width={44} tick={{ fontSize: 11, fill: '#5F6659' }} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#EEF1E8' }} formatter={(v, name) => [`${v} ${unit}`.trim(), name]} labelFormatter={(date) => date} />
        <Bar dataKey="value" name={valueLabel} fill="#3F6B4D" radius={[5, 5, 0, 0]} maxBarSize={28} isAnimationActive={!reduce} animationDuration={800} />
        {targetLabel && <Line dataKey="target" name={targetLabel} type="stepAfter" stroke="#D9A441" strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={!reduce} animationDuration={800} />}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
