import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { courses } from '@/db/schema/academic';
import type { InferModel } from 'drizzle-orm';

type Course = InferModel<typeof courses>;

interface CourseFormProps {
  formData: Partial<Course>;
  setFormData: (data: Partial<Course>) => void;
  onSubmit: (data: Partial<Course>) => void;
}

export default function CourseForm({ formData, setFormData, onSubmit }: CourseFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate course number is not negative
    if (parseInt(formData.number || '0') < 0) {
      alert('Course number cannot be negative');
      return;
    }
    
    const submitData = { ...formData };
    // Remove ID for new courses
    if (!formData.id) {
      delete submitData.id;
    }
    onSubmit(submitData);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="subject" className="block text-sm font-medium text-gray-700">Subject</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="subject"
              value={formData.subject || ''}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g., CPSC"
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="number" className="block text-sm font-medium text-gray-700">Number</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="number"
              type="number"
              min="0"
              value={formData.number || ''}
              onChange={(e) => setFormData({ ...formData, number: e.target.value })}
              placeholder="e.g., 110"
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</Label>
        <div className="relative rounded-md shadow-sm">
          <Input
            id="title"
            value={formData.title || ''}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Introduction to Programming"
            required
            className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</Label>
        <div className="relative rounded-md shadow-sm">
          <Textarea
            id="description"
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Course description..."
            rows={4}
            required
            className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
          {formData.id ? 'Update Course' : 'Create Course'}
        </Button>
      </div>
    </form>
  );
} 