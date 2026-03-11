import React from 'react';
import { Flame } from 'lucide-react';

const ActivityCalendar = ({ calendar = {}, currentStreak = 0, longestStreak = 0 }) => {
  const IST_OFFSET_MINUTES = -330;

  const toIstDateKey = (date) => {
    const utcMs = new Date(date).getTime();
    const istMs = utcMs - IST_OFFSET_MINUTES * 60000;
    return new Date(istMs).toISOString().slice(0, 10);
  };

  const shiftDateKey = (dateKey, days) => {
    const [year, month, day] = dateKey.split('-').map(Number);
    const d = new Date(Date.UTC(year, month - 1, day));
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const getDayOfWeek = (dateKey) => {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  };

  const formatDateInIst = (dateKey) => {
    const [year, month, day] = dateKey.split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return utcDate.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'Asia/Kolkata'
    });
  };

  // Get calendar grid data (last 365 days) grouped by month
  const getCalendarData = () => {
    const todayKey = toIstDateKey(new Date());
    const startKey = shiftDateKey(todayKey, -364);
    const monthMap = new Map();

    let cursor = startKey;
    while (cursor <= todayKey) {
      const monthKey = cursor.slice(0, 7);

      if (!monthMap.has(monthKey)) {
        const [year, month] = monthKey.split('-').map(Number);
        const monthDate = new Date(Date.UTC(year, month - 1, 1));
        monthMap.set(monthKey, {
          name: monthDate.toLocaleString('default', { month: 'short', timeZone: 'UTC' }),
          days: []
        });
      }

      monthMap.get(monthKey).days.push({
        date: cursor,
        dayOfWeek: getDayOfWeek(cursor),
        count: calendar[cursor] || 0,
        displayDate: formatDateInIst(cursor)
      });

      cursor = shiftDateKey(cursor, 1);
    }

    return Array.from(monthMap.values()).map((month) => {
      const weeks = [];
      let currentWeek = Array(7).fill(null);

      month.days.forEach((day, idx) => {
        currentWeek[day.dayOfWeek] = day;

        if (day.dayOfWeek === 6 || idx === month.days.length - 1) {
          weeks.push([...currentWeek]);
          currentWeek = Array(7).fill(null);
        }
      });

      return {
        name: month.name,
        weeks
      };
    });
  };

  const months = getCalendarData();
  
  // Get color intensity based on submission count
  const getColor = (count) => {
    if (count === -1) return 'bg-gray-900'; // Future dates
    if (count === 0) return 'bg-gray-800 border border-gray-700';
    if (count === 1) return 'bg-green-900/80';
    if (count <= 3) return 'bg-green-700';
    if (count <= 5) return 'bg-green-500';
    return 'bg-green-400';
  };

  // Get month labels with their positions
  const getMonthLabels = () => {
    let cumulativeLeft = 0;
    return months.map((month, idx) => {
      const label = {
        month: month.name,
        left: cumulativeLeft
      };
      
      // Calculate width of this month's weeks
      // Each week is 12px wide, with 3px gaps between weeks
      const monthWidth = month.weeks.length * 12 + (month.weeks.length - 1) * 3;
      
      // Add month width + gap for next month
      cumulativeLeft += monthWidth + 8; // 8px gap between months
      
      return label;
    });
  };

  const monthLabels = getMonthLabels();
  const dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
  const todayKey = toIstDateKey(new Date());
  
  return (
    <div className="bg-gray-800/50 rounded-2xl p-6 space-y-5 shadow border border-gray-700">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Flame className="w-6 h-6 text-orange-400" />
          <div>
            <h3 className="text-xl font-semibold">Activity Streak</h3>
            <p className="text-sm text-gray-400">Your coding consistency over the past year (IST)</p>
          </div>
        </div>
        
        <div className="flex gap-6">
          <div className="text-center">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" />
              <p className="text-3xl font-bold text-orange-400">{currentStreak}</p>
            </div>
            <p className="text-xs text-gray-400 mt-1">Current Streak</p>
          </div>
          <div className="text-center border-l border-gray-700 pl-6">
            <p className="text-3xl font-bold text-purple-400">{longestStreak}</p>
            <p className="text-xs text-gray-400 mt-1">Longest Streak</p>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="w-full">
          {/* Month labels */}
          <div className="relative mb-2" style={{ marginLeft: '44px', height: '16px' }}>
            {monthLabels.map((label, idx) => (
              <div 
                key={idx} 
                className="text-xs text-gray-400 font-medium absolute"
                style={{ left: `${label.left}px` }}
              >
                {label.month}
              </div>
            ))}
          </div>
          
          {/* Grid container with proper spacing */}
          <div className="flex" style={{ marginTop: '16px' }}>
            {/* Day labels - aligned with each row */}
            <div className="flex flex-col" style={{ width: '32px', gap: '3px' }}>
              {dayLabels.map((day, idx) => (
                <div 
                  key={idx} 
                  className="text-xs text-gray-400 text-right pr-1"
                  style={{ height: '12px', lineHeight: '12px' }}
                >
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar grid - grouped by months */}
            <div className="flex flex-1" style={{ gap: '8px', marginLeft: '12px' }}>
              {months.map((month, monthIdx) => (
                <div key={monthIdx} className="flex" style={{ gap: '3px' }}>
                  {month.weeks.map((week, weekIdx) => (
                    <div key={weekIdx} className="flex flex-col" style={{ gap: '3px' }}>
                      {week.map((day, dayIdx) => {
                        if (!day) {
                          // Empty cell for days outside this month
                          return (
                            <div
                              key={dayIdx}
                              style={{ width: '12px', height: '12px' }}
                            />
                          );
                        }
                        
                        const isToday = day.date === todayKey;
                        return (
                          <div
                            key={dayIdx}
                            className={`rounded-sm ${getColor(day.count)} ${
                              isToday ? 'ring-2 ring-blue-400' : ''
                            } hover:ring-2 hover:ring-green-400 cursor-pointer transition-all relative group`}
                            style={{ width: '12px', height: '12px' }}
                            title={`${day.displayDate}: ${day.count} ${day.count === 1 ? 'submission' : 'submissions'}`}
                          >
                            {/* Tooltip on hover */}
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
                              <div className="font-semibold">{day.count} {day.count === 1 ? 'submission' : 'submissions'}</div>
                              <div className="text-gray-400 text-xs">
                                {day.displayDate}
                              </div>
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-2 mt-4 text-xs text-gray-400" style={{ marginLeft: '32px' }}>
            <span>Less</span>
            <div className="flex" style={{ gap: '3px' }}>
              <div className="rounded-sm bg-gray-800 border border-gray-700" style={{ width: '12px', height: '12px' }}></div>
              <div className="rounded-sm bg-green-900/80" style={{ width: '12px', height: '12px' }}></div>
              <div className="rounded-sm bg-green-700" style={{ width: '12px', height: '12px' }}></div>
              <div className="rounded-sm bg-green-500" style={{ width: '12px', height: '12px' }}></div>
              <div className="rounded-sm bg-green-400" style={{ width: '12px', height: '12px' }}></div>
            </div>
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityCalendar;