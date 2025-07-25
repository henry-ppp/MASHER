import React from "react";
import YearStandingSelect from "./YearStandingSelect";
import MajorSelect from "./MajorSelect";
import GPAInput from "./GPAInput";

interface AcademicProfileFormProps {
  data: {
    programLevel: string;
    yearStanding: string;
    major: string;
    gpa: string;
    percentage: string;
  };
  onChange: (data: any) => void;
  userRoles?: string[];
}

const AcademicProfileForm: React.FC<AcademicProfileFormProps> = ({ data, onChange, userRoles = [] }) => {
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    titleGradient: "bg-gradient-to-r from-emerald-600 to-teal-600"
  } : {
    titleGradient: "bg-gradient-to-r from-cyan-600 to-cyan-700"
  };

  const handleYearStandingChange = (yearStanding: string) => {
    onChange({ ...data, yearStanding });
  };

  const handleMajorChange = (major: string) => {
    onChange({ ...data, major });
  };

  const handleGPAChange = (gpa: string) => {
    onChange({ ...data, gpa });
  };

  const handleGPAAndPercentageChange = (gpa: string, percentage: string) => {
    onChange({ ...data, gpa, percentage });
  };

  return (
    <form className="space-y-6">
      <div>
        <h3 className={`text-lg font-medium mb-4 bg-clip-text text-transparent ${colorScheme.titleGradient}`}>
          Academic Information & Qualifications
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Program Level <span className="text-gray-500 text-xs">(Auto-detected from your profile)</span>
            </label>
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  checked={data.programLevel === 'undergrad'}
                  disabled
                  className="text-cyan-600"
                />
                <span className={`${data.programLevel === 'undergrad' ? 'text-cyan-700 font-medium' : 'text-gray-400'}`}>
                  Undergraduate
                </span>
              </div>
              <div className="flex items-center space-x-2 mt-2">
                <input
                  type="radio"
                  checked={data.programLevel === 'masters'}
                  disabled
                  className="text-emerald-600"
                />
                <span className={`${data.programLevel === 'masters' ? 'text-emerald-700 font-medium' : 'text-gray-400'}`}>
                  Graduate
                </span>
              </div>
            </div>
          </div>

          <div>
            <YearStandingSelect 
              value={data.yearStanding} 
              onChange={handleYearStandingChange}
              programLevel={data.programLevel}
            />
          </div>

          <div>
            <MajorSelect 
              value={data.major} 
              onChange={handleMajorChange} 
            />
          </div>

          <div>
            <GPAInput 
              value={data.gpa} 
              onChange={(gpa, percentage) => onChange({ ...data, gpa, percentage })}
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default AcademicProfileForm; 