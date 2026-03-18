// sql.bicep - Azure SQL Server and Database for CRM Application
// Deploys SQL Server with AAD admin, auditing, and long-term backup retention

// ──────────────────────────────────────────────
// Parameters
// ──────────────────────────────────────────────

@description('Azure region for resources.')
param location string

@description('Application name prefix.')
param appName string

@description('Target environment name.')
param environmentName string

@description('Resource tags.')
param tags object

@description('SQL Server administrator login.')
param sqlAdminLogin string

@secure()
@description('SQL Server administrator password.')
param sqlAdminPassword string

@description('Azure AD tenant ID for AAD authentication.')
param azureAdTenantId string

@description('Log Analytics workspace resource ID for diagnostics.')
param logAnalyticsWorkspaceId string

// ──────────────────────────────────────────────
// Variables
// ──────────────────────────────────────────────

var sqlServerName = 'sql-${appName}-${environmentName}-${uniqueString(resourceGroup().id)}'
var sqlDatabaseName = 'sqldb-${appName}-${environmentName}'
var isProduction = environmentName == 'prod'
var skuName = isProduction ? 'S2' : 'S1'
var skuTier = 'Standard'

// ──────────────────────────────────────────────
// SQL Server
// ──────────────────────────────────────────────

resource sqlServer 'Microsoft.Sql/servers@2023-05-01-preview' = {
  name: sqlServerName
  location: location
  tags: tags
  properties: {
    administratorLogin: sqlAdminLogin
    administratorLoginPassword: sqlAdminPassword
    version: '12.0'
    minimalTlsVersion: '1.2'
    publicNetworkAccess: 'Enabled'
    administrators: {
      administratorType: 'ActiveDirectory'
      azureADOnlyAuthentication: false
      login: 'sqladmingroup'
      sid: '00000000-0000-0000-0000-000000000000' // Replace with actual AAD group object ID
      tenantId: azureAdTenantId
      principalType: 'Group'
    }
  }
}

// ──────────────────────────────────────────────
// Firewall Rule - Allow Azure Services
// ──────────────────────────────────────────────

resource firewallAllowAzureServices 'Microsoft.Sql/servers/firewallRules@2023-05-01-preview' = {
  parent: sqlServer
  name: 'AllowAllWindowsAzureIps'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

// ──────────────────────────────────────────────
// SQL Database
// ──────────────────────────────────────────────

resource sqlDatabase 'Microsoft.Sql/servers/databases@2023-05-01-preview' = {
  parent: sqlServer
  name: sqlDatabaseName
  location: location
  tags: tags
  sku: {
    name: skuName
    tier: skuTier
  }
  properties: {
    collation: 'SQL_Latin1_General_CP1_CI_AS'
    maxSizeBytes: isProduction ? 268435456000 : 32212254720 // 250GB prod, 30GB dev
    catalogCollation: 'SQL_Latin1_General_CP1_CI_AS'
    zoneRedundant: isProduction
    readScale: isProduction ? 'Enabled' : 'Disabled'
    requestedBackupStorageRedundancy: isProduction ? 'Geo' : 'Local'
    isLedgerOn: false
  }
}

// ──────────────────────────────────────────────
// Transparent Data Encryption (enabled by default)
// ──────────────────────────────────────────────

resource tde 'Microsoft.Sql/servers/databases/transparentDataEncryption@2023-05-01-preview' = {
  parent: sqlDatabase
  name: 'current'
  properties: {
    state: 'Enabled'
  }
}

// ──────────────────────────────────────────────
// Auditing Policy
// ──────────────────────────────────────────────

resource sqlServerAudit 'Microsoft.Sql/servers/auditingSettings@2023-05-01-preview' = {
  parent: sqlServer
  name: 'default'
  properties: {
    state: 'Enabled'
    isAzureMonitorTargetEnabled: true
    retentionDays: isProduction ? 90 : 30
  }
}

// ──────────────────────────────────────────────
// Database Diagnostic Settings (send to Log Analytics)
// ──────────────────────────────────────────────

resource sqlDatabaseDiagnostics 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  name: 'sql-diagnostics'
  scope: sqlDatabase
  properties: {
    workspaceId: logAnalyticsWorkspaceId
    logs: [
      {
        category: 'SQLInsights'
        enabled: true
      }
      {
        category: 'AutomaticTuning'
        enabled: true
      }
      {
        category: 'QueryStoreRuntimeStatistics'
        enabled: true
      }
      {
        category: 'Errors'
        enabled: true
      }
    ]
    metrics: [
      {
        category: 'Basic'
        enabled: true
      }
    ]
  }
}

// ──────────────────────────────────────────────
// Long-Term Backup Retention Policy
// ──────────────────────────────────────────────

resource backupRetention 'Microsoft.Sql/servers/databases/backupLongTermRetentionPolicies@2023-05-01-preview' = {
  parent: sqlDatabase
  name: 'default'
  properties: {
    weeklyRetention: isProduction ? 'P8W' : 'P4W'
    monthlyRetention: isProduction ? 'P12M' : 'P3M'
    yearlyRetention: isProduction ? 'P5Y' : 'P0D'
    weekOfYear: 1
  }
}

// ──────────────────────────────────────────────
// Outputs
// ──────────────────────────────────────────────

output sqlServerName string = sqlServer.name
output sqlServerFqdn string = sqlServer.properties.fullyQualifiedDomainName
output sqlDatabaseName string = sqlDatabase.name
output sqlServerId string = sqlServer.id
output connectionString string = 'Server=tcp:${sqlServer.properties.fullyQualifiedDomainName},1433;Initial Catalog=${sqlDatabase.name};Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;'
