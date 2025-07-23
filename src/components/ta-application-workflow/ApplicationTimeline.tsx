import React, { useState, useEffect } from "react";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";

interface ApplicationTimelineProps {
  currentStep: string;
}

const steps = [
  "Basic Information",
  "Academic Profile",
  "Term & Course Preferences",
  "Previous Experience",
  "Weekly Availability",
  "Confirmation"
];

const ApplicationTimeline: React.FC<ApplicationTimelineProps> = ({ currentStep }) => {
  const { formData } = useTAApplicationStore();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    current: "bg-emerald-600 border-emerald-600 text-white",
    completed: "bg-emerald-100 border-emerald-400 text-emerald-600",
    text: "text-emerald-700",
    connector: "bg-emerald-300"
  } : {
    current: "bg-cyan-600 border-cyan-600 text-white",
    completed: "bg-cyan-100 border-cyan-400 text-cyan-600",
    text: "text-cyan-700",
    connector: "bg-cyan-300"
  };

  return (
    <nav className="w-full flex justify-center mt-6 mb-8">
      <ol className="flex items-center space-x-2 md:space-x-4">
        {steps.map((step, idx) => {
          const isCurrent = step === currentStep;
          const isCompleted = steps.indexOf(currentStep) > idx;
          return (
            <li key={step} className="flex items-center">
              <div
                data-testid="timeline-step"
                className={`flex flex-col items-center px-1`}
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors mb-1
                    ${isCurrent ? colorScheme.current : isCompleted ? colorScheme.completed : "bg-gray-200 border-gray-300 text-gray-500"}
                  `}
                >
                  <span className="font-bold mr-1">{idx + 1}</span>
                </div>
                <span
                  className={`text-xs md:text-sm text-center ${isCurrent ? `font-bold ${colorScheme.text}` : "text-gray-600"}`}
                >
                  {step}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 md:mx-2 ${isCompleted ? colorScheme.connector : "bg-gray-300"} w-4 md:w-8`} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default ApplicationTimeline; 