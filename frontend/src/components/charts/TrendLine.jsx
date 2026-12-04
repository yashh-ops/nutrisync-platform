import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Tooltip in the app's own look. Hover on desktop, touch and hold on phones.
const tooltipStyle = { background: '#FCFCF7', border: '1px solid #E3E3D3', borderRadius: 10, fontSize: 12, fontFamily: '"IBM Plex Mono", monospace', boxShadow: '0 8px 24px rgba(28,56,38,0.12)' };

// A line over time. Points are only drawn where a value was logged; the line never invents values in between days.
export default function TrendLine({ data, valueLabel, unit = '' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#E3E3D3" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5F6659' }} interval="preserveStartEnd" />
        <YAxis width={44} domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#5F6659' }} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} ${unit}`.trim(), valueLabel]} />
        <Line dataKey="value" name={valueLabel} type="monotone" stroke="#294634" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={!reduce} animationDuration={900} />
      </LineChart>
    </ResponsiveContainer>
  );
}
