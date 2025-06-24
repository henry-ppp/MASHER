import React from "react";

interface BasicInfoFormProps {
  data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    studentNumber: string;
  };
  onChange: (data: any) => void;
}

const BasicInfoForm: React.FC<BasicInfoFormProps> = () => {
  return null;
};

export default BasicInfoForm; 