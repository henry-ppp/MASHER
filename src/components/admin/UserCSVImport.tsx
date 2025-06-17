"use client"

import { CSVImportWrapper } from "./CSVImport"
import { roleEnum } from "@/db/schema/enums"

type Role = typeof roleEnum.enumValues[number]

export function UserCSVImport({ onUsersImported }: { onUsersImported?: () => Promise<void> }) {
  const handleImport = async (data: any[]) => {
    // Validate roles
    const validRoles = roleEnum.enumValues
    const invalidRows = data.filter((row) => {
      const roles = row.roles?.split(",").map((r: string) => r.trim()) || []
      return roles.some((role: string) => !validRoles.includes(role as Role))
    })

    if (invalidRows.length > 0) {
      throw new Error(
        `Invalid roles found in rows: ${invalidRows
          .map((row) => row.ubc_email)
          .join(", ")}. Valid roles are: ${validRoles.join(", ")}`
      )
    }

    // Get the token from localStorage
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Not authenticated. Please log in.')
    }

    const response = await fetch("/api/admin/users/bulk", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Failed to import users")
    }

    // Call onUsersImported if provided
    if (onUsersImported) {
      await onUsersImported();
    }
  }

  const handleUndo = async (importId: string) => {
    // Get the token from localStorage
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Not authenticated. Please log in.')
    }

    const response = await fetch(`/api/admin/users/bulk?importId=${importId}`, {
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

  return (
    <CSVImportWrapper
      title="Import Users"
      description={`Import users from a CSV file. The CSV should have the following columns: ubc_email, username, legal_first_name, legal_last_name, preferred_name, phone_number, roles. Valid roles are: ${roleEnum.enumValues.join(
        ", "
      )}`}
      onImport={handleImport}
      onUndo={handleUndo}
      templateUrl="/templates/users.csv"
    />
  )
} 