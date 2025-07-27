import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validateXSS, validateFileContent, validateCSVContent } from '@/lib/xss-validator';

describe('XSS Validator', () => {
  describe('validateXSS', () => {
    it('should detect script tags', () => {
      const maliciousInput = '<script>alert("xss")</script>';
      const result = validateXSS(maliciousInput);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      expect(result.threats.some(threat => threat.includes('script'))).toBe(true);
    });

    it('should detect JavaScript URLs', () => {
      const maliciousInput = 'javascript:alert("xss")';
      const result = validateXSS(maliciousInput);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      // Check for any threat related to JavaScript or script tags
      expect(result.threats.some(threat => 
        threat.toLowerCase().includes('javascript') || 
        threat.toLowerCase().includes('script')
      )).toBe(true);
    });

    it('should detect event handlers', () => {
      const maliciousInput = '<img src=x onerror=alert("xss")>';
      const result = validateXSS(maliciousInput);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      expect(result.threats.some(threat => threat.includes('event handler'))).toBe(true);
    });

    it('should accept safe content', () => {
      const safeInput = 'CPSC 110 Programming Fundamentals';
      const result = validateXSS(safeInput);
      
      expect(result.isValid).toBe(true);
      expect(result.threats).toEqual([]);
    });
  });

  describe('validateCSVContent', () => {
    it('should detect CSV injection patterns', () => {
      const maliciousCsv = '=HYPERLINK("javascript:alert(\'xss\')","Click me")';
      const result = validateCSVContent(maliciousCsv);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      expect(result.threats.some(threat => threat.includes('CSV injection'))).toBe(true);
    });

    it('should detect command injection', () => {
      const maliciousCsv = '=cmd|/c calc';
      const result = validateCSVContent(maliciousCsv);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      expect(result.threats.some(threat => threat.includes('Command injection'))).toBe(true);
    });

    it('should accept safe CSV content', () => {
      const safeCsv = 'type,subject,number,title\ncourse,CPSC,110,Programming';
      const result = validateCSVContent(safeCsv);
      
      expect(result.isValid).toBe(true);
      expect(result.threats).toEqual([]);
    });
  });

  describe('validateFileContent', () => {
    it('should detect executable file types', () => {
      const content = 'some content';
      const fileName = 'malicious.exe';
      const result = validateFileContent(content, fileName);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      expect(result.threats.some(threat => threat.includes('Executable file type'))).toBe(true);
    });

    it('should validate CSV files for injection', () => {
      const maliciousContent = '=HYPERLINK("javascript:alert(\'xss\')","Click me")';
      const fileName = 'data.csv';
      const result = validateFileContent(maliciousContent, fileName);
      
      expect(result.isValid).toBe(false);
      expect(result.threats.length).toBeGreaterThan(0);
      expect(result.threats.some(threat => threat.includes('CSV injection'))).toBe(true);
    });

    it('should accept safe file content', () => {
      const safeContent = 'type,subject,number,title\ncourse,CPSC,110,Programming';
      const fileName = 'data.csv';
      const result = validateFileContent(safeContent, fileName);
      
      expect(result.isValid).toBe(true);
      expect(result.threats).toEqual([]);
    });
  });

  describe('Error Messages', () => {
    it('should return specific error messages for different threats', () => {
      const testCases = [
        {
          input: '<script>alert("xss")</script>',
          expectedPattern: 'script tag'
        },
        {
          input: 'javascript:alert("xss")',
          expectedPattern: 'javascript'
        },
        {
          input: '<img src=x onerror=alert("xss")>',
          expectedPattern: 'event handler'
        },
        {
          input: '=HYPERLINK("javascript:alert(\'xss\')","Click me")',
          expectedPattern: 'CSV injection'
        }
      ];

      testCases.forEach(({ input, expectedPattern }) => {
        const result = validateXSS(input);
        expect(result.isValid).toBe(false);
        expect(result.threats.some(threat => 
          threat.toLowerCase().includes(expectedPattern.toLowerCase())
        )).toBe(true);
      });
    });
  });
}); 