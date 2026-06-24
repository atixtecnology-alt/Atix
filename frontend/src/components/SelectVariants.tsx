import React from 'react';
import GlassmorphismSelect, { SelectOption, GlassmorphismSelectProps } from './GlassmorphismSelect';

/* ============================================
   SINGLE SELECT - Basic single selection
   ============================================ */

export const SingleSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti'>
>((props, ref) => {
  return <GlassmorphismSelect ref={ref} {...props} isMulti={false} />;
});

SingleSelect.displayName = 'SingleSelect';

/* ============================================
   MULTI-SELECT - Multiple selections with tags
   ============================================ */

export const MultiSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti'>
>((props, ref) => {
  return <GlassmorphismSelect ref={ref} {...props} isMulti={true} />;
});

MultiSelect.displayName = 'MultiSelect';

/* ============================================
   SEARCH SELECT - Searchable single select
   ============================================ */

export const SearchSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'isSearchable'>
>((props, ref) => {
  return (
    <GlassmorphismSelect
      ref={ref}
      {...props}
      isMulti={false}
      isSearchable={true}
      isVirtualized={props.options?.length > 50}
    />
  );
});

SearchSelect.displayName = 'SearchSelect';

/* ============================================
   DOCTOR SELECT - Pre-configured for doctors
   ============================================ */

export const DoctorSelect = React.forwardRef<
  HTMLDivElement,
  Omit<
    GlassmorphismSelectProps,
    'isMulti' | 'isSearchable' | 'placeholder' | 'searchPlaceholder'
  >
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select a doctor..."
      searchPlaceholder="Search doctors..."
      isVirtualized={true}
    />
  );
});

DoctorSelect.displayName = 'DoctorSelect';

/* ============================================
   MULTI-DOCTOR SELECT - Multiple doctors
   ============================================ */

export const MultiDoctorSelect = React.forwardRef<
  HTMLDivElement,
  Omit<
    GlassmorphismSelectProps,
    'isMulti' | 'isSearchable' | 'placeholder' | 'searchPlaceholder'
  >
>((props, ref) => {
  return (
    <GlassmorphismSelect
      ref={ref}
      {...props}
      isMulti={true}
      isSearchable={true}
      placeholder="Select doctors..."
      searchPlaceholder="Search doctors..."
      isVirtualized={true}
    />
  );
});

MultiDoctorSelect.displayName = 'MultiDoctorSelect';

/* ============================================
   BLOOD GROUP SELECT - Blood group options
   ============================================ */

const BLOOD_GROUP_OPTIONS: SelectOption[] = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'Unknown', label: 'Unknown' },
];

export const BloodGroupSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={BLOOD_GROUP_OPTIONS}
      placeholder="Select blood group..."
    />
  );
});

BloodGroupSelect.displayName = 'BloodGroupSelect';

/* ============================================
   GENDER SELECT - Gender options
   ============================================ */

const GENDER_OPTIONS: SelectOption[] = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

export const GenderSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={GENDER_OPTIONS}
      placeholder="Select gender..."
    />
  );
});

GenderSelect.displayName = 'GenderSelect';

/* ============================================
   TEST SELECT - Test selection with search
   ============================================ */

export const TestSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'isSearchable' | 'placeholder'>
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select tests..."
      searchPlaceholder="Search tests..."
      isVirtualized={true}
    />
  );
});

TestSelect.displayName = 'TestSelect';

/* ============================================
   MULTI-TEST SELECT - Multiple test selection
   ============================================ */

export const MultiTestSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'isSearchable' | 'placeholder'>
>((props, ref) => {
  return (
    <GlassmorphismSelect
      ref={ref}
      {...props}
      isMulti={true}
      isSearchable={true}
      placeholder="Select tests..."
      searchPlaceholder="Search tests..."
      isVirtualized={true}
    />
  );
});

MultiTestSelect.displayName = 'MultiTestSelect';

/* ============================================
   TEST CATEGORY SELECT - Test categories
   ============================================ */

export const TestCategorySelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      placeholder="Select test category..."
      isSearchable={true}
    />
  );
});

TestCategorySelect.displayName = 'TestCategorySelect';

/* ============================================
   REFERRAL DOCTOR SELECT - Referral doctors
   ============================================ */

export const ReferralDoctorSelect = React.forwardRef<
  HTMLDivElement,
  Omit<
    GlassmorphismSelectProps,
    'isMulti' | 'isSearchable' | 'placeholder' | 'searchPlaceholder'
  >
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select referral doctor..."
      searchPlaceholder="Search referral doctors..."
      isVirtualized={true}
    />
  );
});

ReferralDoctorSelect.displayName = 'ReferralDoctorSelect';

/* ============================================
   PATIENT TYPE SELECT - Patient type options
   ============================================ */

const PATIENT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'OPD', label: 'OPD (Out-patient)' },
  { value: 'IPD', label: 'IPD (In-patient)' },
  { value: 'Emergency', label: 'Emergency' },
  { value: 'Consultation', label: 'Consultation' },
];

export const PatientTypeSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={PATIENT_TYPE_OPTIONS}
      placeholder="Select patient type..."
    />
  );
});

