# ============================================================================
# Stage 1: Build
# ============================================================================
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy Directory.Build.props first for consistent build settings
COPY Directory.Build.props ./

# Copy project files and restore dependencies (layer caching)
COPY src/CRM.Core/CRM.Core.csproj src/CRM.Core/
COPY src/CRM.Shared/CRM.Shared.csproj src/CRM.Shared/
COPY src/CRM.Infrastructure/CRM.Infrastructure.csproj src/CRM.Infrastructure/
COPY src/CRM.Api/CRM.Api.csproj src/CRM.Api/
RUN dotnet restore src/CRM.Api/CRM.Api.csproj

# Copy all source code and build
COPY src/ src/
RUN dotnet publish src/CRM.Api/CRM.Api.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish \
    /p:UseAppHost=false

# ============================================================================
# Stage 2: Runtime
# ============================================================================
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Install curl for health checks
RUN apt-get update && \
    apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN groupadd --gid 1001 appgroup && \
    useradd --uid 1001 --gid appgroup --shell /bin/false --create-home appuser

# Copy published output from build stage
COPY --from=build /app/publish .

# Set ownership to non-root user
RUN chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD curl --fail http://localhost:8080/health || exit 1

ENTRYPOINT ["dotnet", "CRM.Api.dll"]
