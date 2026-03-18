/*
 * CRM Application - Azure SQL Database Schema
 * Generated: 2026-03-18
 *
 * Target: Azure SQL Database
 * Features: Soft-delete, audit columns, UNIQUEIDENTIFIER PKs with NEWSEQUENTIALID(),
 *           filtered indexes on is_deleted, seed data for SalesStages and SystemSettings.
 */

-- ============================================================================
-- 1. Users
-- ============================================================================
CREATE TABLE [dbo].[Users] (
    [id]                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [azure_ad_object_id]  NVARCHAR(128)    NULL,
    [email]               NVARCHAR(320)    NOT NULL,
    [display_name]        NVARCHAR(256)    NOT NULL,
    [role]                NVARCHAR(32)     NOT NULL
        CONSTRAINT [CK_Users_Role] CHECK ([role] IN ('SalesRep','SalesManager','Executive','Admin')),
    [team_id]             UNIQUEIDENTIFIER NULL,
    [is_active]           BIT              NOT NULL DEFAULT 1,
    [is_deleted]          BIT              NOT NULL DEFAULT 0,
    [deleted_at]          DATETIME2(7)     NULL,
    [created_by]          UNIQUEIDENTIFIER NULL,
    [created_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]          UNIQUEIDENTIFIER NULL,
    [updated_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Users] PRIMARY KEY ([id])
);

CREATE UNIQUE INDEX [IX_Users_Email]
    ON [dbo].[Users] ([email])
    WHERE [is_deleted] = 0;

CREATE UNIQUE INDEX [IX_Users_AzureAdObjectId]
    ON [dbo].[Users] ([azure_ad_object_id])
    WHERE [azure_ad_object_id] IS NOT NULL AND [is_deleted] = 0;

CREATE INDEX [IX_Users_Role]
    ON [dbo].[Users] ([role])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Users_TeamId]
    ON [dbo].[Users] ([team_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Users_IsActive]
    ON [dbo].[Users] ([is_active])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 2. Teams
-- ============================================================================
CREATE TABLE [dbo].[Teams] (
    [id]          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [name]        NVARCHAR(128)    NOT NULL,
    [manager_id]  UNIQUEIDENTIFIER NULL,
    [description] NVARCHAR(512)    NULL,
    [is_deleted]  BIT              NOT NULL DEFAULT 0,
    [deleted_at]  DATETIME2(7)     NULL,
    [created_by]  UNIQUEIDENTIFIER NULL,
    [created_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]  UNIQUEIDENTIFIER NULL,
    [updated_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Teams] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Teams_Manager] FOREIGN KEY ([manager_id]) REFERENCES [dbo].[Users] ([id])
);

CREATE INDEX [IX_Teams_ManagerId]
    ON [dbo].[Teams] ([manager_id])
    WHERE [is_deleted] = 0;

CREATE UNIQUE INDEX [IX_Teams_Name]
    ON [dbo].[Teams] ([name])
    WHERE [is_deleted] = 0;

-- Add FK from Users.team_id -> Teams.id (deferred because Teams did not exist yet)
ALTER TABLE [dbo].[Users]
    ADD CONSTRAINT [FK_Users_Team] FOREIGN KEY ([team_id]) REFERENCES [dbo].[Teams] ([id]);

-- ============================================================================
-- 3. Accounts (before Contacts and Leads which reference it)
-- ============================================================================
CREATE TABLE [dbo].[Accounts] (
    [id]                UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [name]              NVARCHAR(256)    NOT NULL,
    [industry]          NVARCHAR(128)    NULL,
    [company_size]      NVARCHAR(64)     NULL,
    [address_line1]     NVARCHAR(256)    NULL,
    [address_line2]     NVARCHAR(256)    NULL,
    [city]              NVARCHAR(128)    NULL,
    [state]             NVARCHAR(128)    NULL,
    [zip_code]          NVARCHAR(20)     NULL,
    [country]           NVARCHAR(128)    NULL,
    [annual_revenue]    DECIMAL(18,2)    NULL,
    [owner_id]          UNIQUEIDENTIFIER NULL,
    [tier]              NVARCHAR(32)     NULL
        CONSTRAINT [CK_Accounts_Tier] CHECK ([tier] IN ('Enterprise','Mid-Market','SMB')),
    [parent_account_id] UNIQUEIDENTIFIER NULL,
    [website]           NVARCHAR(512)    NULL,
    [is_deleted]        BIT              NOT NULL DEFAULT 0,
    [deleted_at]        DATETIME2(7)     NULL,
    [created_by]        UNIQUEIDENTIFIER NULL,
    [created_at]        DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]        UNIQUEIDENTIFIER NULL,
    [updated_at]        DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Accounts] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Accounts_Owner]         FOREIGN KEY ([owner_id])          REFERENCES [dbo].[Users]    ([id]),
    CONSTRAINT [FK_Accounts_ParentAccount] FOREIGN KEY ([parent_account_id]) REFERENCES [dbo].[Accounts] ([id])
);

