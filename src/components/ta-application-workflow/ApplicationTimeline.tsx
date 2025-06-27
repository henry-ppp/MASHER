import React from "react";

interface ApplicationTimelineProps {
  currentStep: string;
}

const steps = [
  "Basic Information",
  "Academic Profile",
  "Domain Selection",
  "Previous Experience",
  "Weekly Availability",
  "Confirmation"
];

const ApplicationTimeline: React.FC<ApplicationTimelineProps> = ({ currentStep }) => {
  return (
    <nav className="w-full flex justify-center mt-6 mb-8">
      <ol className="flex items-center space-x-0 md:space-x-8">
        {steps.map((step, idx) => {
          const isCurrent = step === currentStep;
          const isCompleted = steps.indexOf(currentStep) > idx;
          return (
            <li key={step} className="flex items-center">
              <div
                data-testid="timeline-step"
                className={`flex flex-col items-center px-2`}
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors mb-1
                    ${isCurrent ? "bg-blue-600 border-blue-600 text-white font-bold" : isCompleted ? "bg-blue-100 border-blue-400 text-blue-600" : "bg-gray-200 border-gray-300 text-gray-500"}
                  `}
                >
                  <span className="font-bold mr-1">{idx + 1}</span>
                </div>
                <span
                  className={`text-xs md:text-sm text-center ${isCurrent ? "font-bold text-blue-700" : "text-gray-600"}`}
                >
                  {step}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 md:mx-4 bg-gray-300 w-8 md:w-16" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default ApplicationTimeline; 