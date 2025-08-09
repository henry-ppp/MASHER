"use client"

import { CSVImportWrapper } from "./CSVImport"
import { useState, useEffect, useCallback } from 'react'
import CourseForm from './sections/forms/CourseForm'
import CourseOfferingForm from './sections/forms/CourseOfferingForm'
import CourseMeetingForm from './sections/forms/CourseMeetingForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BulkImportButton } from '@/components/csv/BulkImportComponent'
import { toast } from 'sonner'
import { Loader2, Upload } from 'lucide-react'

const VALID_TYPES = ["course", "term", "offering", "meeting"] as const
const VALID_STATUSES = ["draft", "open", "closed", "archived"] as const

type AcademicType = typeof VALID_TYPES[number]
type OfferingStatus = typeof VALID_STATUSES[number]

export function AcademicCSVImport() {
  const [showCourseForm, setShowCourseForm] = useState(false)
  const [showOfferingForm, setShowOfferingForm] = useState(false)
  const [showMeetingForm, setShowMeetingForm] = useState(false)
  const [currentRow, setCurrentRow] = useState<any>(null)
  const [courses, setCourses] = useState<any[]>([])
  const [terms, setTerms] = useState<any[]>([])
  const [offerings, setOfferings] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) throw new Error('Not authenticated')

        const [coursesRes, termsRes, offeringsRes] = await Promise.all([
          fetch('/api/admin/courses', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }),
          fetch('/api/admin/terms', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }),
          fetch('/api/admin/offerings', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
        ])

        if (!coursesRes.ok || !termsRes.ok || !offeringsRes.ok) {
          throw new Error('Failed to fetch data')
        }

        const [coursesData, termsData, offeringsData] = await Promise.all([
          coursesRes.json(),
          termsRes.json(),
          offeringsRes.json()
        ])

        setCourses(coursesData)
        setTerms(termsData)
        setOfferings(offeringsData)
      } catch (error) {
        toast.error(`Failed to fetch data: ${error instanceof Error ? error.message : 'Unknown error'}`)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Handle successful bulk import - refresh local data
  const handleBulkImportSuccess = useCallback(async (result: any) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      // Refresh local state with new data if anything was created
      if (result.coursesCreated > 0) {
        const coursesRes = await fetch('/api/admin/courses', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (coursesRes.ok) {
          const newCourses = await coursesRes.json();
          setCourses(newCourses);
        }
      }

      if (result.termsCreated > 0) {
        const termsRes = await fetch('/api/admin/terms', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (termsRes.ok) {
          const newTerms = await termsRes.json();
          setTerms(newTerms);
        }
      }

      if (result.offeringsCreated > 0) {
        const offeringsRes = await fetch('/api/admin/offerings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (offeringsRes.ok) {
          const newOfferings = await offeringsRes.json();
          setOfferings(newOfferings);
        }
      }

      toast.success(`Successfully imported ${result.coursesCreated} courses, ${result.termsCreated} terms, and ${result.offeringsCreated} offerings`);
    } catch (error) {
      console.error('Error refreshing data after import:', error);
    }
  }, []);

  const handleUndo = async (importId: string) => {
    // Get the token from localStorage
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Not authenticated. Please log in.')
    }

    const response = await fetch(`/api/admin/academic/bulk?importId=${importId}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Failed to revert import")
    }
  }

  const handleCourseSubmit = async (data: any) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Not authenticated')

      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subject: currentRow.subject,
          number: currentRow.number,
          title: currentRow.title,
          description: currentRow.description
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to create course')
      }

      const newCourse = await response.json()
      setCourses(prev => [...prev, newCourse])
      toast.success(`Created course ${currentRow.subject}-${currentRow.number}`)
      setShowCourseForm(false)
    } catch (error) {
      toast.error(`Failed to create course ${currentRow.subject}-${currentRow.number}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const handleOfferingSubmit = async (data: any) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Not authenticated')

      // Find course by subject and number
      const [subject, number] = currentRow.course_id.split('-')
      const course = courses.find(c => c.subject === subject && c.number === number)
      if (!course) throw new Error(`Course not found: ${currentRow.course_id}`)

      // Find term by code
      const term = terms.find(t => t.code === currentRow.term_id)
      if (!term) throw new Error(`Term not found: ${currentRow.term_id}`)

      const response = await fetch('/api/admin/offerings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          courseId: course.id,
          termId: term.id,
          section: currentRow.section,
          seats: parseInt(currentRow.seats),
          status: currentRow.status || 'draft',
          startDate: currentRow.start_date,
          endDate: currentRow.end_date,
          syllabusUrl: currentRow.syllabus_url
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to create offering')
      }

      const newOffering = await response.json()
      setOfferings(prev => [...prev, newOffering])
      toast.success(`Created offering ${currentRow.course_id}-${currentRow.term_id}-${currentRow.section}`)
      setShowOfferingForm(false)
    } catch (error) {
      toast.error(`Failed to create offering ${currentRow.course_id}-${currentRow.term_id}-${currentRow.section}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const handleMeetingSubmit = async (data: any) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Not authenticated')

      // Find offering by course-term-section
      const [subject, number, termCode, section] = currentRow.offering_id.split('-')
      
      // Find course
      const course = courses.find(c => c.subject === subject && c.number === number)
      if (!course) throw new Error(`Course not found: ${subject}-${number}`)

      // Find term
      const term = terms.find(t => t.code === termCode)
      if (!term) throw new Error(`Term not found: ${termCode}`)

      // Find offering
      const offering = offerings.find(o => 
        o.courseId === course.id && 
        o.termId === term.id && 
        o.section === section
      )
      if (!offering) throw new Error(`Offering not found: ${currentRow.offering_id}`)

      // Parse day_of_week
      let dayOfWeek: number
      if (typeof currentRow.day_of_week === 'string') {
        const dayMap: { [key: string]: number } = {
          'monday': 1, 'mon': 1,
          'tuesday': 2, 'tue': 2,
          'wednesday': 3, 'wed': 3,
          'thursday': 4, 'thu': 4,
          'friday': 5, 'fri': 5,
          'saturday': 6, 'sat': 6,
          'sunday': 7, 'sun': 7
        }
        const dayName = currentRow.day_of_week.toLowerCase()
        dayOfWeek = dayMap[dayName] || parseInt(currentRow.day_of_week)
        if (isNaN(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 7) {
          throw new Error(`Invalid day of week: ${currentRow.day_of_week}`)
        }
      } else {
        dayOfWeek = currentRow.day_of_week
      }

      const response = await fetch('/api/admin/meetings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          offeringId: offering.id,
          dayOfWeek,
          startTime: currentRow.start_time,
          endTime: currentRow.end_time
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to create meeting')
      }

      toast.success(`Created meeting for ${currentRow.offering_id}`)
      setShowMeetingForm(false)
    } catch (error) {
      toast.error(`Failed to create meeting for ${currentRow.offering_id}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  return (
    <>
      {isLoading ? (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading data...</span>
        </div>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Import Academic Data</CardTitle>
              <p className="text-sm text-muted-foreground">
                Import courses, terms, offerings, and meetings from a Workday CSV or XLSX file.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <BulkImportButton 
                  options={{
                    acceptedFileTypes: '.csv,.xlsx',
                    multiple: true,
                    onSuccess: handleBulkImportSuccess,
                    showToasts: true
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                >
                  <Upload className="w-4 h-4" />
                  Import Files
                </BulkImportButton>
                
                <Button variant="outline" asChild>
                  <a href="/templates/academic.csv" download>
                    Download Template
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Dialog open={showCourseForm} onOpenChange={setShowCourseForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Course</DialogTitle>
              </DialogHeader>
              <CourseForm
                formData={currentRow || {}}
                setFormData={() => {}}
                onSubmit={handleCourseSubmit}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={showOfferingForm} onOpenChange={setShowOfferingForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Offering</DialogTitle>
              </DialogHeader>
              <CourseOfferingForm
                formData={currentRow || {}}
                setFormData={() => {}}
                onSubmit={handleOfferingSubmit}
                courses={courses}
                terms={terms}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={showMeetingForm} onOpenChange={setShowMeetingForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Meeting</DialogTitle>
              </DialogHeader>
              <CourseMeetingForm
                onSubmit={handleMeetingSubmit}
                onCancel={() => setShowMeetingForm(false)}
                offerings={offerings}
                initialData={currentRow || undefined}
              />
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  )
} 