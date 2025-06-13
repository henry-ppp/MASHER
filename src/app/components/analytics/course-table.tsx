import CourseFilter from './CourseFilter';
import DownloadUploadButtons from './DownloadUploadButtons';

const courses = [
  { name: "COSC101", instructor: "Dr. Smith", ta: "Alice" },
  { name: "COSC121", instructor: "Dr. Jones", ta: "Bob" },
  // ...more courses
];

export default function CourseTable() {
  return (
    <div>
      <CourseFilter />
      <table className="w-full mt-4 bg-white rounded shadow">
        <thead>
          <tr>
            <th>Course</th>
            <th>Instructor</th>
            <th>TA Assigned</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c, i) => (
            <tr key={i}>
              <td>{c.name}</td>
              <td>{c.instructor}</td>
              <td>{c.ta}</td>
              <td><DownloadUploadButtons /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}