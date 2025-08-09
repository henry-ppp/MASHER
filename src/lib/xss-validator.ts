/**
 * XSS Validation Utility
 * Detects various types of XSS attacks in strings and objects
 */

export interface XSSValidationResult {
  isValid: boolean;
  threats: string[];
  sanitizedValue?: string;
}

export interface XSSValidationOptions {
  allowHtml?: boolean;
  allowScripts?: boolean;
  allowUrls?: boolean;
  allowEventHandlers?: boolean;
  maxLength?: number;
}

// Common XSS patterns to detect
const XSS_PATTERNS = {
  // Script tags and variations
  scriptTags: [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /<script\b[^>]*>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /data:text\/html/gi,
    /data:application\/javascript/gi,
  ],
  
  // Event handlers
  eventHandlers: [
    /on\w+\s*=/gi,
    /onload\s*=/gi,
    /onerror\s*=/gi,
    /onclick\s*=/gi,
    /onmouseover\s*=/gi,
    /onfocus\s*=/gi,
    /onblur\s*=/gi,
  ],
  
  // Dangerous HTML attributes
  dangerousAttributes: [
    /href\s*=\s*["']?javascript:/gi,
    /src\s*=\s*["']?javascript:/gi,
    /action\s*=\s*["']?javascript:/gi,
    /background\s*=\s*["']?javascript:/gi,
    /dynsrc\s*=\s*["']?javascript:/gi,
    /lowsrc\s*=\s*["']?javascript:/gi,
  ],
  
  // CSS expressions and imports
  cssAttacks: [
    /expression\s*\(/gi,
    /@import\s+url\s*\(/gi,
    /url\s*\(\s*["']?javascript:/gi,
  ],
  
  // Object and embed tags
  objectTags: [
    /<object\b[^>]*>/gi,
    /<embed\b[^>]*>/gi,
    /<applet\b[^>]*>/gi,
    /<form\b[^>]*>/gi,
    /<input\b[^>]*>/gi,
    /<textarea\b[^>]*>/gi,
    /<select\b[^>]*>/gi,
  ],
  
  // Meta refresh attacks
  metaRefresh: [
    /<meta[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi,
  ],
  
  // Base64 encoded attacks
  base64Attacks: [
    /data:text\/html;base64,/gi,
    /data:application\/javascript;base64,/gi,
  ],
  
  // Unicode and hex encoded attacks
  encodedAttacks: [
    /&#x?[0-9a-f]+;/gi,
    /\\x[0-9a-f]{2}/gi,
    /\\u[0-9a-f]{4}/gi,
  ],
  
  // SQL injection patterns (bonus security)
  sqlInjection: [
    /(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b)/gi,
    /(\b(or|and)\b\s+\d+\s*=\s*\d+)/gi,
    /(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b.*\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b)/gi,
  ],
  
  // CSV injection patterns
  csvInjection: [
    /^[=+\-@]/,
    /^=HYPERLINK\s*\(/gi,
    /^=IMPORTXML\s*\(/gi,
    /^=cmd\s*\|/gi,
    /^=IMPORTFEED\s*\(/gi,
    /^=IMPORTDATA\s*\(/gi,
  ],
};

/**
 * Check if a string contains XSS threats
 */
export function validateXSS(
  value: string | object | any,
  options: XSSValidationOptions = {}
): XSSValidationResult {
  const {
    allowHtml = false,
    allowScripts = false,
    allowUrls = false,
    allowEventHandlers = false,
    maxLength = 10000,
  } = options;

  const threats: string[] = [];
  let stringValue = '';

  // Convert value to string
  if (typeof value === 'string') {
    stringValue = value;
  } else if (typeof value === 'object' && value !== null) {
    stringValue = JSON.stringify(value);
  } else {
    stringValue = String(value);
  }

  // Check length
  if (stringValue.length > maxLength) {
    threats.push(`Value exceeds maximum length of ${maxLength} characters`);
  }

  // Check for script tags
  if (!allowScripts) {
    XSS_PATTERNS.scriptTags.forEach((pattern, index) => {
      if (pattern.test(stringValue)) {
        threats.push(`Detected script tag or JavaScript URL (pattern ${index + 1})`);
      }
    });
  }

  // Check for event handlers
  if (!allowEventHandlers) {
    XSS_PATTERNS.eventHandlers.forEach((pattern, index) => {
      if (pattern.test(stringValue)) {
        threats.push(`Detected event handler (pattern ${index + 1})`);
      }
    });
  }

  // Check for dangerous attributes
  if (!allowHtml) {
    XSS_PATTERNS.dangerousAttributes.forEach((pattern, index) => {
      if (pattern.test(stringValue)) {
        threats.push(`Detected dangerous HTML attribute (pattern ${index + 1})`);
      }
    });
  }

  // Check for CSS attacks
  XSS_PATTERNS.cssAttacks.forEach((pattern, index) => {
    if (pattern.test(stringValue)) {
      threats.push(`Detected CSS-based attack (pattern ${index + 1})`);
    }
  });

  // Check for object tags
  if (!allowHtml) {
    XSS_PATTERNS.objectTags.forEach((pattern, index) => {
      if (pattern.test(stringValue)) {
        threats.push(`Detected dangerous HTML tag (pattern ${index + 1})`);
      }
    });
  }

  // Check for meta refresh attacks
  XSS_PATTERNS.metaRefresh.forEach((pattern, index) => {
    if (pattern.test(stringValue)) {
      threats.push(`Detected meta refresh attack (pattern ${index + 1})`);
    }
  });

  // Check for base64 attacks
  XSS_PATTERNS.base64Attacks.forEach((pattern, index) => {
    if (pattern.test(stringValue)) {
      threats.push(`Detected base64 encoded attack (pattern ${index + 1})`);
    }
  });

  // Check for encoded attacks
  XSS_PATTERNS.encodedAttacks.forEach((pattern, index) => {
    if (pattern.test(stringValue)) {
      threats.push(`Detected encoded attack (pattern ${index + 1})`);
    }
  });

  // Check for SQL injection
  XSS_PATTERNS.sqlInjection.forEach((pattern, index) => {
    if (pattern.test(stringValue)) {
      threats.push(`Detected SQL injection pattern (pattern ${index + 1})`);
    }
  });

  // Check for CSV injection
  XSS_PATTERNS.csvInjection.forEach((pattern, index) => {
    if (pattern.test(stringValue)) {
      threats.push(`Detected CSV injection pattern (pattern ${index + 1})`);
    }
  });

  const isValid = threats.length === 0;
  
  return {
    isValid,
    threats,
    sanitizedValue: isValid ? stringValue : undefined,
  };
}

/**
 * Sanitize a string by removing or encoding dangerous content
 */
export function sanitizeXSS(
  value: string,
  options: XSSValidationOptions = {}
): string {
  let sanitized = value;

  const {
    allowHtml = false,
    allowScripts = false,
    allowUrls = false,
    allowEventHandlers = false,
  } = options;

  // Remove script tags
  if (!allowScripts) {
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    sanitized = sanitized.replace(/javascript:/gi, '');
    sanitized = sanitized.replace(/vbscript:/gi, '');
    sanitized = sanitized.replace(/data:text\/html/gi, '');
    sanitized = sanitized.replace(/data:application\/javascript/gi, '');
  }

  // Remove event handlers
  if (!allowEventHandlers) {
    sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
    sanitized = sanitized.replace(/on\w+\s*=\s*[^>\s]*/gi, '');
  }

  // Remove dangerous attributes
  if (!allowHtml) {
    sanitized = sanitized.replace(/href\s*=\s*["']?javascript:[^"'\s>]*/gi, '');
    sanitized = sanitized.replace(/src\s*=\s*["']?javascript:[^"'\s>]*/gi, '');
    sanitized = sanitized.replace(/action\s*=\s*["']?javascript:[^"'\s>]*/gi, '');
  }

  // Remove CSS expressions
  sanitized = sanitized.replace(/expression\s*\([^)]*\)/gi, '');
  sanitized = sanitized.replace(/@import\s+url\s*\([^)]*\)/gi, '');

  // Remove object tags
  if (!allowHtml) {
    sanitized = sanitized.replace(/<object\b[^>]*>.*?<\/object>/gi, '');
    sanitized = sanitized.replace(/<embed\b[^>]*>/gi, '');
    sanitized = sanitized.replace(/<applet\b[^>]*>.*?<\/applet>/gi, '');
  }

  // Remove meta refresh
  sanitized = sanitized.replace(/<meta[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi, '');

  // Remove base64 attacks
  sanitized = sanitized.replace(/data:text\/html;base64,[a-zA-Z0-9+/=]*/gi, '');
  sanitized = sanitized.replace(/data:application\/javascript;base64,[a-zA-Z0-9+/=]*/gi, '');

  // Clean up extra whitespace
  sanitized = sanitized.replace(/\s+/g, ' ').trim();

  return sanitized;
}

/**
 * Validate CSV content for injection attacks
 */
export function validateCSVContent(
  csvContent: string,
  options: XSSValidationOptions = {}
): XSSValidationResult {
  const lines = csvContent.split('\n');
  const threats: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const cells = line.split(',');

    for (let j = 0; j < cells.length; j++) {
      const cell = cells[j].trim().replace(/^["']|["']$/g, ''); // Remove quotes
      
      // Check for CSV injection patterns
      if (cell.match(/^[=+\-@]/)) {
        threats.push(`CSV injection detected at line ${i + 1}, column ${j + 1}: "${cell}"`);
      }

      // Check for formula injection
      if (cell.match(/^=HYPERLINK\s*\(/i)) {
        threats.push(`HYPERLINK formula detected at line ${i + 1}, column ${j + 1}: "${cell}"`);
      }

      if (cell.match(/^=IMPORTXML\s*\(/i)) {
        threats.push(`IMPORTXML formula detected at line ${i + 1}, column ${j + 1}: "${cell}"`);
      }

      if (cell.match(/^=cmd\s*\|/i)) {
        threats.push(`Command injection detected at line ${i + 1}, column ${j + 1}: "${cell}"`);
      }

      // Check for XSS in CSV content
      const xssResult = validateXSS(cell, options);
      if (!xssResult.isValid) {
        threats.push(`XSS detected at line ${i + 1}, column ${j + 1}: ${xssResult.threats.join(', ')}`);
      }
    }
  }

  return {
    isValid: threats.length === 0,
    threats,
  };
}

/**
 * Validate file content for security threats
 */
export function validateFileContent(
  content: string | Buffer,
  fileName: string,
  options: XSSValidationOptions = {}
): XSSValidationResult {
  const contentStr = typeof content === 'string' ? content : content.toString('utf8');
  const threats: string[] = [];

  // Check file extension
  const extension = fileName.toLowerCase().split('.').pop();
  if (extension === 'exe' || extension === 'bat' || extension === 'cmd' || extension === 'ps1') {
    threats.push(`Executable file type detected: ${extension}`);
  }

  // Check for CSV content
  if (extension === 'csv') {
    const csvResult = validateCSVContent(contentStr, options);
    threats.push(...csvResult.threats);
  }

  // Check for general XSS
  const xssResult = validateXSS(contentStr, options);
  threats.push(...xssResult.threats);

  return {
    isValid: threats.length === 0,
    threats,
  };
} 