CREATE INDEX [IX_Accounts_OwnerId]
    ON [dbo].[Accounts] ([owner_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Accounts_ParentAccountId]
    ON [dbo].[Accounts] ([parent_account_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Accounts_Tier]
    ON [dbo].[Accounts] ([tier])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Accounts_Industry]
    ON [dbo].[Accounts] ([industry])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Accounts_Name]
    ON [dbo].[Accounts] ([name])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 4. Contacts
-- ============================================================================
CREATE TABLE [dbo].[Contacts] (
    [id]                 UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [first_name]         NVARCHAR(128)    NOT NULL,
    [last_name]          NVARCHAR(128)    NOT NULL,
    [title]              NVARCHAR(128)    NULL,
    [email]              NVARCHAR(320)    NULL,
    [phone]              NVARCHAR(40)     NULL,
    [mobile_phone]       NVARCHAR(40)     NULL,
    [account_id]         UNIQUEIDENTIFIER NULL,
    [owner_id]           UNIQUEIDENTIFIER NULL,
    [last_activity_date] DATETIME2(7)     NULL,
    [is_primary]         BIT              NOT NULL DEFAULT 0,
    [is_deleted]         BIT              NOT NULL DEFAULT 0,
    [deleted_at]         DATETIME2(7)     NULL,
    [created_by]         UNIQUEIDENTIFIER NULL,
    [created_at]         DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]         UNIQUEIDENTIFIER NULL,
    [updated_at]         DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Contacts] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Contacts_Account] FOREIGN KEY ([account_id]) REFERENCES [dbo].[Accounts] ([id]),
    CONSTRAINT [FK_Contacts_Owner]   FOREIGN KEY ([owner_id])   REFERENCES [dbo].[Users]    ([id])
);

CREATE INDEX [IX_Contacts_AccountId]
    ON [dbo].[Contacts] ([account_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Contacts_OwnerId]
    ON [dbo].[Contacts] ([owner_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Contacts_Email]
    ON [dbo].[Contacts] ([email])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Contacts_LastActivityDate]
    ON [dbo].[Contacts] ([last_activity_date])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Contacts_Account_IsPrimary]
    ON [dbo].[Contacts] ([account_id], [is_primary])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 5. SalesStages (before Opportunities which reference it)
-- ============================================================================
CREATE TABLE [dbo].[SalesStages] (
    [id]                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [name]                NVARCHAR(128)    NOT NULL,
    [display_order]       INT              NOT NULL,
    [default_probability] INT              NOT NULL DEFAULT 0,
    [description]         NVARCHAR(512)    NULL,
    [is_active]           BIT              NOT NULL DEFAULT 1,
    [requires_close_date] BIT              NOT NULL DEFAULT 0,
    [is_deleted]          BIT              NOT NULL DEFAULT 0,
    [deleted_at]          DATETIME2(7)     NULL,
    [created_by]          UNIQUEIDENTIFIER NULL,
    [created_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]          UNIQUEIDENTIFIER NULL,
    [updated_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_SalesStages] PRIMARY KEY ([id])
);

CREATE UNIQUE INDEX [IX_SalesStages_Name]
    ON [dbo].[SalesStages] ([name])
    WHERE [is_deleted] = 0;

CREATE UNIQUE INDEX [IX_SalesStages_DisplayOrder]
    ON [dbo].[SalesStages] ([display_order])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 6. Opportunities
