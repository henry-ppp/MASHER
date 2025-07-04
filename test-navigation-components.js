#!/usr/bin/env node

const { execSync } = require('child_process');

console.log('🧪 Testing Navigation Components...\n');

const testFiles = [
  'src/components/ta-application-workflow/confirmation-form/BasicInfoNavigation.test.tsx',
  'src/components/ta-application-workflow/confirmation-form/AcademicProfileNavigation.test.tsx',
  'src/components/ta-application-workflow/confirmation-form/PreviousExperienceNavigation.test.tsx',
  'src/components/ta-application-workflow/confirmation-form/WeeklyAvailabilityNavigation.test.tsx',
  'src/components/ta-application-workflow/confirmation-form/ConfirmationForm.test.tsx'
];

testFiles.forEach(file => {
  console.log(`📋 Testing ${file}...`);
  try {
    execSync(`npm test -- ${file}`, { stdio: 'inherit' });
    console.log(`✅ ${file} - Tests passed!\n`);
  } catch (error) {
    console.log(`❌ ${file} - Tests failed!\n`);
  }
});

console.log('🎉 Navigation component testing complete!'); 