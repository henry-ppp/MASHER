import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Plus, Search } from 'lucide-react';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { courses } from '@/db/schema/academic';
import type { InferModel } from 'drizzle-orm';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

type Course = InferModel<typeof courses>;

interface CourseTableProps {
  courses: Course[];
  onAdd: (course: Partial<Course>) => void;
  onEdit: (course: Partial<Course>) => void;
  onDelete: (courseId: string) => void;
}

export default function CourseTable({ courses, onAdd, onEdit, onDelete }: CourseTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmationDialog, setConfirmationDialog] = useState({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const handleDelete = (courseId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course',
      description: 'Are you sure you want to delete this course? This action cannot be undone.',
      onConfirm: () => {
        onDelete(courseId);
      },
    });
  };

  const filteredCourses = courses.filter((course) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      course.subject.toLowerCase().includes(searchLower) ||
      course.number.toLowerCase().includes(searchLower) ||
      course.title.toLowerCase().includes(searchLower) ||
      (course.description?.toLowerCase().includes(searchLower) ?? false)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Courses</h2>
        <Button onClick={() => onAdd({})}>
          <Plus className="w-4 h-4 mr-2" />
          Add Course
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search courses by subject, number, or title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Subject</TableHead>
              <TableHead className="w-[100px]">Number</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[100px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCourses.map((course) => (
              <TableRow key={course.id} className="hover:bg-gray-50 transition-colors">
                <TableCell className="font-medium">{course.subject}</TableCell>
                <TableCell>{course.number}</TableCell>
                <TableCell>{course.title}</TableCell>
                <TableCell className="max-w-md truncate">{course.description}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(course)}
                      className="h-8 w-8 p-0 hover:bg-gray-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(course.id)}
                      className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmationDialog.open}
        onOpenChange={(open) => setConfirmationDialog(prev => ({ ...prev, open }))}
        title={confirmationDialog.title}
        description={confirmationDialog.description}
        onConfirm={confirmationDialog.onConfirm}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
} 