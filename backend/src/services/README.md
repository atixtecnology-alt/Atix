# Backend Services

This directory contains the core domain logic and data access patterns. Services should be testable, independent of Express, and responsible for operations such as:
- CRUD workflows
- authorization checks beyond middleware
- transactional Prisma operations
- integrations with third-party services
- business rules and validation