-- ============================================================================
CREATE TABLE [dbo].[Opportunities] (
    [id]          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [name]        NVARCHAR(256)    NOT NULL,
    [account_id]  UNIQUEIDENTIFIER NULL,
    [amount]      DECIMAL(18,2)    NULL,
    [stage_id]    UNIQUEIDENTIFIER NULL,
    [close_date]  DATE             NULL,
    [probability] INT              NULL,
    [owner_id]    UNIQUEIDENTIFIER NULL,
    [description] NVARCHAR(MAX)    NULL,
    [loss_reason] NVARCHAR(512)    NULL,
    [won_date]    DATE             NULL,
    [lost_date]   DATE             NULL,
    [is_deleted]  BIT              NOT NULL DEFAULT 0,
    [deleted_at]  DATETIME2(7)     NULL,
    [created_by]  UNIQUEIDENTIFIER NULL,
    [created_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]  UNIQUEIDENTIFIER NULL,
    [updated_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Opportunities] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Opportunities_Account] FOREIGN KEY ([account_id]) REFERENCES [dbo].[Accounts]    ([id]),
    CONSTRAINT [FK_Opportunities_Stage]   FOREIGN KEY ([stage_id])   REFERENCES [dbo].[SalesStages] ([id]),
    CONSTRAINT [FK_Opportunities_Owner]   FOREIGN KEY ([owner_id])   REFERENCES [dbo].[Users]       ([id])
);

CREATE INDEX [IX_Opportunities_AccountId]
    ON [dbo].[Opportunities] ([account_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Opportunities_StageId]
    ON [dbo].[Opportunities] ([stage_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Opportunities_OwnerId]
    ON [dbo].[Opportunities] ([owner_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Opportunities_CloseDate]
    ON [dbo].[Opportunities] ([close_date])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Opportunities_Owner_Stage]
    ON [dbo].[Opportunities] ([owner_id], [stage_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Opportunities_Account_Stage]
    ON [dbo].[Opportunities] ([account_id], [stage_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Opportunities_CloseDate_Stage]
    ON [dbo].[Opportunities] ([close_date], [stage_id])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 7. Leads
-- ============================================================================
CREATE TABLE [dbo].[Leads] (
    [id]                       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [first_name]               NVARCHAR(128)    NOT NULL,
    [last_name]                NVARCHAR(128)    NOT NULL,
    [company_name]             NVARCHAR(256)    NULL,
    [email]                    NVARCHAR(320)    NULL,
    [phone]                    NVARCHAR(40)     NULL,
    [source]                   NVARCHAR(64)     NULL,
    [status]                   NVARCHAR(32)     NOT NULL DEFAULT 'New'
        CONSTRAINT [CK_Leads_Status] CHECK ([status] IN ('New','Contacted','Qualified','Unqualified','Converted')),
    [industry]                 NVARCHAR(128)    NULL,
    [budget_range]             NVARCHAR(64)     NULL,
    [timeline]                 NVARCHAR(64)     NULL,
    [score]                    INT              NULL DEFAULT 0,
    [assigned_to]              UNIQUEIDENTIFIER NULL,
    [converted_opportunity_id] UNIQUEIDENTIFIER NULL,
    [converted_contact_id]     UNIQUEIDENTIFIER NULL,
    [converted_account_id]     UNIQUEIDENTIFIER NULL,
    [notes]                    NVARCHAR(MAX)    NULL,
    [is_deleted]               BIT              NOT NULL DEFAULT 0,
    [deleted_at]               DATETIME2(7)     NULL,
    [created_by]               UNIQUEIDENTIFIER NULL,
    [created_at]               DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]               UNIQUEIDENTIFIER NULL,
    [updated_at]               DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Leads] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Leads_AssignedTo]            FOREIGN KEY ([assigned_to])              REFERENCES [dbo].[Users]         ([id]),
    CONSTRAINT [FK_Leads_ConvertedOpportunity]  FOREIGN KEY ([converted_opportunity_id]) REFERENCES [dbo].[Opportunities] ([id]),
    CONSTRAINT [FK_Leads_ConvertedContact]      FOREIGN KEY ([converted_contact_id])     REFERENCES [dbo].[Contacts]      ([id]),
    CONSTRAINT [FK_Leads_ConvertedAccount]      FOREIGN KEY ([converted_account_id])     REFERENCES [dbo].[Accounts]      ([id])
);

CREATE INDEX [IX_Leads_AssignedTo]
    ON [dbo].[Leads] ([assigned_to])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Leads_Status]
    ON [dbo].[Leads] ([status])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Leads_Source]
    ON [dbo].[Leads] ([source])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Leads_Score]
    ON [dbo].[Leads] ([score] DESC)
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Leads_Email]
    ON [dbo].[Leads] ([email])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Leads_AssignedTo_Status]
    ON [dbo].[Leads] ([assigned_to], [status])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Leads_CreatedAt]
    ON [dbo].[Leads] ([created_at])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 8. Activities
