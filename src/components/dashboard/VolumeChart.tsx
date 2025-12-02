import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { time: "00:00", volume: 45000 },
  { time: "04:00", volume: 32000 },
  { time: "08:00", volume: 78000 },
  { time: "12:00", volume: 125000 },
  { time: "16:00", volume: 98000 },
  { time: "20:00", volume: 67000 },
  { time: "Now", volume: 89000 },
];

export function VolumeChart() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-foreground">Trading Volume (24h)</h3>
        <p className="text-xs text-muted-foreground">Total USD volume across all bureaus</p>
      </div>
      
      <div className="p-5">
        <div className="mb-4">
          <p className="text-3xl font-bold font-mono text-foreground">$534,000</p>
          <p className="text-sm text-success">+12.4% from yesterday</p>
        </div>
        
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(174, 72%, 46%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(174, 72%, 46%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(222, 47%, 10%)', 
                  border: '1px solid hsl(222, 30%, 16%)',
                  borderRadius: '8px',
                  color: 'hsl(210, 40%, 96%)'
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Volume']}
              />
              <Area 
                type="monotone" 
                dataKey="volume" 
                stroke="hsl(174, 72%, 46%)" 
                strokeWidth={2}
                fill="url(#volumeGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
