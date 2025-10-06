interface ProgressRingProps {
  percentage: number;
  completedHabits: number;
  totalHabits: number;
}

export default function ProgressRing({ percentage, completedHabits, totalHabits }: ProgressRingProps) {
  const circumference = 339.292; // 2 * Math.PI * 54
  const offset = circumference - (percentage / 100) * circumference;

  const categories = [
    { icon: "activity", completed: completedHabits >= 1 },
    { icon: "apple", completed: completedHabits >= 2 },
    { icon: "pill", completed: completedHabits >= 3 },
    { icon: "moon", completed: completedHabits >= 4 },
    { icon: "brain", completed: completedHabits >= 5 },
  ];

  const categoryLabels = ["Move", "Eat", "Supps", "Sleep", "Mind"];

  return (
    <>
      <div className="flex items-center justify-center mb-6">
        <div className="relative w-32 h-32">
          <svg className="progress-ring w-32 h-32" viewBox="0 0 120 120">
            <circle 
              cx="60" 
              cy="60" 
              r="54" 
              fill="transparent" 
              stroke="rgba(255,255,255,0.1)" 
              strokeWidth="4"
            />
            <circle 
              cx="60" 
              cy="60" 
              r="54" 
              fill="transparent" 
              stroke="#10b981" 
              strokeWidth="4" 
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="progress-ring-circle"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{percentage}%</div>
              <div className="text-xs text-gray-400">Complete</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {categories.map((category, index) => (
          <div key={index} className="text-center">
            <div className={`w-8 h-8 ${category.completed ? 'bg-emerald-500' : 'bg-white/20'} rounded-full flex items-center justify-center mb-1 mx-auto`}>
              {category.completed ? (
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {category.icon === "activity" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />}
                  {category.icon === "apple" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v-1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" />}
                  {category.icon === "pill" && <circle cx="12" cy="12" r="3" />}
                  {category.icon === "moon" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />}
                  {category.icon === "brain" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />}
                </svg>
              )}
            </div>
            <div className="text-xs text-gray-400">{categoryLabels[index]}</div>
          </div>
        ))}
      </div>
    </>
  );
}
