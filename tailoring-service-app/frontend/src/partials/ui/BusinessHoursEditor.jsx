import { useState } from 'react';
import { Clock, Copy } from 'lucide-react';

const BusinessHoursEditor = ({ businessHours = {}, onChange }) => {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const dayLabels = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday'
  };

  const [hours, setHours] = useState(businessHours || {});

  const handleChange = (day, value) => {
    const newHours = { ...hours, [day]: value };
    setHours(newHours);
    onChange(newHours);
  };

  const handleToggleClosed = (day) => {
    const newValue = hours[day] === 'Closed' ? '' : 'Closed';
    handleChange(day, newValue);
  };

  const copyToAllDays = (sourceDay) => {
    if (!hours[sourceDay]) return;

    const newHours = {};
    days.forEach(day => {
      newHours[day] = hours[sourceDay];
    });
    setHours(newHours);
    onChange(newHours);
  };

  const setWeekdayHours = () => {
    const weekdayHours = '9:00 AM - 5:00 PM';
    const newHours = {
      monday: weekdayHours,
      tuesday: weekdayHours,
      wednesday: weekdayHours,
      thursday: weekdayHours,
      friday: weekdayHours,
      saturday: 'Closed',
      sunday: 'Closed'
    };
    setHours(newHours);
    onChange(newHours);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          <Clock className="inline h-4 w-4 mr-1" />
          Business Hours
        </label>
        <button
          type="button"
          onClick={setWeekdayHours}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          Set Default (Mon-Fri 9-5)
        </button>
      </div>

      <div className="space-y-3">
        {days.map((day) => (
          <div key={day} className="flex items-center gap-3">
            {/* Day Label */}
            <div className="w-28 flex-shrink-0">
              <span className="text-sm font-medium text-gray-700 capitalize">
                {dayLabels[day]}
              </span>
            </div>

            {/* Hours Input */}
            <div className="flex-1">
              <input
                type="text"
                value={hours[day] || ''}
                onChange={(e) => handleChange(day, e.target.value)}
                placeholder="e.g., 9:00 AM - 5:00 PM"
                disabled={hours[day] === 'Closed'}
                className={`
                  w-full px-3 py-2 border rounded-lg text-sm
                  ${hours[day] === 'Closed'
                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                    : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  }
                `}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {/* Closed Toggle */}
              <button
                type="button"
                onClick={() => handleToggleClosed(day)}
                className={`
                  px-3 py-2 rounded-lg text-xs font-medium transition-colors
                  ${hours[day] === 'Closed'
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {hours[day] === 'Closed' ? 'Open' : 'Closed'}
              </button>

              {/* Copy Button */}
              <button
                type="button"
                onClick={() => copyToAllDays(day)}
                title="Copy to all days"
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={!hours[day]}
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 mt-2">
        Tip: Enter hours in any format (e.g., "9-5", "9:00 AM - 5:00 PM", "By Appointment")
      </p>
    </div>
  );
};

export default BusinessHoursEditor;
