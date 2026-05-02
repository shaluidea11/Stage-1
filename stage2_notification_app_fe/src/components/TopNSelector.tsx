"use client";

import React from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from "@mui/material";

interface TopNSelectorProps {
  value: number;
  onChange: (n: number) => void;
}

const OPTIONS = [5, 10, 15, 20, 25, 50];

export default function TopNSelector({ value, onChange }: TopNSelectorProps) {
  const handleChange = (e: SelectChangeEvent<number>) => {
    onChange(Number(e.target.value));
  };

  return (
    <FormControl size="small" sx={{ minWidth: 100 }}>
      <InputLabel id="topn-label">Show top</InputLabel>
      <Select
        labelId="topn-label"
        value={value}
        onChange={handleChange}
        label="Show top"
        sx={{
          fontSize: "0.8125rem",
          "& .MuiSelect-select": {
            py: 0.75,
          },
        }}
      >
        {OPTIONS.map((n) => (
          <MenuItem key={n} value={n}>
            {n}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