-- ============================================================================
CREATE TABLE [dbo].[Activities] (
    [id]                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [type]                NVARCHAR(32)     NOT NULL
        CONSTRAINT [CK_Activities_Type] CHECK ([type] IN ('Call','Email','Meeting','Note','Task')),
    [subject]             NVARCHAR(256)    NOT NULL,
    [description]         NVARCHAR(MAX)    NULL,
    [activity_date]       DATETIME2(7)     NOT NULL,
    [duration_minutes]    INT              NULL,
    [related_entity_type] NVARCHAR(64)     NULL
        CONSTRAINT [CK_Activities_RelatedEntityType] CHECK ([related_entity_type] IN ('Lead','Contact','Account','Opportunity')),
    [related_entity_id]   UNIQUEIDENTIFIER NULL,
    [owner_id]            UNIQUEIDENTIFIER NULL,
    [is_completed]        BIT              NOT NULL DEFAULT 0,
    [is_deleted]          BIT              NOT NULL DEFAULT 0,
    [deleted_at]          DATETIME2(7)     NULL,
    [created_by]          UNIQUEIDENTIFIER NULL,
    [created_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]          UNIQUEIDENTIFIER NULL,
    [updated_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Activities] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Activities_Owner] FOREIGN KEY ([owner_id]) REFERENCES [dbo].[Users] ([id])
);

CREATE INDEX [IX_Activities_OwnerId]
    ON [dbo].[Activities] ([owner_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Activities_Type]
    ON [dbo].[Activities] ([type])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Activities_ActivityDate]
    ON [dbo].[Activities] ([activity_date])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Activities_RelatedEntity]
    ON [dbo].[Activities] ([related_entity_type], [related_entity_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Activities_Owner_IsCompleted]
    ON [dbo].[Activities] ([owner_id], [is_completed])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Activities_Owner_Type_Date]
    ON [dbo].[Activities] ([owner_id], [type], [activity_date])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 9. OpportunityContacts (junction table)
-- ============================================================================
CREATE TABLE [dbo].[OpportunityContacts] (
    [opportunity_id] UNIQUEIDENTIFIER NOT NULL,
    [contact_id]     UNIQUEIDENTIFIER NOT NULL,
    [role]           NVARCHAR(32)     NULL
        CONSTRAINT [CK_OpportunityContacts_Role] CHECK ([role] IN ('DecisionMaker','Influencer','Champion','Blocker','User')),
    [created_by]     UNIQUEIDENTIFIER NULL,
    [created_at]     DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]     UNIQUEIDENTIFIER NULL,
    [updated_at]     DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_OpportunityContacts] PRIMARY KEY ([opportunity_id], [contact_id]),
    CONSTRAINT [FK_OpportunityContacts_Opportunity] FOREIGN KEY ([opportunity_id]) REFERENCES [dbo].[Opportunities] ([id]),
    CONSTRAINT [FK_OpportunityContacts_Contact]     FOREIGN KEY ([contact_id])     REFERENCES [dbo].[Contacts]      ([id])
);

CREATE INDEX [IX_OpportunityContacts_ContactId]
    ON [dbo].[OpportunityContacts] ([contact_id]);

CREATE INDEX [IX_OpportunityContacts_Role]
    ON [dbo].[OpportunityContacts] ([role]);

-- ============================================================================
-- 10. Quotas
-- ============================================================================
CREATE TABLE [dbo].[Quotas] (
    [id]            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [user_id]       UNIQUEIDENTIFIER NOT NULL,
    [period_type]   NVARCHAR(16)     NOT NULL
        CONSTRAINT [CK_Quotas_PeriodType] CHECK ([period_type] IN ('Monthly','Quarterly','Annual')),
    [period_start]  DATE             NOT NULL,
    [period_end]    DATE             NOT NULL,
    [target_amount] DECIMAL(18,2)    NOT NULL,
    [set_by]        UNIQUEIDENTIFIER NULL,
    [is_deleted]    BIT              NOT NULL DEFAULT 0,
    [deleted_at]    DATETIME2(7)     NULL,
    [created_by]    UNIQUEIDENTIFIER NULL,
    [created_at]    DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]    UNIQUEIDENTIFIER NULL,
    [updated_at]    DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Quotas] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Quotas_User]  FOREIGN KEY ([user_id]) REFERENCES [dbo].[Users] ([id]),
    CONSTRAINT [FK_Quotas_SetBy] FOREIGN KEY ([set_by])  REFERENCES [dbo].[Users] ([id])
);

