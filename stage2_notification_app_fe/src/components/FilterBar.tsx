"use client";

import React from "react";
import { ToggleButtonGroup, ToggleButton, Box } from "@mui/material";
import { Log } from "@/lib/logger";

type FilterValue = "all" | "Event" | "Result" | "Placement";

interface FilterBarProps {
  value: FilterValue;
  onChange: (value: FilterValue) => void;
}

const FILTERS: { label: string; value: FilterValue }[] = [
  { label: "All", value: "all" },
  { label: "Events", value: "Event" },
  { label: "Results", value: "Result" },
  { label: "Placements", value: "Placement" },
];

export default function FilterBar({ value, onChange }: FilterBarProps) {
  const handleChange = async (
    _: React.MouseEvent<HTMLElement>,
    newValue: FilterValue | null
  ) => {
    if (newValue === null) return; // don't allow deselect
    onChange(newValue);
    await Log(
      "frontend",
      "debug",
      "component",
      `Filter applied: ${newValue}`
    );
  };

  return (
    <Box sx={{ mb: 2.5 }}>
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={handleChange}
        size="small"
        sx={{
          "& .MuiToggleButtonGroup-grouped": {
            border: "1px solid rgba(255, 255, 255, 0.08)",
            "&:not(:first-of-type)": {
              marginLeft: -1,
              borderLeft: "1px solid rgba(255, 255, 255, 0.08)",
            },
          },
        }}
      >
        {FILTERS.map((f) => (
          <ToggleButton key={f.value} value={f.value}>
            {f.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