PatientTypeSelect.displayName = 'PatientTypeSelect';

/* ============================================
   PAYMENT MODE SELECT - Payment modes
   ============================================ */

const PAYMENT_MODE_OPTIONS: SelectOption[] = [
  { value: 'Cash', label: 'Cash' },
  { value: 'Card', label: 'Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Net Banking', label: 'Net Banking' },
  { value: 'Insurance', label: 'Insurance' },
  { value: 'Cheque', label: 'Cheque' },
];

export const PaymentModeSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={PAYMENT_MODE_OPTIONS}
      placeholder="Select payment mode..."
    />
  );
});

PaymentModeSelect.displayName = 'PaymentModeSelect';

/* ============================================
   PRIORITY SELECT - Priority levels
   ============================================ */

const PRIORITY_OPTIONS: SelectOption[] = [
  { value: 'Normal', label: 'Normal' },
  { value: 'Urgent', label: 'Urgent' },
  { value: 'STAT', label: 'STAT (Immediate)' },
];

export const PrioritySelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={PRIORITY_OPTIONS}
      placeholder="Select priority..."
    />
  );
});

PrioritySelect.displayName = 'PrioritySelect';

/* ============================================
   SAMPLE TYPE SELECT - Sample types
   ============================================ */

const SAMPLE_TYPE_OPTIONS: SelectOption[] = [
  { value: 'EDTA Whole Blood', label: 'EDTA Whole Blood' },
  { value: 'Citrate Plasma', label: 'Citrate Plasma' },
  { value: 'Capillary Blood', label: 'Capillary Blood' },
  { value: 'Serum', label: 'Serum' },
  { value: 'Blood', label: 'Blood' },
  { value: 'Urine', label: 'Urine' },
  { value: 'Stool', label: 'Stool' },
  { value: 'Semen', label: 'Semen' },
  { value: 'CSF', label: 'CSF' },
];

export const SampleTypeSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={SAMPLE_TYPE_OPTIONS}
      placeholder="Select sample type..."
      isSearchable={true}
    />
  );
});

SampleTypeSelect.displayName = 'SampleTypeSelect';

/* ============================================
   CITY/STATE SELECT - Geographic locations
   ============================================ */

export const CitySelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'placeholder'>
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select city..."
      searchPlaceholder="Search cities..."
      isVirtualized={true}
    />
  );
});

CitySelect.displayName = 'CitySelect';

export const StateSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'placeholder'>
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select state..."
      searchPlaceholder="Search states..."
    />
  );
});

StateSelect.displayName = 'StateSelect';

/* ============================================
   LAB BRANCH SELECT - Lab branches
   ============================================ */

export const LabBranchSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'placeholder'>
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select lab branch..."
      searchPlaceholder="Search branches..."
    />
  );
});

LabBranchSelect.displayName = 'LabBranchSelect';

/* ============================================
   USER ROLE SELECT - User roles/permissions
   ============================================ */

const USER_ROLE_OPTIONS: SelectOption[] = [
  { value: 'Admin', label: 'Administrator' },
  { value: 'Doctor', label: 'Doctor' },
  { value: 'Technician', label: 'Lab Technician' },
  { value: 'Receptionist', label: 'Receptionist' },
  { value: 'Accountant', label: 'Accountant' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Staff', label: 'Staff' },
];

export const UserRoleSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={USER_ROLE_OPTIONS}
      placeholder="Select user role..."
    />
  );
});

UserRoleSelect.displayName = 'UserRoleSelect';

/* ============================================
   REPORT TEMPLATE SELECT - Report templates
   ============================================ */

export const ReportTemplateSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'placeholder'>
>((props, ref) => {
  return (
    <SearchSelect
      ref={ref}
      {...props}
      placeholder="Select report template..."
      searchPlaceholder="Search templates..."
    />
  );
});

ReportTemplateSelect.displayName = 'ReportTemplateSelect';

/* ============================================
   TIME PERIOD SELECT - For analytics/reports
   ============================================ */

const TIME_PERIOD_OPTIONS: SelectOption[] = [
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'quarter', label: 'This Quarter' },
];

export const TimePeriodSelect = React.forwardRef<
  HTMLDivElement,
  Omit<GlassmorphismSelectProps, 'isMulti' | 'options' | 'placeholder'>
>((props, ref) => {
  return (
    <SingleSelect
      ref={ref}
      {...props}
      options={TIME_PERIOD_OPTIONS}
      placeholder="Select time period..."
    />
  );
});

TimePeriodSelect.displayName = 'TimePeriodSelect';

export default {
  SingleSelect,
  MultiSelect,
  SearchSelect,
  DoctorSelect,
  MultiDoctorSelect,
  BloodGroupSelect,
  GenderSelect,
  TestSelect,
  MultiTestSelect,
  TestCategorySelect,
  ReferralDoctorSelect,
  PatientTypeSelect,
  PaymentModeSelect,
  PrioritySelect,
  SampleTypeSelect,
  CitySelect,
  StateSelect,
  LabBranchSelect,
  UserRoleSelect,
  ReportTemplateSelect,
  TimePeriodSelect,
};
