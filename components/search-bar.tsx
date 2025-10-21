"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function SearchBar({
  value,
  onChange,
  dateValue,
  onDateChange,
}: {
  value: string
  onChange: (v: string) => void
  dateValue: string
  onDateChange: (v: string) => void
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="search">Search</Label>
        <Input
          id="search"
          placeholder="Search by keywords, tags, or descriptions"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>Date</Label>
        <Select value={dateValue} onValueChange={onDateChange}>
          <SelectTrigger>
            <SelectValue placeholder="All time" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All time</SelectItem>
            <SelectItem value="last-7">Last 7 days</SelectItem>
            <SelectItem value="last-30">Last 30 days</SelectItem>
            <SelectItem value="this-year">This year</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
