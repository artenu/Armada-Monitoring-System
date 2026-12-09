import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface NumberInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  startIcon?: LucideIcon;
  prefix?: string;
  suffix?: string;
  badgeText?: string;
  placeholder?: string;
  value?: number | null | undefined;
  onChange: (val: number | undefined) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  id?: string;
  /** Untuk input tanpa label terlihat (mis. baris tabel) */
  ariaLabel?: string;
}

//////////////////////////////////////////////////////////////////////////

export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  descriptionClassName?: string;
  card?: boolean;
  colorScheme?: "emerald" | "purple" | "amber" | "red" | "blue";
}

//////////////////////////////////////////////////////////////////////////

export interface DateInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label?: string;
  error?: string;
  helperText?: string;
  onClear?: () => void;
}

//////////////////////////////////////////////////////////////////////////

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  startIcon?: LucideIcon;
  badgeText?: string;
}

//////////////////////////////////////////////////////////////////////////

export interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  openAbove: boolean;
}

export interface SearchableOption {
  value: string;
  label: string;
  subLabel?: string;
}

export interface SearchableSelectProps {
  label?: string;
  startIcon?: LucideIcon;
  options?: (string | SearchableOption)[];
  children?: React.ReactNode;
  value?: string;
  defaultValue?: string;
  name?: string;
  id?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  canAddNew?: boolean;
  onAddNew?: (newValue: string) => void;
  addNewLabel?: string;
  allowCustomInput?: boolean;
}

//////////////////////////////////////////////////////////////////////////

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  shortcutHint?: string;
}

//////////////////////////////////////////////////////////////////////////

export interface RadioProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  descriptionClassName?: string;
  card?: boolean;
  colorScheme?: "amber" | "emerald" | "red" | "blue" | "purple";
}

//////////////////////////////////////////////////////////////////////////

export interface FileUploadProps {
  label?: string;
  required?: boolean;
  file?: File | null;
  existingFileName?: string;
  existingFileUrl?: string;
  previewTitle?: string;
  onFileChange: (file: File | null) => void;
  accept?: string;
  placeholder?: string;
  highlighted?: boolean;
  showClear?: boolean;
  size?: "sm" | "md";
  disabled?: boolean;
  error?: string;
  className?: string;
  id?: string;
}

/////////////////////////////////////////////////////////////////////////
