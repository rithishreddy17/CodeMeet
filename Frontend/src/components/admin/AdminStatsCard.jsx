import React from 'react';

const AdminStatsCard = ({ icon: Icon, title, value, subtitle, gradientFrom, gradientTo, borderColor, iconColor}) => {
  return (
    <div className={`bg-linear-to-br ${gradientFrom} ${gradientTo} border ${borderColor} rounded-lg p-6 hover:shadow-lg transition-all duration-300`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`${iconColor} text-sm font-medium`}>{title}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {subtitle && (
            <p className={`text-xs mt-1 flex items-center gap-1 ${iconColor.replace('text-', 'text-').replace('400', '300')}`}>
              {subtitle}
            </p>
          )}
        </div>
        <Icon className={`w-10 h-10 ${iconColor} opacity-50`} />
      </div>
    </div>
  );
};

export default AdminStatsCard;
