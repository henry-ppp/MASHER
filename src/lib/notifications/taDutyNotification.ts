import { db } from "../../db";
import { notifications } from "@/db/schema/notifications";
import { notificationService } from "../../lib/notifications/notificationService";

export async function notifyDutyAssigned({
  recipientId,
  dutyName,
  assignedHours,
  email,
}: {
  recipientId: string;
  dutyName: string;
  assignedHours: number;
  email: string;
}) {
  try {
    const [notification] = await db.insert(notifications).values({
      channel: "email",
      recipientId,
      title: "New Duty Assigned",
      body: `You have been assigned a new duty: ${dutyName} with ${assignedHours} hours.`,
      isRead: false,
      createdAt: new Date(),
    }).returning();

    await notificationService.sendEmailNotification(
      email,
      "New Duty Assigned",
      `You have been assigned a new duty: ${dutyName} with ${assignedHours} hours.`
    );

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
}

export async function notifyDutyRemoved({
  recipientId,
  dutyName,
  email,
}: {
  recipientId: string;
  dutyName: string;
  email: string;
}) {
  try {
    const [notification] = await db.insert(notifications).values({
      channel: "email",
      recipientId,
      title: "Duty Removed",
      body: `Your duty assignment for: ${dutyName} has been removed.`,
      isRead: false,
      createdAt: new Date(),
    }).returning();

    await notificationService.sendEmailNotification(
      email,
      "Duty Removed",
      `Your duty assignment for: ${dutyName} has been removed.`
    );

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
}

export async function notifyDutyUpdated({
  recipientId,
  dutyName,
  assignedHours,
  email,
  changes,
}: {
  recipientId: string;
  dutyName: string;
  assignedHours: number;
  email: string;
  changes: {
    dutyName?: boolean;
    assignedHours?: boolean;
    useCourseMeetingTime?: boolean;
  };
}) {
  try {
    // Build a descriptive message about what changed
    const changeMessages = [];
    if (changes.dutyName) changeMessages.push("duty name");
    if (changes.assignedHours) changeMessages.push("assigned hours");
    if (changes.useCourseMeetingTime) changeMessages.push("meeting time preference");
    
    const changesText = changeMessages.join(", ");
    const body = `Your duty assignment for: ${dutyName} has been updated. Changes made: ${changesText}. Current hours: ${assignedHours}.`;

    const [notification] = await db.insert(notifications).values({
      channel: "email",
      recipientId,
      title: "Duty Assignment Updated",
      body,
      isRead: false,
      createdAt: new Date(),
    }).returning();

    await notificationService.sendEmailNotification(
      email,
      "Duty Assignment Updated",
      body
    );

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
} 