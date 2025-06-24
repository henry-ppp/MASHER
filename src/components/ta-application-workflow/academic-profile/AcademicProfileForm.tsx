import React from "react";
import AcademicLevelRadio from "./AcademicLevelRadio";
import YearStandingSelect from "./YearStandingSelect";
import MajorSelect from "./MajorSelect";
import GPAInput from "./GPAInput";

interface AcademicProfileFormProps {
  data: {
    programLevel: string;
    yearStanding: string;
    major: string;
    gpa: string;
  };
  onChange: (data: any) => void;
}

const AcademicProfileForm: React.FC<AcademicProfileFormProps> = ({ data, onChange }) => {
  const handleProgramLevelChange = (programLevel: string) => {
    onChange({ ...data, programLevel });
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

  return (
    <form className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Academic Profile</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Program Level
            </label>
            <AcademicLevelRadio 
              value={data.programLevel} 
              onChange={handleProgramLevelChange} 
            />
          </div>

          <div>
            <YearStandingSelect 
              value={data.yearStanding} 
              onChange={handleYearStandingChange} 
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
              onChange={handleGPAChange} 
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default AcademicProfileForm; 