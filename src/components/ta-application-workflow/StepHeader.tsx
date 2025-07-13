"use client";

import React from "react";

interface StepHeaderProps {
  currentStep: number;
  steps: string[];
}

export default function StepHeader({ currentStep, steps }: StepHeaderProps) {
  return (
    <div className="mb-6">
      <div className="flex space-x-4">
        {steps.map((step, index) => (
          <span
            key={index}
            className={`${
              index === currentStep ? "font-semibold" : "font-normal"
            } text-gray-800`}
          >
            {step}
          </span>
        ))}
      </div>
    </div>
  );
}
