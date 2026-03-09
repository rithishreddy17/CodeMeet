import React from 'react';

const StatsCard = ({ title, value, subtitle, icon: Icon, gradientFrom, gradientTo, borderColor, iconColor }) => {
  return (
    <div className={`bg-linear-to-br from-${gradientFrom} to-${gradientTo} p-6 rounded-2xl shadow-lg border ${borderColor} hover:border-opacity-80 transition`}>
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm text-gray-400 font-medium">{title}</h4>
          <p className="text-4xl font-bold mt-2">{value}</p>
          <p className={`text-xs mt-2 ${iconColor.replace('text-', 'text-').replace('/40', '/80')}`}>
            {subtitle}
          </p>
        </div>
        <Icon className={`${iconColor} w-12 h-12 opacity-40`} />
      </div>
    </div>
  );
};

export default StatsCard;
