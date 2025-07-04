# TA Scheduler: Minimum Seed Data Requirements

If your database schema is already set up, seed the following data to ensure the TA Scheduler dashboard works and looks realistic.

---

## 1. Terms

- At least 2 terms (e.g., "Fall 2024", "Winter 2025")

```sql
INSERT INTO terms (name, start_date, end_date, is_active) VALUES
('Fall 2024', '2024-09-01', '2024-12-31', true),
('Winter 2025', '2025-01-01', '2025-04-30', true);
```

---

## 2. Courses

- At least 3–5 courses with unique codes and names

```sql
INSERT INTO courses (code, name, description) VALUES
('COSC 101', 'Intro to Programming', '...'),
('COSC 121', 'Computer Science I', '...'),
('COSC 222', 'Data Structures', '...');
```

---

## 3. Users

- At least 2 instructors and 3 TAs

```sql
-- Instructors
INSERT INTO users (email, first_name, last_name, role) VALUES
('john.smith@ubc.ca', 'John', 'Smith', 'INSTRUCTOR'),
('jane.doe@ubc.ca', 'Jane', 'Doe', 'INSTRUCTOR');

-- TAs
INSERT INTO users (email, first_name, last_name, role) VALUES
('ta1@ubc.ca', 'Alice', 'Johnson', 'TA'),
('ta2@ubc.ca', 'Bob', 'Wilson', 'TA'),
('ta3@ubc.ca', 'Charlie', 'Brown', 'TA');
```

---

## 4. Course Offerings

- Each course should have at least one offering per term, with an instructor assigned

```sql
INSERT INTO course_offerings (course_id, term_id, instructor_id, section, capacity, enrolled) VALUES
(1, 1, 1, '001', 30, 25),
(2, 1, 2, '001', 40, 35),
(3, 2, 1, '001', 35, 30);
```

---

## 5. Course Meetings

- Each offering should have at least one meeting (lecture/lab/tutorial)

```sql
INSERT INTO course_meetings (offering_id, day_of_week, start_time, end_time, room, meeting_type) VALUES
(1, 1, '10:00:00', '11:30:00', 'ASC 201', 'LECTURE'),
(2, 3, '14:00:00', '16:00:00', 'ASC 301', 'LAB'),
(3, 2, '09:00:00', '10:30:00', 'ASC 202', 'LECTURE');
```

---

## 6. TA Assignments

- Assign TAs to some offerings, leave some unassigned for realism

```sql
INSERT INTO ta_assignments (ta_id, offering_id, status) VALUES
(3, 1, 'ASSIGNED'),
(4, 2, 'ASSIGNED');
-- Leave one offering with no TA assigned for "Unassigned" status
```

---

## Tips

- Use a mix of assigned and unassigned courses for dashboard variety.
- Use realistic names and emails for instructors and TAs.
- Make sure foreign keys match up (e.g., course_id, term_id, instructor_id, ta_id).

---

## Overall Sample: Complete Seed Example

Below is a complete set of SQL inserts you can copy-paste to seed your database for the TA Scheduler dashboard:

```sql
-- Terms
INSERT INTO terms (id, name, start_date, end_date, is_active) VALUES
(1, 'Fall 2024', '2024-09-01', '2024-12-31', true),
(2, 'Winter 2025', '2025-01-01', '2025-04-30', true);

-- Courses
INSERT INTO courses (id, code, name, description) VALUES
(1, 'COSC 101', 'Intro to Programming', '...'),
(2, 'COSC 121', 'Computer Science I', '...'),
(3, 'COSC 222', 'Data Structures', '...');

-- Users
INSERT INTO users (id, email, first_name, last_name, role) VALUES
(1, 'john.smith@ubc.ca', 'John', 'Smith', 'INSTRUCTOR'),
(2, 'jane.doe@ubc.ca', 'Jane', 'Doe', 'INSTRUCTOR'),
(3, 'ta1@ubc.ca', 'Alice', 'Johnson', 'TA'),
(4, 'ta2@ubc.ca', 'Bob', 'Wilson', 'TA'),
(5, 'ta3@ubc.ca', 'Charlie', 'Brown', 'TA');

-- Course Offerings
INSERT INTO course_offerings (id, course_id, term_id, instructor_id, section, capacity, enrolled) VALUES
(1, 1, 1, 1, '001', 30, 25),
(2, 2, 1, 2, '001', 40, 35),
(3, 3, 2, 1, '001', 35, 30);

-- Course Meetings
INSERT INTO course_meetings (id, offering_id, day_of_week, start_time, end_time, room, meeting_type) VALUES
(1, 1, 1, '10:00:00', '11:30:00', 'ASC 201', 'LECTURE'),
(2, 2, 3, '14:00:00', '16:00:00', 'ASC 301', 'LAB'),
(3, 3, 2, '09:00:00', '10:30:00', 'ASC 202', 'LECTURE');

-- TA Assignments
INSERT INTO ta_assignments (id, ta_id, offering_id, status) VALUES
(1, 3, 1, 'ASSIGNED'),
(2, 4, 2, 'ASSIGNED');
-- Offering 3 is left unassigned for realism
```

---

Thanks :)
