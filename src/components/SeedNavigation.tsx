"use client";

import { Button } from "@/components/ui/button";
import { Database, Home } from "lucide-react";
import Link from "next/link";

export default function SeedNavigation() {
  return (
    <div className="fixed top-4 left-4 z-50 flex gap-2">
      <Link href="/">
        <Button variant="outline" size="sm">
          <Home className="w-4 h-4 mr-2" />
          Home
        </Button>
      </Link>
      <Link href="/seed">
        <Button variant="outline" size="sm">
          <Database className="w-4 h-4 mr-2" />
          Seed Data
        </Button>
      </Link>
    </div>
  );
}