import React from 'react';
import { Flame } from 'lucide-react';

const ActivityCalendar = ({ calendar = {}, currentStreak = 0, longestStreak = 0 }) => {
  // Get calendar grid data (last 365 days) grouped by month
  const getCalendarData = () => {
    const today = new Date();
    
    // Get exactly one year ago (same date, previous year)
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    // Start from the day after one year ago (so today is included in the year)
    const startDate = new Date(oneYearAgo);
    startDate.setDate(oneYearAgo.getDate() + 1);
    
    const months = [];
    let currentDate = new Date(startDate);
    
    while (currentDate <= today) {
      const monthStart = new Date(currentDate);
      const currentMonth = monthStart.getMonth();
      const currentYear = monthStart.getFullYear();
      
      const month = {
        name: monthStart.toLocaleString('default', { month: 'short' }),
        weeks: []
      };
      
      // Get all days in this month (starting from currentDate if it's the first month)
      const monthDays = [];
      const d = new Date(currentDate);
      
      // Loop through days in the current month up to today
      while (d.getMonth() === currentMonth && d <= today) {
        // Use local date to avoid timezone issues
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        
        monthDays.push({
          date: dateStr,
          dayOfWeek: d.getDay(), // 0 = Sunday, 6 = Saturday
          count: calendar[dateStr] || 0,
          displayDate: new Date(d.getFullYear(), d.getMonth(), d.getDate())
        });
        d.setDate(d.getDate() + 1);
      }
      
      // Group days into week columns
      const weeks = [];
      let currentWeek = Array(7).fill(null); // [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
      
      monthDays.forEach((day, idx) => {
        currentWeek[day.dayOfWeek] = day;
        
        // End of week (Saturday) or last day of month
        if (day.dayOfWeek === 6 || idx === monthDays.length - 1) {
          weeks.push([...currentWeek]);
          currentWeek = Array(7).fill(null);
        }
      });
      
      month.weeks = weeks;
      months.push(month);
      
      // Move to next month (start from 1st of next month)
      currentDate = new Date(currentYear, currentMonth + 1, 1);
    }
    
    return months;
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
  
  return (
    <div className="bg-gray-800/50 rounded-2xl p-6 space-y-5 shadow border border-gray-700">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Flame className="w-6 h-6 text-orange-400" />
          <div>
            <h3 className="text-xl font-semibold">Activity Streak</h3>
            <p className="text-sm text-gray-400">Your coding consistency over the past year</p>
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
                        
                        // Check if this is today using local date
                        const now = new Date();
                        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                        const isToday = day.date === todayStr;
                        return (
                          <div
                            key={dayIdx}
                            className={`rounded-sm ${getColor(day.count)} ${
                              isToday ? 'ring-2 ring-blue-400' : ''
                            } hover:ring-2 hover:ring-green-400 cursor-pointer transition-all relative group`}
                            style={{ width: '12px', height: '12px' }}
                            title={`${day.displayDate.toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}: ${day.count} ${day.count === 1 ? 'submission' : 'submissions'}`}
                          >
                            {/* Tooltip on hover */}
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
                              <div className="font-semibold">{day.count} {day.count === 1 ? 'submission' : 'submissions'}</div>
                              <div className="text-gray-400 text-xs">
                                {day.displayDate.toLocaleDateString('en-US', { 
                                  weekday: 'short', 
                                  month: 'short', 
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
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