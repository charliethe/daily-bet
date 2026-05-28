'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface AnalyticsWidgetProps {
  title: string
  type: 'bar' | 'pie' | 'stat'
  data?: { name: string; value: number }[]
  stats?: { label: string; value: string; change?: string; positive?: boolean }[]
}

export default function AnalyticsWidget({ title, type, data, stats }: AnalyticsWidgetProps) {
  return (
    <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
      <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">{title}</h3>

      {type === 'stat' && stats && (
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-zinc-500">{stat.label}</p>
              {stat.change && (
                <p className={`text-xs ${stat.positive ? 'text-green-400' : 'text-red-400'}`}>
                  {stat.change}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {type === 'bar' && data && (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#a1a1aa', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px' }}
              labelStyle={{ color: '#e4e4e7' }}
            />
            <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}

      {type === 'pie' && data && (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={index} fill={['#10b981', '#ef4444', '#eab308', '#6366f1', '#a855f7'][index % 5]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px' }}
              labelStyle={{ color: '#e4e4e7' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
