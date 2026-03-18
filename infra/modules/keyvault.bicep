// keyvault.bicep - Azure Key Vault for CRM Application
// Stores secrets with access policies for App Service managed identities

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

@description('Azure AD tenant ID.')
param azureAdTenantId string

@description('SQL connection string to store as a secret.')
@secure()
param sqlConnectionString string

@description('Principal ID of the API App managed identity.')
param apiAppPrincipalId string

@description('Principal ID of the Web App managed identity.')
param webAppPrincipalId string

// ──────────────────────────────────────────────
// Variables
// ──────────────────────────────────────────────

var keyVaultName = 'kv-${appName}-${environmentName}-${uniqueString(resourceGroup().id)}'
var isProduction = environmentName == 'prod'

// ──────────────────────────────────────────────
// Key Vault
// ──────────────────────────────────────────────

resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: keyVaultName
  location: location
  tags: tags
  properties: {
    sku: {
      family: 'A'
      name: 'standard'
    }
    tenantId: azureAdTenantId
    enableSoftDelete: true
    softDeleteRetentionInDays: isProduction ? 90 : 30
    enablePurgeProtection: isProduction
    enabledForDeployment: false
    enabledForDiskEncryption: false
    enabledForTemplateDeployment: true
    enableRbacAuthorization: false
    accessPolicies: [
      // API App managed identity - read secrets
      {
        tenantId: azureAdTenantId
        objectId: apiAppPrincipalId
        permissions: {
          secrets: [
            'get'
            'list'
          ]
          keys: []
          certificates: []
        }
      }
      // Web App managed identity - read secrets
      {
        tenantId: azureAdTenantId
        objectId: webAppPrincipalId
        permissions: {
          secrets: [
            'get'
            'list'
          ]
          keys: []
          certificates: []
        }
      }
    ]
    networkAcls: {
      defaultAction: 'Allow'
      bypass: 'AzureServices'
    }
  }
}

// ──────────────────────────────────────────────
// Secrets
// ──────────────────────────────────────────────

resource sqlConnectionStringSecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = {
  parent: keyVault
  name: 'sql-connection-string'
  tags: tags
  properties: {
    value: sqlConnectionString
    attributes: {
      enabled: true
    }
  }
}

resource azureAdClientSecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = {
  parent: keyVault
  name: 'azure-ad-client-secret'
  tags: tags
  properties: {
    value: 'PLACEHOLDER-REPLACE-AFTER-DEPLOYMENT'
    attributes: {
      enabled: true
    }
  }
}

// ──────────────────────────────────────────────
// Diagnostic Settings
// ──────────────────────────────────────────────

// Key Vault audit logging is handled at resource level via Azure Policy
// in Azure Government environments

// ──────────────────────────────────────────────
// Outputs
// ──────────────────────────────────────────────

output keyVaultName string = keyVault.name
output keyVaultId string = keyVault.id
output keyVaultUri string = keyVault.properties.vaultUri
