import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// One bar per day, with an optional line for that day's target. Days without records have `value: null`,
// so they show as empty space rather than as a bar of zero.
export default function DailyBars({ data, tick, valueLabel, targetLabel, unit = '' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#E2E1D2" vertical={false} />
        <XAxis dataKey="date" tickFormatter={tick} tick={{ fontSize: 11, fill: '#5F6B5A' }} interval="preserveStartEnd" />
        <YAxis width={44} tick={{ fontSize: 11, fill: '#5F6B5A' }} />
        <Tooltip formatter={(v, name) => [`${v} ${unit}`.trim(), name]} labelFormatter={(date) => date} />
        <Bar dataKey="value" name={valueLabel} fill="#3F7550" radius={[4, 4, 0, 0]} />
        {targetLabel && <Line dataKey="target" name={targetLabel} type="stepAfter" stroke="#D9A441" strokeWidth={2} dot={false} connectNulls={false} />}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
