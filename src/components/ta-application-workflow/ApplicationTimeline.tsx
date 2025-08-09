import React, { useState, useEffect } from "react";
import { useTAApplicationLocal } from "@/lib/ta-workflow/useTAApplicationLocal";

interface ApplicationTimelineProps {
  currentStep: string;
}

interface Step {
  id: string;
  title: string;
  icon: string;
  description: string;
}

const steps: Step[] = [
  {
    id: "basic-info",
    title: "Basic Information",
    icon: "👤",
    description: "Personal details and contact information"
  },
  {
    id: "academic-profile",
    title: "Academic Profile",
    icon: "🎓",
    description: "Educational background and qualifications"
  },
  {
    id: "domain-preferences",
    title: "Term & Course Preferences",
    icon: "📚",
    description: "Preferred terms and course selections"
  },
  {
    id: "previous-experience",
    title: "Previous Experience",
    icon: "💼",
    description: "Teaching and work experience"
  },
  {
    id: "weekly-availability",
    title: "Weekly Availability",
    icon: "📅",
    description: "Schedule and time commitments"
  },
  {
    id: "confirmation",
    title: "Confirmation",
    icon: "📋",
    description: "Review and submit application"
  }
];

const ApplicationTimeline: React.FC<ApplicationTimelineProps> = ({ currentStep }) => {
  // Use our bulletproof localStorage hook
  const { formData } = useTAApplicationLocal();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  
  const colorScheme = isGraduate ? {
    // Emerald theme for graduate students
    primary: "from-emerald-500 to-teal-600",
    secondary: "from-emerald-400 to-teal-500",
    accent: "from-emerald-300 to-teal-400",
    current: "bg-gradient-to-r from-emerald-600 to-teal-700",
    completed: "bg-gradient-to-r from-emerald-100 to-teal-100",
    completedBorder: "border-emerald-400",
    completedText: "text-emerald-700",
    connector: "bg-gradient-to-r from-emerald-300 to-teal-400",
    connectorActive: "bg-gradient-to-r from-emerald-400 to-teal-500",
    shadow: "shadow-emerald-200",
    glow: "shadow-emerald-500/50",
    hover: "hover:from-emerald-400 hover:to-teal-500",
    text: "text-emerald-800",
    textLight: "text-emerald-600"
  } : {
    // Cyan theme for undergraduate students
    primary: "from-cyan-500 to-blue-600",
    secondary: "from-cyan-400 to-blue-500",
    accent: "from-cyan-300 to-blue-400",
    current: "bg-gradient-to-r from-cyan-600 to-blue-700",
    completed: "bg-gradient-to-r from-cyan-100 to-blue-100",
    completedBorder: "border-cyan-400",
    completedText: "text-cyan-700",
    connector: "bg-gradient-to-r from-cyan-300 to-blue-400",
    connectorActive: "bg-gradient-to-r from-cyan-400 to-blue-500",
    shadow: "shadow-cyan-200",
    glow: "shadow-cyan-500/50",
    hover: "hover:from-cyan-400 hover:to-blue-500",
    text: "text-cyan-800",
    textLight: "text-cyan-600"
  };

  const getStepStatus = (stepIndex: number) => {
    const currentIndex = steps.findIndex(step => step.title === currentStep);
    if (currentIndex === stepIndex) return 'current';
    if (currentIndex > stepIndex) return 'completed';
    return 'upcoming';
  };

  const getStepProgress = () => {
    const currentIndex = steps.findIndex(step => step.title === currentStep);
    return ((currentIndex + 1) / steps.length) * 100;
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          <span>0%</span>
          <span>100%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full bg-gradient-to-r ${colorScheme.primary} transition-all duration-1000 ease-out rounded-full ${colorScheme.glow}`}
            style={{ width: `${getStepProgress()}%` }}
          />
        </div>
      </div>

      {/* Timeline Steps */}
      <div className="relative">
        {/* Background Connector Line */}
        <div className="absolute top-8 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {steps.map((step, index) => {
            const status = getStepStatus(index);
            const isCurrent = status === 'current';
            const isCompleted = status === 'completed';
            const isHovered = hoveredStep === step.id;
            
            return (
              <div
                key={step.id}
                className="relative group"
                onMouseEnter={() => setHoveredStep(step.id)}
                onMouseLeave={() => setHoveredStep(null)}
              >
                {/* Step Card */}
                <div className={`
                  relative p-4 rounded-xl border-2 transition-all duration-300 ease-out transform
                  ${isCurrent 
                    ? `${colorScheme.current} border-transparent text-white shadow-lg ${colorScheme.glow} scale-105` 
                    : isCompleted 
                      ? `${colorScheme.completed} ${colorScheme.completedBorder} ${colorScheme.completedText} shadow-md hover:shadow-lg` 
                      : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:shadow-md'
                  }
                  ${isHovered ? 'scale-105' : 'scale-100'}
                `}>
                  
                  {/* Step Icon */}
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-xl mb-3 transition-all duration-300
                    ${isCurrent 
                      ? 'bg-white/20 backdrop-blur-sm' 
                      : isCompleted 
                        ? `${colorScheme.completedBorder} border-2` 
                        : 'bg-gray-100'
                    }
                    ${isHovered ? 'scale-110' : 'scale-100'}
                  `}>
                    {isCompleted ? (
                      <span className="text-lg">✓</span>
                    ) : (
                      <span>{step.icon}</span>
                    )}
                  </div>

                  {/* Step Number */}
                  <div className={`
                    absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                    ${isCurrent 
                      ? 'bg-white text-emerald-600' 
                      : isCompleted 
                        ? `${colorScheme.completedBorder} bg-white ${colorScheme.completedText}` 
                        : 'bg-gray-300 text-gray-600'
                    }
                  `}>
                    {index + 1}
                  </div>

                  {/* Step Title */}
                  <h3 className={`
                    font-semibold text-sm mb-1 transition-colors duration-300
                    ${isCurrent ? 'text-white' : isCompleted ? colorScheme.completedText : 'text-gray-700'}
                  `}>
                    {step.title}
                  </h3>

                  {/* Step Description */}
                  <p className={`
                    text-xs opacity-80 transition-all duration-300
                    ${isCurrent ? 'text-white/90' : isCompleted ? `${colorScheme.textLight}/80` : 'text-gray-500'}
                    ${isHovered ? 'opacity-100' : 'opacity-80'}
                  `}>
                    {step.description}
                  </p>

                  {/* Hover Effect Overlay */}
                  {isHovered && !isCurrent && (
                    <div className={`
                      absolute inset-0 rounded-xl bg-gradient-to-r ${colorScheme.accent} opacity-10 
                      transition-opacity duration-300
                    `} />
                  )}
                </div>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className={`
                    hidden lg:block absolute top-1/2 left-full w-8 h-0.5 transform -translate-y-1/2 transition-all duration-300
                    ${isCompleted ? colorScheme.connectorActive : colorScheme.connector}
                  `} />
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Progress Indicator */}
        <div className="lg:hidden mt-6">
          <div className="flex items-center justify-center space-x-2">
            <span className="text-sm text-gray-600">Step</span>
            <span className={`text-lg font-bold ${colorScheme.text}`}>
              {steps.findIndex(step => step.title === currentStep) + 1}
            </span>
            <span className="text-sm text-gray-600">of {steps.length}</span>
          </div>
        </div>
      </div>


    </div>
  );
};

export default ApplicationTimeline; 