"use client";

import { AssigneeSummary } from "@/domain/entities/user.entity";
import { Select } from "../ui/Select";

interface AssigneePickerProps {
  assignees: AssigneeSummary[];
  value?: string | null;
  onChange: (assigneeId: string | null) => void;
}

export function AssigneePicker({ assignees, value, onChange }: AssigneePickerProps) {
  return (
    <Select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value ? e.target.value : null)}
      aria-label="Assignee"
    >
      <option value="">Unassigned</option>
      {assignees.map((member) => (
        <option key={member.id} value={member.id}>
          {member.fullName}
        </option>
      ))}
    </Select>
  );
}
