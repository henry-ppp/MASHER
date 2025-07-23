import React, { useState, useEffect } from "react";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";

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

const BasicInfoForm: React.FC<BasicInfoFormProps> = ({ data, onChange }) => {
  const { formData } = useTAApplicationStore();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    gradient: "from-emerald-500 to-teal-600",
    focusRing: "focus:ring-emerald-500",
    focusBorder: "focus:border-emerald-500",
    titleGradient: "bg-gradient-to-r from-emerald-600 to-teal-600"
  } : {
    gradient: "from-cyan-500 to-cyan-600",
    focusRing: "focus:ring-cyan-500",
    focusBorder: "focus:border-cyan-500",
    titleGradient: "bg-gradient-to-r from-cyan-600 to-cyan-700"
  };

  const handleChange = (field: string, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <form className="space-y-6">
      <div>
        <h3 className={`text-lg font-medium mb-4 bg-clip-text text-transparent ${colorScheme.titleGradient}`}>
          Basic Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              id="firstName"
              type="text"
              value={data.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
              placeholder="Enter your first name"
              required
            />
          </div>

          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              id="lastName"
              type="text"
              value={data.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
              placeholder="Enter your last name"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={data.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
              placeholder="you@ubc.ca"
              required
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              value={data.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
              placeholder="(604) 555-0123"
            />
          </div>

          <div>
            <label htmlFor="studentNumber" className="block text-sm font-medium text-gray-700 mb-2">
              Student Number <span className="text-red-500">*</span>
            </label>
            <input
              id="studentNumber"
              type="text"
              value={data.studentNumber}
              onChange={(e) => handleChange("studentNumber", e.target.value)}
              className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
              placeholder="12345678"
              required
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default BasicInfoForm; 