CREATE INDEX [IX_Quotas_UserId]
    ON [dbo].[Quotas] ([user_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Quotas_PeriodStart]
    ON [dbo].[Quotas] ([period_start])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Quotas_User_Period]
    ON [dbo].[Quotas] ([user_id], [period_type], [period_start])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 11. StageTransitions
-- ============================================================================
CREATE TABLE [dbo].[StageTransitions] (
    [id]              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [opportunity_id]  UNIQUEIDENTIFIER NOT NULL,
    [from_stage_id]   UNIQUEIDENTIFIER NULL,
    [to_stage_id]     UNIQUEIDENTIFIER NOT NULL,
    [transitioned_by] UNIQUEIDENTIFIER NULL,
    [transitioned_at] DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [created_by]      UNIQUEIDENTIFIER NULL,
    [created_at]      DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]      UNIQUEIDENTIFIER NULL,
    [updated_at]      DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_StageTransitions] PRIMARY KEY ([id]),
    CONSTRAINT [FK_StageTransitions_Opportunity]   FOREIGN KEY ([opportunity_id])  REFERENCES [dbo].[Opportunities] ([id]),
    CONSTRAINT [FK_StageTransitions_FromStage]     FOREIGN KEY ([from_stage_id])   REFERENCES [dbo].[SalesStages]   ([id]),
    CONSTRAINT [FK_StageTransitions_ToStage]       FOREIGN KEY ([to_stage_id])     REFERENCES [dbo].[SalesStages]   ([id]),
    CONSTRAINT [FK_StageTransitions_TransitionedBy] FOREIGN KEY ([transitioned_by]) REFERENCES [dbo].[Users]         ([id])
);

CREATE INDEX [IX_StageTransitions_OpportunityId]
    ON [dbo].[StageTransitions] ([opportunity_id]);

CREATE INDEX [IX_StageTransitions_FromStageId]
    ON [dbo].[StageTransitions] ([from_stage_id]);

CREATE INDEX [IX_StageTransitions_ToStageId]
    ON [dbo].[StageTransitions] ([to_stage_id]);

CREATE INDEX [IX_StageTransitions_TransitionedAt]
    ON [dbo].[StageTransitions] ([transitioned_at]);

CREATE INDEX [IX_StageTransitions_Opportunity_TransitionedAt]
    ON [dbo].[StageTransitions] ([opportunity_id], [transitioned_at]);

-- ============================================================================
-- 12. CustomFields
-- ============================================================================
CREATE TABLE [dbo].[CustomFields] (
    [id]              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [entity_type]     NVARCHAR(64)     NOT NULL,
    [field_name]      NVARCHAR(128)    NOT NULL,
    [field_label]     NVARCHAR(256)    NOT NULL,
    [field_type]      NVARCHAR(32)     NOT NULL
        CONSTRAINT [CK_CustomFields_FieldType] CHECK ([field_type] IN ('Text','Number','Date','Picklist')),
    [picklist_values] NVARCHAR(MAX)    NULL,  -- JSON array of values
    [is_required]     BIT              NOT NULL DEFAULT 0,
    [display_order]   INT              NOT NULL DEFAULT 0,
    [is_active]       BIT              NOT NULL DEFAULT 1,
    [is_deleted]      BIT              NOT NULL DEFAULT 0,
    [deleted_at]      DATETIME2(7)     NULL,
    [created_by]      UNIQUEIDENTIFIER NULL,
    [created_at]      DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]      UNIQUEIDENTIFIER NULL,
    [updated_at]      DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_CustomFields] PRIMARY KEY ([id])
);

CREATE UNIQUE INDEX [IX_CustomFields_EntityType_FieldName]
    ON [dbo].[CustomFields] ([entity_type], [field_name])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_CustomFields_EntityType]
    ON [dbo].[CustomFields] ([entity_type])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 13. CustomFieldValues
