// appservice.bicep - App Service Plan + API and Web Apps for CRM Application
// Deploys App Service Plan with .NET 8 API and Node 18 SPA Web Apps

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

@description('Key Vault name for secret references.')
param keyVaultName string

@description('Application Insights connection string.')
param appInsightsConnectionString string

@description('Application Insights instrumentation key.')
param appInsightsInstrumentationKey string

// ──────────────────────────────────────────────
// Variables
// ──────────────────────────────────────────────

var appServicePlanName = 'asp-${appName}-${environmentName}-${uniqueString(resourceGroup().id)}'
var apiAppName = 'app-${appName}-api-${environmentName}-${uniqueString(resourceGroup().id)}'
var webAppName = 'app-${appName}-web-${environmentName}-${uniqueString(resourceGroup().id)}'
var isProduction = environmentName == 'prod'

var appServicePlanSku = isProduction ? {
  name: 'S1'
  tier: 'Standard'
  capacity: 2
} : {
  name: 'B1'
  tier: 'Basic'
  capacity: 1
}

// ──────────────────────────────────────────────
// App Service Plan
// ──────────────────────────────────────────────

resource appServicePlan 'Microsoft.Web/serverfarms@2023-01-01' = {
  name: appServicePlanName
  location: location
  tags: tags
  kind: 'linux'
  sku: {
    name: appServicePlanSku.name
    tier: appServicePlanSku.tier
    capacity: appServicePlanSku.capacity
  }
  properties: {
    reserved: true // Required for Linux
  }
}

// ──────────────────────────────────────────────
// API Web App (.NET 8)
// ──────────────────────────────────────────────

resource apiApp 'Microsoft.Web/sites@2023-01-01' = {
  name: apiAppName
  location: location
  tags: union(tags, { Role: 'API' })
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    clientAffinityEnabled: false
    siteConfig: {
      linuxFxVersion: 'DOTNETCORE|8.0'
      minTlsVersion: '1.2'
      ftpsState: 'Disabled'
      alwaysOn: isProduction
      http20Enabled: true
      healthCheckPath: '/api/health'
      appSettings: [
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsightsConnectionString
        }
        {
          name: 'ApplicationInsightsAgent_EXTENSION_VERSION'
          value: '~3'
        }
        {
          name: 'APPINSIGHTS_INSTRUMENTATIONKEY'
          value: appInsightsInstrumentationKey
        }
        {
          name: 'KeyVault__VaultUri'
          value: 'https://${keyVaultName}.vault.usgovcloudapi.net/'
        }
        {
          name: 'ConnectionStrings__DefaultConnection'
          value: '@Microsoft.KeyVault(VaultName=${keyVaultName};SecretName=sql-connection-string)'
        }
        {
          name: 'AzureAd__ClientSecret'
          value: '@Microsoft.KeyVault(VaultName=${keyVaultName};SecretName=azure-ad-client-secret)'
        }
        {
          name: 'ASPNETCORE_ENVIRONMENT'
          value: isProduction ? 'Production' : (environmentName == 'staging' ? 'Staging' : 'Development')
        }
      ]
    }
  }
}

// ──────────────────────────────────────────────
// Web App (Node 18 - React SPA)
// ──────────────────────────────────────────────

resource webApp 'Microsoft.Web/sites@2023-01-01' = {
  name: webAppName
  location: location
  tags: union(tags, { Role: 'Web' })
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    clientAffinityEnabled: false
    siteConfig: {
      linuxFxVersion: 'NODE|18-lts'
      minTlsVersion: '1.2'
      ftpsState: 'Disabled'
      alwaysOn: isProduction
      http20Enabled: true
      appCommandLine: 'pm2 serve /home/site/wwwroot/build --no-daemon --spa'
      appSettings: [
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsightsConnectionString
        }
        {
          name: 'APPINSIGHTS_INSTRUMENTATIONKEY'
          value: appInsightsInstrumentationKey
        }
        {
          name: 'REACT_APP_API_BASE_URL'
          value: 'https://${apiAppName}.azurewebsites.us'
        }
        {
          name: 'WEBSITE_NODE_DEFAULT_VERSION'
          value: '~18'
        }
      ]
    }
  }
}

// ──────────────────────────────────────────────
// API App Diagnostic Settings
// ──────────────────────────────────────────────

resource apiAppLogs 'Microsoft.Web/sites/config@2023-01-01' = {
  parent: apiApp
  name: 'logs'
  properties: {
    applicationLogs: {
      fileSystem: {
        level: isProduction ? 'Warning' : 'Information'
      }
    }
    httpLogs: {
      fileSystem: {
        retentionInMb: 35
        retentionInDays: isProduction ? 7 : 3
        enabled: true
      }
    }
    detailedErrorMessages: {
      enabled: !isProduction
    }
  }
}

// ──────────────────────────────────────────────
// Outputs
// ──────────────────────────────────────────────

output appServicePlanId string = appServicePlan.id
output apiAppName string = apiApp.name
output apiAppUrl string = 'https://${apiApp.properties.defaultHostName}'
output apiAppPrincipalId string = apiApp.identity.principalId
output webAppName string = webApp.name
output webAppUrl string = 'https://${webApp.properties.defaultHostName}'
output webAppPrincipalId string = webApp.identity.principalId
