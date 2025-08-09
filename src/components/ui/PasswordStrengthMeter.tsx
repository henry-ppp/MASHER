'use client';

import { useState, useEffect } from 'react';
import { validatePassword, getPasswordStrengthText, getPasswordStrengthColor, PasswordValidationResult } from '@/lib/passwordValidation';

interface PasswordStrengthMeterProps {
  password: string;
  showRequirements?: boolean;
}

export default function PasswordStrengthMeter({ password, showRequirements = true }: PasswordStrengthMeterProps) {
  const [validation, setValidation] = useState<PasswordValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!password) {
      setValidation(null);
      return;
    }

    setIsLoading(true);
    validatePassword(password)
      .then(result => {
        setValidation(result);
        setIsLoading(false);
      })
      .catch(error => {
        console.error('Password validation error:', error);
        setIsLoading(false);
      });
  }, [password]);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Password Strength</span>
            <span className="text-sm font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-800">
              Checking...
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="h-2 rounded-full bg-gray-300 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!validation) {
    return null;
  }

  const strengthText = getPasswordStrengthText(validation.score);
  const strengthColor = getPasswordStrengthColor(validation.score);

  return (
    <div className="space-y-3">
      {/* Strength Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">Password Strength</span>
          <span className={`text-sm font-medium px-2 py-1 rounded-full ${
            validation.score === 0 ? 'bg-red-100 text-red-800' :
            validation.score === 1 ? 'bg-orange-100 text-orange-800' :
            validation.score === 2 ? 'bg-yellow-100 text-yellow-800' :
            validation.score === 3 ? 'bg-blue-100 text-blue-800' :
            validation.score === 4 ? 'bg-green-100 text-green-800' :
            'bg-emerald-100 text-emerald-800'
          }`}>
            {strengthText}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${strengthColor}`}
            style={{ width: `${(validation.score / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Unified Requirements List */}
      {showRequirements && (
        <div className="space-y-2">
          <span className="text-sm font-medium text-gray-700">Requirements</span>
          <div className="grid grid-cols-1 gap-1">
            {Object.entries(validation.requirements).map(([key, met]) => {
              // Only show "notCommon" requirement when all other requirements are met
              if (key === 'notCommon') {
                const allBasicRequirementsMet = validation.requirements.length && 
                                               validation.requirements.uppercase && 
                                               validation.requirements.lowercase && 
                                               validation.requirements.number && 
                                               validation.requirements.symbol;
                if (!allBasicRequirementsMet) {
                  return null;
                }
              }
              
              return (
                <div key={key} className="flex items-center space-x-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors duration-200 ${
                    met ? 'bg-green-500' : 'bg-red-500'
                  }`}>
                    {met ? (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-xs transition-colors duration-200 ${
                    met ? 'text-green-700 font-medium' : 'text-red-600 font-medium'
                  }`}>
                    {key === 'length' && 'At least 8 characters'}
                    {key === 'uppercase' && 'One uppercase letter'}
                    {key === 'lowercase' && 'One lowercase letter'}
                    {key === 'number' && 'One number'}
                    {key === 'symbol' && 'One special character'}
                    {key === 'notCommon' && 'Not a common password'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
} 