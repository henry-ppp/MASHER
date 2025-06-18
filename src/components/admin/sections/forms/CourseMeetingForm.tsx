import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { courseMeetings } from '@/db/schema/academic';
import type { InferModel } from 'drizzle-orm';

type CourseMeeting = InferModel<typeof courseMeetings>;

interface CourseMeetingFormProps {
  onSubmit: (meeting: Partial<CourseMeeting>) => void;
  onCancel: () => void;
  offerings: Array<{
    id: string;
    course: {
      subject: string;
      number: string;
      title: string;
    };
    term?: {
      code: string;
    };
  }>;
  initialData?: Partial<CourseMeeting>;
}

const DAYS_OF_WEEK = [
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
  { value: '7', label: 'Sunday' },
];

export default function CourseMeetingForm({ onSubmit, onCancel, offerings, initialData }: CourseMeetingFormProps) {
  const [formData, setFormData] = useState<Partial<CourseMeeting>>({
    id: initialData?.id,
    offeringId: initialData?.offeringId || undefined,
    dayOfWeek: initialData?.dayOfWeek || undefined,
    startTime: initialData?.startTime || '',
    endTime: initialData?.endTime || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    // Validate all required fields
    if (!formData.offeringId || !formData.dayOfWeek || !formData.startTime || !formData.endTime) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      // Convert dayOfWeek to number if it's a string
      const meetingData = {
        ...formData,
        dayOfWeek: typeof formData.dayOfWeek === 'string' ? parseInt(formData.dayOfWeek) : formData.dayOfWeek,
      };

      console.log('Submitting meeting data:', meetingData);
      await onSubmit(meetingData);
    } catch (error) {
      console.error('Error submitting meeting:', error);
      alert('Failed to submit meeting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatOfferingLabel = (offering: CourseMeetingFormProps['offerings'][0]) => {
    const courseInfo = `${offering.course.subject} ${offering.course.number} - ${offering.course.title}`;
    return offering.term ? `${courseInfo} (${offering.term.code})` : courseInfo;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="offering">Course Offering</Label>
        <Select
          id="offering"
          value={formData.offeringId || ''}
          onValueChange={(value) => setFormData({ ...formData, offeringId: value })}
          required
        >
          <SelectTrigger id="offering" aria-label="Course Offering">
            <SelectValue placeholder="Select a course offering" />
          </SelectTrigger>
          <SelectContent>
            {offerings.map((offering) => (
              <SelectItem key={offering.id} value={offering.id}>
                {formatOfferingLabel(offering)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="dayOfWeek">Day of Week</Label>
        <Select
          id="dayOfWeek"
          value={formData.dayOfWeek?.toString()}
          onValueChange={(value) => setFormData({ ...formData, dayOfWeek: parseInt(value) })}
          required
        >
          <SelectTrigger id="dayOfWeek" aria-label="Day of Week">
            <SelectValue placeholder="Select a day" />
          </SelectTrigger>
          <SelectContent>
            {DAYS_OF_WEEK.map((day) => (
              <SelectItem key={day.value} value={day.value}>
                {day.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="startTime">Start Time</Label>
        <Input
          id="startTime"
          type="time"
          value={formData.startTime}
          onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="endTime">End Time</Label>
        <Input
          id="endTime"
          type="time"
          value={formData.endTime}
          onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
          required
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : initialData ? 'Update Meeting' : 'Add Meeting'}
        </Button>
      </div>
    </form>
  );
} 