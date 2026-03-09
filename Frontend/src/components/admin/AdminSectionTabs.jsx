import React from 'react';

const sections = [
  { id: 'overview', label: '📊 Overview' },
  { id: 'problems', label: '📚 Problems' },
  { id: 'activity', label: '📈 Activity' },
  { id: 'submissions', label: '📝 Submissions' },
  { id: 'users', label: '👥 Users' },
];

const AdminSectionTabs = ({ activeSection, onSectionChange }) => {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-2">
      <div className="flex flex-wrap gap-2">
        {sections.map(section => (
          <button
            key={section.id}
            onClick={() => onSectionChange(section.id)}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeSection === section.id
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AdminSectionTabs;
