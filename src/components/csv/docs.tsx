"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FileText } from 'lucide-react';
import DocsModal from './DocsModal';

interface DocsProps {
  courseId: string;
  courseCode?: string;
  termName?: string;
  currentTermCode?: string;
  children?: React.ReactNode;
  className?: string;
}

const Docs: React.FC<DocsProps> = ({ courseId, courseCode, termName, currentTermCode, children, className }) => {
  const [isOpen, setIsOpen] = useState(false);

  const defaultStyles = "px-4 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-100 transition";
  const buttonStyles = className || defaultStyles;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button type="button" className={buttonStyles}>
          {children || (
            <>
              <FileText className="w-4 h-4 mr-2" />
              Docs
            </>
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DocsModal 
          courseId={courseId} 
          courseCode={courseCode}
          termName={termName}
          currentTermCode={currentTermCode}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default Docs;
