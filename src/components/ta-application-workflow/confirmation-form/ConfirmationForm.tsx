import React, { useState } from "react";
import BasicInfoNavigation from "./BasicInfoNavigation";
import AcademicProfileNavigation from "./AcademicProfileNavigation";
import PreviousExperienceNavigation from "./PreviousExperienceNavigation";
import WeeklyAvailabilityNavigation from "./WeeklyAvailabilityNavigation";
import DomainSelectionNavigation from "./DomainSelectionNavigation";

interface ConfirmationFormProps {
  onSubmit?: () => void;
  onNavigate?: (path: string) => void;
}

const ConfirmationForm: React.FC<ConfirmationFormProps> = ({ onSubmit, onNavigate }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isConfirmed && onSubmit) {
      onSubmit();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Review Your Application</h2>
        <p className="text-gray-700 mb-6">
          Please review all sections of your application before submitting. You can click on any section below to edit your information.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <BasicInfoNavigation onNavigate={onNavigate} isEditing={true} />
          <AcademicProfileNavigation onNavigate={onNavigate} isEditing={true} />
          <DomainSelectionNavigation onNavigate={onNavigate} isEditing={true} />
          <PreviousExperienceNavigation onNavigate={onNavigate} isEditing={true} />
          <WeeklyAvailabilityNavigation onNavigate={onNavigate} isEditing={true} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-4">
          <p className="text-gray-700 mb-4">
            Please confirm the accuracy of your application
          </p>
        </div>

        <div className="flex items-center space-x-2 mb-6">
          <input
            type="checkbox"
            id="confirmation"
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="confirmation" className="text-sm text-gray-700">
            I confirm that all information provided is accurate and complete
          </label>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={!isConfirmed}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Submit Application
          </button>
        </div>
      </form>
    </div>
  );
};

export default ConfirmationForm; 