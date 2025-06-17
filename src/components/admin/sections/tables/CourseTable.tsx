import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { courses } from '@/db/schema/academic';
import type { InferModel } from 'drizzle-orm';

type Course = InferModel<typeof courses>;

interface CourseTableProps {
  courses: Course[];
  onAdd: (course: Partial<Course>) => void;
  onEdit: (course: Partial<Course>) => void;
  onDelete: (courseId: string) => void;
}

export default function CourseTable({ courses, onAdd, onEdit, onDelete }: CourseTableProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Courses</h2>
        <Button onClick={() => onAdd({})}>
          <Plus className="w-4 h-4 mr-2" />
          Add Course
        </Button>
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
            {courses.map((course) => (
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
                      onClick={() => onDelete(course.id)}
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
    </div>
  );
} 