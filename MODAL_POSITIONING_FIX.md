# Modal Positioning Fix for Sidebar Overlap

## Problem
The Assign TA modal and other modals in the application were using `fixed inset-0` positioning, which caused them to cover the entire viewport including the sidebar on larger screens. This created a poor user experience where the modal would overlap with the sidebar instead of positioning itself relative to the main content area.

## Solution
Updated the modal positioning to use responsive Tailwind CSS classes that account for the sidebar width on larger screens:

### Changes Made

1. **`src/components/calendar/assign-ta/AssignTAModal.tsx`**
   - Changed from: `className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"`
   - Changed to: `className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm xl:pl-64"`

2. **`src/app/ta-assigning/page.tsx`**
   - Changed from: `className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"`
   - Changed to: `className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 xl:pl-64"`

3. **`src/components/scheduler/ta-assigning/AssignTAModal.tsx`**
   - Changed from: `className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"`
   - Changed to: `className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 xl:pl-64"`

4. **`src/components/scheduler/ta-assigning/TAPanel.tsx`**
   - Changed from: `className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"`
   - Changed to: `className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 xl:pl-64"`

## How It Works

- **`xl:pl-64`**: Adds left padding of 256px (equivalent to the sidebar width `w-64`) on extra-large screens and above
- **Responsive Behavior**: 
  - On screens ≥1280px (xl breakpoint): Modal is positioned to the right of the sidebar
  - On smaller screens: Modal uses the full viewport width (no padding)
- **Sidebar Width**: The sidebar uses `w-64` (256px) as defined in `src/components/ui/sidebar.tsx`

## Benefits

1. **Better UX**: Modals no longer overlap with the sidebar on larger screens
2. **Responsive**: Works correctly on both desktop and mobile devices
3. **Consistent**: All modals in the application now use the same positioning approach
4. **Maintainable**: Uses Tailwind's responsive utilities instead of custom CSS calculations

## Testing

The fix should be tested on:
- Large desktop screens (≥1280px) to ensure modals don't overlap with sidebar
- Medium screens (<1280px) to ensure modals still work correctly
- Mobile devices to ensure full viewport usage
- Different modal types (Assign TA, Hours Assignment, etc.) 