// main.bicep - CRM Application Infrastructure for Azure Government Cloud
// Deploys all resources via module references at subscription scope

targetScope = 'subscription'

// ──────────────────────────────────────────────
// Parameters
// ──────────────────────────────────────────────

@allowed(['dev', 'staging', 'prod'])
@description('The target deployment environment.')
param environmentName string

@description('Azure region for all resources. Defaults to US Gov Virginia.')
param location string = 'usgovvirginia'

@description('SQL Server administrator login name.')
param sqlAdminLogin string

@secure()
@description('SQL Server administrator password.')
param sqlAdminPassword string

@description('Azure AD tenant ID for authentication.')
param azureAdTenantId string

@description('Azure AD application (client) ID.')
param azureAdClientId string

@description('Application name prefix used in resource naming.')
param appName string = 'crm'

// ──────────────────────────────────────────────
// Variables
// ──────────────────────────────────────────────

var resourceGroupName = 'rg-${appName}-${environmentName}'
var commonTags = {
  Environment: environmentName
  Application: appName
  ManagedBy: 'Bicep'
}
var uniqueSuffix = uniqueString(subscription().subscriptionId, resourceGroupName)
var isProduction = environmentName == 'prod'

// ──────────────────────────────────────────────
// Resource Group
// ──────────────────────────────────────────────

resource rg 'Microsoft.Resources/resourceGroups@2023-07-01' = {
  name: resourceGroupName
  location: location
  tags: commonTags
}

// ──────────────────────────────────────────────
// Monitoring (deploy first - other modules depend on App Insights)
// ──────────────────────────────────────────────

module monitoring 'modules/monitoring.bicep' = {
  name: 'monitoring-${uniqueSuffix}'
  scope: rg
  params: {
    location: location
    appName: appName
    environmentName: environmentName
    tags: commonTags
  }
}

// ──────────────────────────────────────────────
// Key Vault
// ──────────────────────────────────────────────

module keyVault 'modules/keyvault.bicep' = {
  name: 'keyvault-${uniqueSuffix}'
  scope: rg
  params: {
    location: location
    appName: appName
    environmentName: environmentName
    tags: commonTags
    azureAdTenantId: azureAdTenantId
    sqlConnectionString: sql.outputs.connectionString
    apiAppPrincipalId: appService.outputs.apiAppPrincipalId
    webAppPrincipalId: appService.outputs.webAppPrincipalId
  }
}

// ──────────────────────────────────────────────
// Azure SQL
// ──────────────────────────────────────────────

module sql 'modules/sql.bicep' = {
  name: 'sql-${uniqueSuffix}'
  scope: rg
  params: {
    location: location
    appName: appName
    environmentName: environmentName
    tags: commonTags
    sqlAdminLogin: sqlAdminLogin
    sqlAdminPassword: sqlAdminPassword
    azureAdTenantId: azureAdTenantId
    logAnalyticsWorkspaceId: monitoring.outputs.logAnalyticsWorkspaceId
  }
}

// ──────────────────────────────────────────────
// App Service (API + Web)
// ──────────────────────────────────────────────

module appService 'modules/appservice.bicep' = {
  name: 'appservice-${uniqueSuffix}'
  scope: rg
  params: {
    location: location
    appName: appName
    environmentName: environmentName
    tags: commonTags
    keyVaultName: keyVault.outputs.keyVaultName
    appInsightsConnectionString: monitoring.outputs.appInsightsConnectionString
    appInsightsInstrumentationKey: monitoring.outputs.appInsightsInstrumentationKey
  }
}

// ──────────────────────────────────────────────
// Storage Account
// ──────────────────────────────────────────────

module storage 'modules/storage.bicep' = {
  name: 'storage-${uniqueSuffix}'
  scope: rg
  params: {
    location: location
    appName: appName
    environmentName: environmentName
    tags: commonTags
  }
}

// ──────────────────────────────────────────────
// Outputs
// ──────────────────────────────────────────────

output resourceGroupName string = rg.name
output sqlServerFqdn string = sql.outputs.sqlServerFqdn
output sqlDatabaseName string = sql.outputs.sqlDatabaseName
output apiAppUrl string = appService.outputs.apiAppUrl
output webAppUrl string = appService.outputs.webAppUrl
output keyVaultName string = keyVault.outputs.keyVaultName
output keyVaultUri string = keyVault.outputs.keyVaultUri
output storageAccountName string = storage.outputs.storageAccountName
output storageBlobEndpoint string = storage.outputs.blobEndpoint
output appInsightsName string = monitoring.outputs.appInsightsName
output logAnalyticsWorkspaceId string = monitoring.outputs.logAnalyticsWorkspaceId
