#!/usr/bin/env bash
# deploy.sh - Deploy CRM Application Infrastructure to Azure Government Cloud
#
# Usage:
#   ./deploy.sh <environment> [location]
#
# Examples:
#   ./deploy.sh dev
#   ./deploy.sh staging usgovvirginia
#   ./deploy.sh prod usgovarizona
#
# Prerequisites:
#   - Azure CLI installed (az)
#   - Bicep CLI installed (az bicep install)
#   - Logged in to Azure Government (az cloud set --name AzureUSGovernment && az login)

set -euo pipefail

# ──────────────────────────────────────────────
# Configuration
# ──────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_FILE="${SCRIPT_DIR}/main.bicep"
DEPLOYMENT_NAME="crm-infra-$(date +%Y%m%d-%H%M%S)"

# ──────────────────────────────────────────────
# Input validation
# ──────────────────────────────────────────────

ENVIRONMENT="${1:-}"
LOCATION="${2:-usgovvirginia}"

if [[ -z "${ENVIRONMENT}" ]]; then
    echo "ERROR: Environment argument is required."
    echo "Usage: $0 <dev|staging|prod> [location]"
    exit 1
fi

if [[ ! "${ENVIRONMENT}" =~ ^(dev|staging|prod)$ ]]; then
    echo "ERROR: Environment must be one of: dev, staging, prod"
    exit 1
fi

PARAMETERS_FILE="${SCRIPT_DIR}/parameters/${ENVIRONMENT}.parameters.json"

if [[ ! -f "${PARAMETERS_FILE}" ]]; then
    echo "ERROR: Parameters file not found: ${PARAMETERS_FILE}"
    exit 1
fi

if [[ ! -f "${TEMPLATE_FILE}" ]]; then
    echo "ERROR: Template file not found: ${TEMPLATE_FILE}"
    exit 1
fi

# ──────────────────────────────────────────────
# Functions
# ──────────────────────────────────────────────

log_info() {
    echo "[INFO]  $(date '+%Y-%m-%d %H:%M:%S') $*"
}

log_error() {
    echo "[ERROR] $(date '+%Y-%m-%d %H:%M:%S') $*" >&2
}

log_success() {
    echo "[OK]    $(date '+%Y-%m-%d %H:%M:%S') $*"
}

check_prerequisites() {
    log_info "Checking prerequisites..."

    if ! command -v az &>/dev/null; then
        log_error "Azure CLI (az) is not installed. Please install it first."
        exit 1
    fi

    # Verify Bicep is available
    if ! az bicep version &>/dev/null; then
        log_info "Installing Bicep CLI..."
        az bicep install
    fi

    # Verify logged in
    if ! az account show &>/dev/null; then
        log_error "Not logged in to Azure. Run 'az login' first."
        exit 1
    fi
}

set_azure_gov_cloud() {
    log_info "Setting Azure cloud to AzureUSGovernment..."
    az cloud set --name AzureUSGovernment 2>/dev/null || true

    # Verify we are targeting Azure Gov
    CURRENT_CLOUD=$(az cloud show --query name -o tsv 2>/dev/null)
    if [[ "${CURRENT_CLOUD}" != "AzureUSGovernment" ]]; then
        log_error "Failed to set cloud to AzureUSGovernment. Current cloud: ${CURRENT_CLOUD}"
        exit 1
    fi

    log_success "Azure cloud set to AzureUSGovernment."
}

validate_template() {
    log_info "Validating Bicep template..."

    az deployment sub validate \
        --name "${DEPLOYMENT_NAME}-validate" \
        --location "${LOCATION}" \
        --template-file "${TEMPLATE_FILE}" \
        --parameters "@${PARAMETERS_FILE}" \
        --output none

    log_success "Template validation passed."
}

run_what_if() {
    log_info "Running what-if analysis..."

    az deployment sub what-if \
        --name "${DEPLOYMENT_NAME}-whatif" \
        --location "${LOCATION}" \
        --template-file "${TEMPLATE_FILE}" \
        --parameters "@${PARAMETERS_FILE}"

    echo ""
    read -r -p "Do you want to proceed with the deployment? (y/N): " CONFIRM
    if [[ ! "${CONFIRM}" =~ ^[Yy]$ ]]; then
        log_info "Deployment cancelled by user."
        exit 0
    fi
}

deploy() {
    log_info "Starting deployment: ${DEPLOYMENT_NAME}"
    log_info "Environment: ${ENVIRONMENT}"
    log_info "Location:    ${LOCATION}"
    log_info "Template:    ${TEMPLATE_FILE}"
    log_info "Parameters:  ${PARAMETERS_FILE}"
    echo ""

    DEPLOY_OUTPUT=$(az deployment sub create \
        --name "${DEPLOYMENT_NAME}" \
        --location "${LOCATION}" \
        --template-file "${TEMPLATE_FILE}" \
        --parameters "@${PARAMETERS_FILE}" \
        --output json)

    PROVISIONING_STATE=$(echo "${DEPLOY_OUTPUT}" | az deployment sub show \
        --name "${DEPLOYMENT_NAME}" \
        --query "properties.provisioningState" -o tsv 2>/dev/null || echo "Unknown")

    if [[ "${PROVISIONING_STATE}" == "Succeeded" ]]; then
        log_success "Deployment completed successfully!"
    else
        log_error "Deployment finished with state: ${PROVISIONING_STATE}"
        exit 1
    fi

    echo ""
    log_info "=== Deployment Outputs ==="
    az deployment sub show \
        --name "${DEPLOYMENT_NAME}" \
        --query "properties.outputs" \
        --output table 2>/dev/null || \
    az deployment sub show \
        --name "${DEPLOYMENT_NAME}" \
        --query "properties.outputs" \
        --output json
}

# ──────────────────────────────────────────────
# Main
# ──────────────────────────────────────────────

main() {
    echo "============================================="
    echo " CRM Infrastructure Deployment"
    echo " Environment: ${ENVIRONMENT}"
    echo " Location:    ${LOCATION}"
    echo "============================================="
    echo ""

    check_prerequisites
    set_azure_gov_cloud
    validate_template

    if [[ "${ENVIRONMENT}" == "prod" ]]; then
        log_info "Production deployment detected. Running what-if analysis first..."
        run_what_if
    fi

    deploy

    echo ""
    log_success "All done. Deployment '${DEPLOYMENT_NAME}' completed for '${ENVIRONMENT}' environment."
}

main
