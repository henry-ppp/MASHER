"use client"

import { CSVImportWrapper } from "./CSVImport"
import { useState, useEffect } from 'react'
import CourseForm from './sections/forms/CourseForm'
import CourseOfferingForm from './sections/forms/CourseOfferingForm'
import CourseMeetingForm from './sections/forms/CourseMeetingForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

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

  const handleImport = async (data: any[]) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Not authenticated')

      // Validate that data has the expected Workday CSV format
      const requiredHeaders = [
        'type', 'subject', 'number', 'title', 'description', 'code', 'name',
        'start_date', 'end_date', 'section', 'seats', 'status',
        'syllabus_url', 'day_of_week', 'start_time', 'end_time'
      ]

      const invalidRows = data.filter((row) => {
        // Check if all required fields are present
        return requiredHeaders.some(header => !row.hasOwnProperty(header))
      })

      if (invalidRows.length > 0) {
        throw new Error(`Invalid CSV format. Missing required headers: ${requiredHeaders.join(', ')}`)
      }

      // First, parse the Workday CSV format
      const parseRes = await fetch('/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ csvData: data })
      })

      if (!parseRes.ok) {
        const errorData = await parseRes.json()
        throw new Error(errorData.message || 'Failed to parse CSV data')
      }

      const parseResult = await parseRes.json()
      
      if (parseResult.errors && parseResult.errors.length > 0) {
        throw new Error(`Parsing errors: ${parseResult.errors.join(', ')}`)
      }

      // Then, send parsed data to bulk import API
      if (parseResult.bulkData && parseResult.bulkData.length > 0) {
        const bulkRes = await fetch('/api/admin/academic/bulk', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(parseResult.bulkData)
        })

        if (!bulkRes.ok) {
          const errorData = await bulkRes.json()
          throw new Error(errorData.message || 'Failed to import data')
        }

        const bulkResult = await bulkRes.json()
        
        // Update local state with new data
        if (bulkResult.imported?.courses > 0) {
          // Refresh courses data
          const coursesRes = await fetch('/api/admin/courses', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (coursesRes.ok) {
            const newCourses = await coursesRes.json()
            setCourses(newCourses)
          }
        }

        if (bulkResult.imported?.terms > 0) {
          // Refresh terms data
          const termsRes = await fetch('/api/admin/terms', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (termsRes.ok) {
            const newTerms = await termsRes.json()
            setTerms(newTerms)
          }
        }

        if (bulkResult.imported?.offerings > 0) {
          // Refresh offerings data
          const offeringsRes = await fetch('/api/admin/offerings', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (offeringsRes.ok) {
            const newOfferings = await offeringsRes.json()
            setOfferings(newOfferings)
          }
        }

        toast.success(`Successfully imported ${bulkResult.imported?.courses || 0} courses, ${bulkResult.imported?.terms || 0} terms, and ${bulkResult.imported?.offerings || 0} offerings`)
      } else {
        throw new Error('No valid data to import')
      }
    } catch (error) {
      toast.error(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
      throw error
    }
  }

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
          <CSVImportWrapper
            title="Import Academic Data"
            description="Import courses, terms, offerings, and meetings from a CSV or XLSX file."
            onImport={handleImport}
            onUndo={handleUndo}
            templateUrl="/templates/academic.csv"
          />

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