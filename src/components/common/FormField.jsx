import React from 'react';
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const FormField = ({
  type = 'text',
  name,
  label,
  value,
  onChange,
  error,
  helperText,
  options = [],
  required = false,
  multiline = false,
  rows = 1,
  ...props
}) => {
  const renderField = () => {
    switch (type) {
      case 'select':
        return (
          <FormControl fullWidth error={!!error}>
            <InputLabel id={`${name}-label`}>{label}</InputLabel>
            <Select
              labelId={`${name}-label`}
              id={name}
              name={name}
              value={value}
              label={label}
              onChange={onChange}
              {...props}
            >
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {(error || helperText) && (
              <FormHelperText>{error || helperText}</FormHelperText>
            )}
          </FormControl>
        );

      case 'date':
        return (
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label={label}
              value={value}
              onChange={onChange}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!error,
                  helperText: error || helperText,
                  required,
                },
              }}
              {...props}
            />
          </LocalizationProvider>
        );

      case 'multiselect':
        return (
          <FormControl fullWidth error={!!error}>
            <InputLabel id={`${name}-label`}>{label}</InputLabel>
            <Select
              labelId={`${name}-label`}
              id={name}
              name={name}
              multiple
              value={value || []}
              label={label}
              onChange={onChange}
              {...props}
            >
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {(error || helperText) && (
              <FormHelperText>{error || helperText}</FormHelperText>
            )}
          </FormControl>
        );

      default:
        return (
          <TextField
            fullWidth
            type={type}
            name={name}
            label={label}
            value={value}
            onChange={onChange}
            error={!!error}
            helperText={error || helperText}
            required={required}
            multiline={multiline}
            rows={rows}
            {...props}
          />
        );
    }
  };

  return (
    <Box mb={2}>
      {renderField()}
    </Box>
  );
};

export default FormField;

