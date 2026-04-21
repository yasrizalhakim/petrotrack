# Infrastructure (IaC)

This folder will hold Terraform configuration to provision cloud infrastructure
when the project graduates from prototype to a real deployment.

## Planned resources

- Azure Container Registry (or continue with Docker Hub)
- Azure App Service or Azure Container Instances (for the backend API)
- Azure Database for PostgreSQL (managed)
- Azure Cache for Redis (managed)
- Virtual Network + security groups

## Status

Not implemented yet — prototype runs entirely on local Docker Compose.
Terraform will be added in the next phase.
