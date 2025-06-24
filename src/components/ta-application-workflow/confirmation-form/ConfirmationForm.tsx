import React, { useState } from "react";

interface ConfirmationFormProps {
  onSubmit?: () => void;
}

const ConfirmationForm: React.FC<ConfirmationFormProps> = ({ onSubmit }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isConfirmed && onSubmit) {
      onSubmit();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-gray-700 mb-4">
          Please confirm the accuracy of your application
        </p>
      </div>

      <div className="flex items-center space-x-2">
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

      <button
        type="submit"
        disabled={!isConfirmed}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        Submit
      </button>
    </form>
  );
};

export default ConfirmationForm; 