-- ============================================================================
CREATE TABLE [dbo].[CustomFieldValues] (
    [id]              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [custom_field_id] UNIQUEIDENTIFIER NOT NULL,
    [entity_type]     NVARCHAR(64)     NOT NULL,
    [entity_id]       UNIQUEIDENTIFIER NOT NULL,
    [field_value]     NVARCHAR(MAX)    NULL,
    [is_deleted]      BIT              NOT NULL DEFAULT 0,
    [deleted_at]      DATETIME2(7)     NULL,
    [created_by]      UNIQUEIDENTIFIER NULL,
    [created_at]      DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]      UNIQUEIDENTIFIER NULL,
    [updated_at]      DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_CustomFieldValues] PRIMARY KEY ([id]),
    CONSTRAINT [FK_CustomFieldValues_CustomField] FOREIGN KEY ([custom_field_id]) REFERENCES [dbo].[CustomFields] ([id])
);

CREATE INDEX [IX_CustomFieldValues_CustomFieldId]
    ON [dbo].[CustomFieldValues] ([custom_field_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_CustomFieldValues_Entity]
    ON [dbo].[CustomFieldValues] ([entity_type], [entity_id])
    WHERE [is_deleted] = 0;

CREATE UNIQUE INDEX [IX_CustomFieldValues_Field_Entity]
    ON [dbo].[CustomFieldValues] ([custom_field_id], [entity_type], [entity_id])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 14. AuditLogs (BIGINT IDENTITY PK, no soft-delete)
-- ============================================================================
CREATE TABLE [dbo].[AuditLogs] (
    [id]             BIGINT           IDENTITY(1,1) NOT NULL,
    [entity_type]    NVARCHAR(64)     NOT NULL,
    [entity_id]      UNIQUEIDENTIFIER NOT NULL,
    [action]         NVARCHAR(16)     NOT NULL
        CONSTRAINT [CK_AuditLogs_Action] CHECK ([action] IN ('Create','Update','Delete')),
    [changed_fields] NVARCHAR(MAX)    NULL,  -- JSON
    [old_values]     NVARCHAR(MAX)    NULL,  -- JSON
    [new_values]     NVARCHAR(MAX)    NULL,  -- JSON
    [performed_by]   UNIQUEIDENTIFIER NULL,
    [performed_at]   DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([id]),
    CONSTRAINT [FK_AuditLogs_PerformedBy] FOREIGN KEY ([performed_by]) REFERENCES [dbo].[Users] ([id])
);

CREATE INDEX [IX_AuditLogs_Entity]
    ON [dbo].[AuditLogs] ([entity_type], [entity_id]);

CREATE INDEX [IX_AuditLogs_PerformedBy]
    ON [dbo].[AuditLogs] ([performed_by]);

CREATE INDEX [IX_AuditLogs_PerformedAt]
    ON [dbo].[AuditLogs] ([performed_at]);

CREATE INDEX [IX_AuditLogs_Action]
    ON [dbo].[AuditLogs] ([action]);

CREATE INDEX [IX_AuditLogs_Entity_PerformedAt]
    ON [dbo].[AuditLogs] ([entity_type], [entity_id], [performed_at]);

-- ============================================================================
-- 15. Tags
-- ============================================================================
CREATE TABLE [dbo].[Tags] (
    [id]          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [name]        NVARCHAR(64)     NOT NULL,
    [entity_type] NVARCHAR(64)     NOT NULL,
    [color]       NVARCHAR(16)     NULL,
    [is_deleted]  BIT              NOT NULL DEFAULT 0,
    [deleted_at]  DATETIME2(7)     NULL,
    [created_by]  UNIQUEIDENTIFIER NULL,
    [created_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]  UNIQUEIDENTIFIER NULL,
    [updated_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Tags] PRIMARY KEY ([id])
);

CREATE UNIQUE INDEX [IX_Tags_Name_EntityType]
    ON [dbo].[Tags] ([name], [entity_type])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Tags_EntityType]
    ON [dbo].[Tags] ([entity_type])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 16. EntityTags (junction table)
-- ============================================================================
CREATE TABLE [dbo].[EntityTags] (
    [entity_type] NVARCHAR(64)     NOT NULL,
    [entity_id]   UNIQUEIDENTIFIER NOT NULL,
    [tag_id]      UNIQUEIDENTIFIER NOT NULL,
    [created_by]  UNIQUEIDENTIFIER NULL,
    [created_at]  DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_EntityTags] PRIMARY KEY ([entity_type], [entity_id], [tag_id]),
    CONSTRAINT [FK_EntityTags_Tag] FOREIGN KEY ([tag_id]) REFERENCES [dbo].[Tags] ([id])
);

