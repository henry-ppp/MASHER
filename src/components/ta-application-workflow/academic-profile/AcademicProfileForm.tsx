import React from "react";

interface AcademicProfileFormProps {
  data: {
    programLevel: string;
    yearStanding: string;
    major: string;
    gpa: string;
  };
  onChange: (data: any) => void;
}

const AcademicProfileForm: React.FC<AcademicProfileFormProps> = () => {
  return <form></form>;
};

export default AcademicProfileForm; 