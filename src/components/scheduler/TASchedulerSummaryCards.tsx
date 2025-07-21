"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function TASchedulerSummaryCards({ term = "" }: { term?: string }) {
    const [summary, setSummary] = useState([
        { label: "Total TAs Assigned", value: 0 },
        { label: "Avg. Assign-per Student", value: "0" },
        { label: "Unassigned Courses", value: 0 },
        { label: "Students w. Heavy Workloads", value: 0 },
    ]);

    useEffect(() => {
        async function fetchSummary() {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    console.error("No token found");
                    return;
                }
                const url = term ? `/api/ta-scheduler/summary?term=${encodeURIComponent(term)}` : "/api/ta-scheduler/summary";
                console.log("Fetching summary with term:", term, "URL:", url);
                const res = await fetch(url, {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!res.ok) throw new Error("Failed to fetch summary");

                const data = await res.json();
                console.log("Summary data received:", data);

                setSummary([
                    {
                        label: "Total TAs Assigned",
                        value: data.totalTAsAssigned,
                    },
                    {
                        label: "Avg. Assign-per Student",
                        value: data.sectionsPerTA
                    },
                    {
                        label: "Unassigned Courses",
                        value: data.unassignedCourses
                    },
                    {
                        label: "Students w. Heavy Workloads",
                        value: data.studentsWithHeavyWorkloads
                    },
                ]);
            } catch (error) {
                console.error("TA Scheduler Summary fetch error:", error);
            }
        }

        fetchSummary();
    }, [term]);

    return (
        <section
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}
        >
            {summary.map((item) => (
                <Card
                    key={item.label}
                    className="transition-shadow hover:shadow-lg border border-gray-200"
                    role="region"
                    aria-label={item.label}
                >
                    <CardContent className="flex flex-col items-center justify-center py-8">
                        <div className="text-4xl font-extrabold text-blue-700">
                            {item.value}
                        </div>
                        <div className="text-base text-gray-600 mt-2 text-center font-medium">
                            {item.label}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </section>
    );
} 