CREATE INDEX [IX_EntityTags_TagId]
    ON [dbo].[EntityTags] ([tag_id]);

CREATE INDEX [IX_EntityTags_Entity]
    ON [dbo].[EntityTags] ([entity_type], [entity_id]);

-- ============================================================================
-- 17. Notifications
-- ============================================================================
CREATE TABLE [dbo].[Notifications] (
    [id]                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [user_id]             UNIQUEIDENTIFIER NOT NULL,
    [title]               NVARCHAR(256)    NOT NULL,
    [message]             NVARCHAR(MAX)    NULL,
    [type]                NVARCHAR(64)     NULL,
    [is_read]             BIT              NOT NULL DEFAULT 0,
    [related_entity_type] NVARCHAR(64)     NULL,
    [related_entity_id]   UNIQUEIDENTIFIER NULL,
    [created_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Notifications] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Notifications_User] FOREIGN KEY ([user_id]) REFERENCES [dbo].[Users] ([id])
);

CREATE INDEX [IX_Notifications_UserId]
    ON [dbo].[Notifications] ([user_id]);

CREATE INDEX [IX_Notifications_UserId_IsRead]
    ON [dbo].[Notifications] ([user_id], [is_read]);

CREATE INDEX [IX_Notifications_CreatedAt]
    ON [dbo].[Notifications] ([created_at]);

CREATE INDEX [IX_Notifications_RelatedEntity]
    ON [dbo].[Notifications] ([related_entity_type], [related_entity_id]);

-- ============================================================================
-- 18. SystemSettings
-- ============================================================================
CREATE TABLE [dbo].[SystemSettings] (
    [id]            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [setting_key]   NVARCHAR(128)    NOT NULL,
    [setting_value] NVARCHAR(MAX)    NULL,
    [description]   NVARCHAR(512)    NULL,
    [created_by]    UNIQUEIDENTIFIER NULL,
    [created_at]    DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]    UNIQUEIDENTIFIER NULL,
    [updated_at]    DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_SystemSettings] PRIMARY KEY ([id])
);

CREATE UNIQUE INDEX [IX_SystemSettings_SettingKey]
    ON [dbo].[SystemSettings] ([setting_key]);

-- ============================================================================
-- 19. Documents
-- ============================================================================
CREATE TABLE [dbo].[Documents] (
    [id]                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [file_name]           NVARCHAR(512)    NOT NULL,
    [blob_url]            NVARCHAR(2048)   NOT NULL,
    [content_type]        NVARCHAR(256)    NULL,
    [file_size]           BIGINT           NULL,
    [related_entity_type] NVARCHAR(64)     NULL,
    [related_entity_id]   UNIQUEIDENTIFIER NULL,
    [uploaded_by]         UNIQUEIDENTIFIER NULL,
    [is_deleted]          BIT              NOT NULL DEFAULT 0,
    [deleted_at]          DATETIME2(7)     NULL,
    [created_by]          UNIQUEIDENTIFIER NULL,
    [created_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]          UNIQUEIDENTIFIER NULL,
    [updated_at]          DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Documents] PRIMARY KEY ([id]),
    CONSTRAINT [FK_Documents_UploadedBy] FOREIGN KEY ([uploaded_by]) REFERENCES [dbo].[Users] ([id])
);

CREATE INDEX [IX_Documents_RelatedEntity]
    ON [dbo].[Documents] ([related_entity_type], [related_entity_id])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Documents_UploadedBy]
    ON [dbo].[Documents] ([uploaded_by])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_Documents_CreatedAt]
    ON [dbo].[Documents] ([created_at])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- 20. PicklistOptions
-- ============================================================================
CREATE TABLE [dbo].[PicklistOptions] (
    [id]            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID(),
    [picklist_name] NVARCHAR(128)    NOT NULL,
    [option_value]  NVARCHAR(256)    NOT NULL,
    [option_label]  NVARCHAR(256)    NOT NULL,
    [display_order] INT              NOT NULL DEFAULT 0,
    [is_active]     BIT              NOT NULL DEFAULT 1,
    [is_deleted]    BIT              NOT NULL DEFAULT 0,
    [deleted_at]    DATETIME2(7)     NULL,
    [created_by]    UNIQUEIDENTIFIER NULL,
    [created_at]    DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    [updated_by]    UNIQUEIDENTIFIER NULL,
    [updated_at]    DATETIME2(7)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_PicklistOptions] PRIMARY KEY ([id])
);

