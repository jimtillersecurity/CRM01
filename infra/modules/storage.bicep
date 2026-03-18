// storage.bicep - Azure Storage Account for CRM Application
// Blob storage for document attachments with environment-appropriate redundancy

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

// ──────────────────────────────────────────────
// Variables
// ──────────────────────────────────────────────

var storageAccountName = 'st${appName}${environmentName}${uniqueString(resourceGroup().id)}'
var isProduction = environmentName == 'prod'
var skuName = isProduction ? 'Standard_GRS' : 'Standard_LRS'
var containerName = 'attachments'

// ──────────────────────────────────────────────
// Storage Account
// ──────────────────────────────────────────────

resource storageAccount 'Microsoft.Storage/storageAccounts@2023-01-01' = {
  name: storageAccountName
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: skuName
  }
  properties: {
    accessTier: 'Hot'
    supportsHttpsTrafficOnly: true
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    allowSharedKeyAccess: true
    networkAcls: {
      defaultAction: 'Allow'
      bypass: 'AzureServices'
    }
    encryption: {
      services: {
        blob: {
          enabled: true
          keyType: 'Account'
        }
        file: {
          enabled: true
          keyType: 'Account'
        }
      }
      keySource: 'Microsoft.Storage'
    }
    deleteRetentionPolicy: {
      enabled: true
      days: isProduction ? 30 : 7
    }
  }
}

// ──────────────────────────────────────────────
// Blob Services
// ──────────────────────────────────────────────

resource blobServices 'Microsoft.Storage/storageAccounts/blobServices@2023-01-01' = {
  parent: storageAccount
  name: 'default'
  properties: {
    deleteRetentionPolicy: {
      enabled: true
      days: isProduction ? 30 : 7
    }
    containerDeleteRetentionPolicy: {
      enabled: true
      days: isProduction ? 30 : 7
    }
  }
}

// ──────────────────────────────────────────────
// Blob Container - Document Attachments
// ──────────────────────────────────────────────

resource attachmentsContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-01-01' = {
  parent: blobServices
  name: containerName
  properties: {
    publicAccess: 'None'
    metadata: {
      purpose: 'CRM document attachments'
    }
  }
}

// ──────────────────────────────────────────────
// Outputs
// ──────────────────────────────────────────────

output storageAccountName string = storageAccount.name
output storageAccountId string = storageAccount.id
output blobEndpoint string = storageAccount.properties.primaryEndpoints.blob
output containerName string = attachmentsContainer.name
