import type { StressLevel } from "@shared/schema";

interface StressChartProps {
  data: StressLevel[];
  timeFilter: string;
}

export default function StressChart({ data, timeFilter }: StressChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <i className="fas fa-chart-line text-4xl mb-4"></i>
          <p>No stress data available</p>
          <p className="text-sm">Record your stress levels to see trends</p>
        </div>
      </div>
    );
  }

  const maxLevel = Math.max(...data.map(d => d.level));
  const getStressColor = (level: number) => {
    if (level <= 3) return "bg-green-500";
    if (level <= 6) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getDayLabel = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
  };

  // Group data by day and get average for that day
  const dailyData = data.reduce((acc, item) => {
    const recordedAt = item.recordedAt ? new Date(item.recordedAt) : new Date();
    const dateKey = recordedAt.toDateString();
    if (!acc[dateKey]) {
      acc[dateKey] = { levels: [], date: recordedAt };
    }
    acc[dateKey].levels.push(item.level);
    return acc;
  }, {} as Record<string, { levels: number[]; date: Date }>);

  const chartData = Object.values(dailyData)
    .map(({ levels, date }) => ({
      date,
      level: levels.reduce((sum, level) => sum + level, 0) / levels.length,
      dayLabel: getDayLabel(date),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(-7); // Show last 7 days

  return (
    <div className="h-64">
      <div className="relative h-full">
        {/* Chart bars */}
        <div className="absolute inset-0 flex items-end justify-between px-4 pb-8">
          {chartData.map((point, index) => (
            <div key={index} className="flex flex-col items-center space-y-2">
              <div
                className={`w-8 rounded-t ${getStressColor(point.level)}`}
                style={{ height: `${(point.level / 10) * 100}%` }}
                title={`${point.dayLabel}: ${point.level.toFixed(1)}`}
                data-testid={`chart-bar-${index}`}
              ></div>
              <span className="text-xs text-gray-500">{point.dayLabel}</span>
            </div>
          ))}
        </div>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 py-4">
          <span>10</span>
          <span>5</span>
          <span>0</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-success rounded"></div>
          <span className="text-gray-600">Low (1-3)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-warning rounded"></div>
          <span className="text-gray-600">Moderate (4-6)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-error rounded"></div>
          <span className="text-gray-600">High (7-10)</span>
        </div>
      </div>
    </div>
  );
}