CREATE UNIQUE INDEX [IX_PicklistOptions_Name_Value]
    ON [dbo].[PicklistOptions] ([picklist_name], [option_value])
    WHERE [is_deleted] = 0;

CREATE INDEX [IX_PicklistOptions_PicklistName]
    ON [dbo].[PicklistOptions] ([picklist_name])
    WHERE [is_deleted] = 0;

-- ============================================================================
-- SEED DATA: SalesStages
-- ============================================================================
INSERT INTO [dbo].[SalesStages] ([id], [name], [display_order], [default_probability], [description], [is_active], [requires_close_date])
VALUES
    (NEWID(), 'Prospecting',    10, 10,  'Initial outreach and research phase',                          1, 0),
    (NEWID(), 'Qualification',  20, 20,  'Determining if the lead is a good fit',                        1, 0),
    (NEWID(), 'Needs Analysis', 30, 40,  'Understanding the prospect''s requirements and pain points',   1, 0),
    (NEWID(), 'Proposal',       40, 60,  'Presenting a formal proposal or solution',                     1, 0),
    (NEWID(), 'Negotiation',    50, 80,  'Negotiating terms, pricing, and contract details',             1, 1),
    (NEWID(), 'Closed Won',     60, 100, 'Deal successfully closed',                                    1, 1),
    (NEWID(), 'Closed Lost',    70, 0,   'Deal lost to competitor, budget, or other reason',             1, 1);

-- ============================================================================
-- SEED DATA: SystemSettings
-- ============================================================================
INSERT INTO [dbo].[SystemSettings] ([id], [setting_key], [setting_value], [description])
VALUES
    (NEWID(), 'app.name',                      'CRM Application',         'The display name of the application'),
    (NEWID(), 'app.default_currency',          'USD',                     'Default currency code for monetary values'),
    (NEWID(), 'app.fiscal_year_start_month',   '1',                       'Month number (1-12) when the fiscal year begins'),
    (NEWID(), 'leads.auto_assignment_enabled',  'false',                  'Enable automatic round-robin lead assignment'),
    (NEWID(), 'leads.scoring_enabled',          'true',                   'Enable lead scoring engine'),
    (NEWID(), 'leads.default_source',           'Website',                'Default source for new leads'),
    (NEWID(), 'opportunities.stages_editable',  'false',                  'Allow managers to modify the sales stages'),
    (NEWID(), 'opportunities.require_account',  'true',                   'Require an account when creating an opportunity'),
    (NEWID(), 'notifications.email_enabled',    'true',                   'Send email notifications for CRM events'),
    (NEWID(), 'notifications.retention_days',   '90',                     'Number of days to retain read notifications'),
    (NEWID(), 'audit.retention_days',           '365',                    'Number of days to retain audit log entries'),
    (NEWID(), 'documents.max_file_size_mb',     '25',                     'Maximum upload file size in megabytes'),
    (NEWID(), 'documents.allowed_extensions',   '.pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.csv,.txt', 'Comma-separated allowed file extensions');

-- ============================================================================
-- SEED DATA: PicklistOptions (Lead Source values)
-- ============================================================================
INSERT INTO [dbo].[PicklistOptions] ([id], [picklist_name], [option_value], [option_label], [display_order], [is_active])
VALUES
    (NEWID(), 'LeadSource', 'Website',       'Website',            10, 1),
    (NEWID(), 'LeadSource', 'Referral',      'Referral',           20, 1),
    (NEWID(), 'LeadSource', 'LinkedIn',      'LinkedIn',           30, 1),
    (NEWID(), 'LeadSource', 'TradeShow',     'Trade Show',         40, 1),
    (NEWID(), 'LeadSource', 'ColdCall',      'Cold Call',          50, 1),
    (NEWID(), 'LeadSource', 'EmailCampaign', 'Email Campaign',     60, 1),
    (NEWID(), 'LeadSource', 'Partner',       'Partner',            70, 1),
    (NEWID(), 'LeadSource', 'Other',         'Other',              80, 1);

GO
