'use client'

import AnalyticsWidget from '@/components/AnalyticsWidget'
import LoadingState from '@/components/LoadingState'

const weeklyData = [
  { name: 'Mon', value: 2.5 }, { name: 'Tue', value: 1.0 }, { name: 'Wed', value: -0.5 },
  { name: 'Thu', value: 3.0 }, { name: 'Fri', value: -1.5 }, { name: 'Sat', value: 2.0 }, { name: 'Sun', value: 1.5 },
]

const monthlyData = [
  { name: 'Wk 1', value: 8.5 }, { name: 'Wk 2', value: -2.0 }, { name: 'Wk 3', value: 5.5 }, { name: 'Wk 4', value: 3.0 },
]

const categoryData = [
  { name: 'MLB', value: 12 }, { name: 'NBA', value: 5 }, { name: 'NFL', value: 3 }, { name: 'Other', value: 2 },
]

export default function AnalyticsPage() {
  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-6">Analytics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AnalyticsWidget
          title="Overall"
          type="stat"
          stats={[
            { label: 'Total Bets', value: '45' },
            { label: 'Win Rate', value: '58%', change: '+3%', positive: true },
            { label: 'Total Units', value: '+12.5', change: '+2.1', positive: true },
            { label: 'ROI', value: '8.2%', change: '+1.5%', positive: true },
          ]}
        />
        <AnalyticsWidget
          title="CLV Stats"
          type="stat"
          stats={[
            { label: 'Avg CLV', value: '+1.8%', change: '+0.5%', positive: true },
            { label: 'CLV+ Bets', value: '22' },
            { label: 'CLV- Bets', value: '15' },
            { label: 'Steam Moves', value: '7' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <AnalyticsWidget title="Weekly P&L" type="bar" data={weeklyData} />
        <AnalyticsWidget title="Monthly P&L" type="bar" data={monthlyData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnalyticsWidget title="Bets by Category" type="pie" data={categoryData} />
        <AnalyticsWidget
          title="Risk Profile"
          type="pie"
          data={[
            { name: 'Low Risk', value: 15 },
            { name: 'Medium Risk', value: 20 },
            { name: 'High Risk', value: 10 },
          ]}
        />
      </div>
    </div>
  )
}
