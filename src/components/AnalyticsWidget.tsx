'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface AnalyticsWidgetProps {
  title: string
  type: 'bar' | 'pie' | 'stat'
  data?: { name: string; value: number }[]
  stats?: { label: string; value: string; change?: string; positive?: boolean }[]
}

export default function AnalyticsWidget({ title, type, data, stats }: AnalyticsWidgetProps) {
  const hasData = data && data.length > 0 && data.some((d) => d.value !== 0)

  return (
    <div className="card-compact p-3.5">
      <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-3">{title}</h3>

      {type === 'stat' && stats && (
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-lg font-bold text-white tabular-nums leading-5">{stat.value}</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">{stat.label}</p>
              {stat.change && (
                <p className={`text-[11px] ${stat.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {stat.change}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {type === 'bar' && hasData && (
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 10 }} axisLine={false} tickLine={false} dy={4} />
            <YAxis tick={{ fill: '#a1a1aa', fontSize: 10 }} axisLine={false} tickLine={false} dx={-4} />
            <Tooltip
              contentStyle={{ background: '#27272a', border: '1px solid #3f3f46', borderRadius: '6px', fontSize: 12 }}
              labelStyle={{ color: '#e4e4e7' }}
            />
            <Bar dataKey="value" fill="#10b981" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}

      {type === 'pie' && hasData && (
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={65}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={index} fill={['#10b981', '#ef4444', '#eab308', '#6366f1', '#a855f7'][index % 5]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: '#27272a', border: '1px solid #3f3f46', borderRadius: '6px', fontSize: 12 }}
              labelStyle={{ color: '#e4e4e7' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}

      {type !== 'stat' && !hasData && (
        <p className="text-xs text-zinc-600 text-center py-8">No data</p>
      )}
    </div>
  )
}
