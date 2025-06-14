export default function CourseFilter() {
  return (
    <div className="mb-2">
      <input
        type="text"
        placeholder="Search courses"
        className="border rounded px-2 py-1 w-full"
      />
      {/* Add checkboxes for filtering if needed */}
    </div>
  );
}