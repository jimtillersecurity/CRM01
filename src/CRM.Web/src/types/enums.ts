export enum LeadStatus {
  New = 'New',
  Contacted = 'Contacted',
  Qualified = 'Qualified',
  Unqualified = 'Unqualified',
  Converted = 'Converted',
}

export enum LeadSource {
  Web = 'Web',
  Phone = 'Phone',
  Email = 'Email',
  Referral = 'Referral',
  Partner = 'Partner',
  Conference = 'Conference',
  TradeShow = 'TradeShow',
  SocialMedia = 'SocialMedia',
  Other = 'Other',
}

export enum OpportunityStatus {
  Open = 'Open',
  Won = 'Won',
  Lost = 'Lost',
  Abandoned = 'Abandoned',
}

export enum ActivityType {
  Call = 'Call',
  Email = 'Email',
  Meeting = 'Meeting',
  Task = 'Task',
  Note = 'Note',
}

export enum ActivityStatus {
  Planned = 'Planned',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export enum UserRole {
  Admin = 'Admin',
  Manager = 'Manager',
  SalesRep = 'SalesRep',
  ReadOnly = 'ReadOnly',
}

export enum ForecastCategory {
  Pipeline = 'Pipeline',
  BestCase = 'BestCase',
  Commit = 'Commit',
  Closed = 'Closed',
  Omitted = 'Omitted',
}

export enum QuotaPeriod {
  Monthly = 'Monthly',
  Quarterly = 'Quarterly',
  Annual = 'Annual',
}

export enum CustomFieldType {
  Text = 'Text',
  Number = 'Number',
  Date = 'Date',
  Boolean = 'Boolean',
  Picklist = 'Picklist',
  MultiPicklist = 'MultiPicklist',
  Currency = 'Currency',
  Email = 'Email',
  Phone = 'Phone',
  Url = 'Url',
  TextArea = 'TextArea',
}

export enum EntityType {
  Lead = 'Lead',
  Contact = 'Contact',
  Account = 'Account',
  Opportunity = 'Opportunity',
  Activity = 'Activity',
}

export enum NotificationType {
  Info = 'Info',
  Warning = 'Warning',
  Success = 'Success',
  Error = 'Error',
}
