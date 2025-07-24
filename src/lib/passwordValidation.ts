// Fallback common passwords (used if API fails)
const FALLBACK_COMMON_PASSWORDS = [
  'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
  'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'dragon',
  'baseball', 'football', 'shadow', 'master', 'jordan', 'superman',
  'harley', 'ranger', 'buster', 'thomas', 'tigger', 'robert', 'soccer',
  'batman', 'test', 'pass', 'kelly', 'jordan23', 'jordan1', 'love',
  'andrea', 'ferrari', 'cookie', 'charlie', 'aa123456', 'jordan123',
  'liverpool', 'chelsea', 'blahblah', 'matrix', 'whatever', 'hello',
  'hello123', 'hello1', 'hello12', 'hello1234', 'hello12345'
];

// Cache for API passwords
let cachedCommonPasswords: string[] | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

async function fetchCommonPasswords(): Promise<string[]> {
  try {
    // Check if we have cached data and it's still fresh
    if (cachedCommonPasswords && (Date.now() - lastFetchTime) < CACHE_DURATION) {
      return cachedCommonPasswords;
    }

    // Try multiple reliable sources for common passwords
    const apis = [
      'https://raw.githubusercontent.com/danielmiessler/SecLists/master/Passwords/Common-Credentials/10-million-password-list-top-10000.txt',
      'https://raw.githubusercontent.com/OWASP/passfault/master/wordlists/wordlists/10k-worst-passwords.txt'
    ];

    for (const apiUrl of apis) {
      try {
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Accept': 'text/plain',
          },
          // Add timeout to prevent hanging
          signal: AbortSignal.timeout(5000)
        });

        if (response.ok) {
          const text = await response.text();
          const passwords = text
            .split('\n')
            .map(line => line.trim().toLowerCase())
            .filter(password => password.length > 0 && password.length <= 50) // Filter out empty lines and extremely long passwords
            .slice(0, 5000); // Limit to top 5k passwords for performance

          // Cache the results
          cachedCommonPasswords = passwords;
          lastFetchTime = Date.now();
          
          console.log(`Successfully fetched ${passwords.length} common passwords from ${apiUrl}`);
          return passwords;
        }
      } catch (error) {
        console.warn(`Failed to fetch from ${apiUrl}:`, error);
        continue;
      }
    }

    // If all APIs fail, use fallback
    console.warn('All password APIs failed, using fallback list');
    return FALLBACK_COMMON_PASSWORDS;
  } catch (error) {
    console.error('Error fetching common passwords:', error);
    return FALLBACK_COMMON_PASSWORDS;
  }
}

export interface PasswordValidationResult {
  isValid: boolean;
  score: number; // 0-5 (very weak to very strong)
  requirements: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    symbol: boolean;
    notCommon: boolean;
  };
  feedback: string[];
}

export async function validatePassword(password: string): Promise<PasswordValidationResult> {
  const commonPasswords = await fetchCommonPasswords();
  
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    notCommon: password.length >= 8 && 
               /[A-Z]/.test(password) && 
               /[a-z]/.test(password) && 
               /\d/.test(password) && 
               /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) 
               ? !commonPasswords.includes(password.toLowerCase()) 
               : true
  };

  const feedback: string[] = [];
  
  if (!requirements.length) feedback.push('At least 8 characters');
  if (!requirements.uppercase) feedback.push('One uppercase letter');
  if (!requirements.lowercase) feedback.push('One lowercase letter');
  if (!requirements.number) feedback.push('One number');
  if (!requirements.symbol) feedback.push('One special character');
  
  // Check if all basic requirements are met
  const allBasicRequirementsMet = requirements.length && requirements.uppercase && requirements.lowercase && requirements.number && requirements.symbol;
  
  // Only show "Not a common password" feedback if all other requirements are met
  if (allBasicRequirementsMet && !requirements.notCommon) feedback.push('Not a common password');

  // Calculate strength score (0-4) - More strict scoring
  let score = 0;
  
  // Basic requirements (each worth 0.5 points)
  if (requirements.length) score += 0.5;
  if (requirements.uppercase) score += 0.5;
  if (requirements.lowercase) score += 0.5;
  if (requirements.number) score += 0.5;
  if (requirements.symbol) score += 0.5;
  
  // Length bonus (more strict)
  if (password.length >= 10) score += 0.5;
  if (password.length >= 12) score += 0.5;
  if (password.length >= 16) score += 0.5;
  
  // Complexity bonus (check for mixed case, numbers, symbols)
  const hasMixedCase = /[A-Z]/.test(password) && /[a-z]/.test(password);
  const hasNumbersAndSymbols = /\d/.test(password) && /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  const hasNoRepeatingChars = !/(.)\1{2,}/.test(password); // No 3+ repeating characters
  
  if (hasMixedCase) score += 0.5;
  if (hasNumbersAndSymbols) score += 0.5;
  if (hasNoRepeatingChars) score += 0.5;
  
  // Only count "notCommon" if all basic requirements are met (worth 1 point)
  if (allBasicRequirementsMet && requirements.notCommon) score += 1;
  
  // Cap at 5 and round to nearest integer
  score = Math.min(Math.round(score), 5);

  const isValid = Object.values(requirements).every(req => req);

  return {
    isValid,
    score,
    requirements,
    feedback
  };
}

export function getPasswordStrengthText(score: number): string {
  switch (score) {
    case 0: return 'Very Weak';
    case 1: return 'Weak';
    case 2: return 'Fair';
    case 3: return 'Good';
    case 4: return 'Strong';
    case 5: return 'Very Strong';
    default: return 'Very Weak';
  }
}

export function getPasswordStrengthColor(score: number): string {
  switch (score) {
    case 0: return 'bg-red-500';
    case 1: return 'bg-orange-500';
    case 2: return 'bg-yellow-500';
    case 3: return 'bg-blue-500';
    case 4: return 'bg-green-500';
    case 5: return 'bg-emerald-500';
    default: return 'bg-gray-300';
  }
}

export function validatePasswordConfirmation(password: string, confirmPassword: string): boolean {
  return password === confirmPassword && password.length > 0;
} 