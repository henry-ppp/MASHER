## Week 5 (6/10 – 6/17)

### Timesheet
**Total Hours:** ~58 hours
![dashboard](images/dashboard_Henry_week6.png)

### Current Tasks
- **#1: Reorganized the file structure to follow the nextjs best practice**  
  Restructured the project directory to align with Next.js 14 conventions, implementing a clear separation of concerns. 

- **#2: Reconfigured the docker setup to match with the new file structure**  
  Updated Docker configuration files (Dockerfile and docker-compose.yml) to reflect the new directory structure. Modified build contexts and volume mappings to ensure proper containerization of the reorganized codebase. Ensured all environment variables and dependencies are correctly referenced in the new structure.

- **#3: Fix the nginx docker bug**  
  Resolved issues with Nginx configuration in Docker that were causing routing problems. 

- **#4: Implemented Docker Hot Reload with Saad by adding volumes to the docker**  
  Collaborated with Saad to implement hot reloading in the Docker environment. Added volume mappings to enable real-time code updates without container rebuilds. Configured development-specific settings to optimize the development workflow.

- **#5: Developed Core Calendar Display (`@Calendar.tsx`)**  
  Built the main calendar grid and navigation logic, supporting month/week views and date selection.

- **#6: Integrated Event Display and Interaction (`@CalendarWithEvents.tsx`, `@EventListView.tsx`)**  
  Connected the calendar to event data, enabling event markers, popovers, and a list view for daily/weekly events.

- **#7: Implemented Date Range and Event Details Functionality (`@DateRangePicker.tsx`, `@EventDetails.tsx`)**  
  Added a date range picker for filtering and navigation, and created a detailed event view with all event metadata.

- **#8: Built Event Management UI (`@FloatingAddEventForm.tsx`, `@EventInfoSidebar.tsx`)**  
  Developed forms and sidebars for adding, editing, and viewing event information, with responsive design and validation.

- **#9: Wrote Unit and Integration Tests (`@Calendar.test.tsx`)**  
  Ensured reliability by writing comprehensive tests for calendar rendering, event handling, and user interactions.

- **#10: Backend Integration for Calendar Component (In Progress)**  
  Currently working on connecting the calendar UI to backend APIs for event data persistence, retrieval, and synchronization. This involves designing API endpoints, handling authentication, and ensuring seamless data flow between the frontend and backend.

### Progress Update (since 6/10/2025)

| **TASK/ISSUE #** | **DESCRIPTION**                                                                 | **STATUS**  |
|------------------|----------------------------------------------------------------------------------|-------------|
| Issue 9          | Reorganized project structure following Next.js best practices                   | ✅ Complete |
| Issue 9          | Updated Docker configuration to match new file structure                        | ✅ Complete |
| Issue 92         | Fixed Nginx routing and configuration issues in Docker environment              | ✅ Complete |
| Issue 127        | Implemented hot reload functionality with Docker volumes                        | ✅ Complete |
| Issue 131        | Developed Core Calendar Display (@Calendar.tsx)                                 | ✅ Complete |
| Issue 132        | Integrated Event Display and Interaction (@CalendarWithEvents.tsx, @EventListView.tsx) | ✅ Complete |
| Issue 133        | Implemented Date Range and Event Details Functionality (@DateRangePicker.tsx, @EventDetails.tsx) | ✅ Complete |
| Issue 134        | Built Event Management UI (@FloatingAddEventForm.tsx, @EventInfoSidebar.tsx)    | ✅ Complete |
| Issue 135        | Wrote Unit and Integration Tests (@Calendar.test.tsx)                            | ✅ Complete |
| Issue 136        | Backend Integration for Calendar Component (API design, data sync, etc.)         | 🚧 In Progress |

### Cycle Goal Review
Cycle Goal was to have the front end of Calendar Component fully tested and implemented. This is well accomplished. However, overall progress was slightly behind the schedule, and the team had to rush for the mvp at the end of the cycle. I put it almost 60 hours of work this week to finish as much coding and testing done, but in the future more scheduled progress should be performed.
### Next Cycle Goals 
Finish the Instructor's dashboard and include the Calendar to it.