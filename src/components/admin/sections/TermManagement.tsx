'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { terms } from '@/db/schema/academic';
import type { InferModel } from 'drizzle-orm';

type Term = InferModel<typeof terms>;

interface TermFormProps {
  onSubmit: (data: Partial<Term>) => void;
  initialData?: Partial<Term>;
}

function TermForm({ onSubmit, initialData = {} }: TermFormProps) {
  const [formData, setFormData] = useState<Partial<Term>>(initialData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const formatDateForInput = (date: Date | string | null | undefined) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="code">Term Code</Label>
        <Input
          id="code"
          value={formData.code || ''}
          onChange={(e) => setFormData({ ...formData, code: e.target.value })}
          placeholder="e.g., 2024W1"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Term Name</Label>
        <Input
          id="name"
          value={formData.name || ''}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Winter 2024"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="startDate">Start Date</Label>
        <Input
          id="startDate"
          type="date"
          value={formatDateForInput(formData.startDate)}
          onChange={(e) => setFormData({ ...formData, startDate: new Date(e.target.value) })}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="endDate">End Date</Label>
        <Input
          id="endDate"
          type="date"
          value={formatDateForInput(formData.endDate)}
          onChange={(e) => setFormData({ ...formData, endDate: new Date(e.target.value) })}
          required
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
          {formData.id ? 'Update Term' : 'Create Term'}
        </Button>
      </div>
    </form>
  );
}

interface TermManagementProps {
  terms: Term[];
  onAddTerm: (term: Partial<Term>) => Promise<void>;
  onEditTerm: (term: Partial<Term>) => Promise<void>;
  onDeleteTerm: (id: string) => Promise<void>;
}

export default function TermManagement({ terms, onAddTerm, onEditTerm, onDeleteTerm }: TermManagementProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<Partial<Term> | null>(null);

  const handleSubmit = async (data: Partial<Term>) => {
    try {
      if (editingTerm) {
        await onEditTerm(data);
      } else {
        await onAddTerm(data);
      }
      setDialogOpen(false);
      setEditingTerm(null);
    } catch (error) {
      console.error('Error submitting term:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Terms</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingTerm(null)}>Add Term</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTerm ? 'Edit Term' : 'Add Term'}</DialogTitle>
            </DialogHeader>
            <TermForm onSubmit={handleSubmit} initialData={editingTerm || {}} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {terms.map((term) => (
          <div key={term.id} className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
            <div>
              <h3 className="font-semibold">{term.name}</h3>
              <p className="text-sm text-gray-500">{term.code}</p>
              <p className="text-sm text-gray-500">
                {new Date(term.startDate).toLocaleDateString()} - {new Date(term.endDate).toLocaleDateString()}
              </p>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingTerm(term);
                  setDialogOpen(true);
                }}
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDeleteTerm(term.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 