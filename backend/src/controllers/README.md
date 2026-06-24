# Backend Controllers

This directory contains request handlers that map incoming Express requests to domain services. Controllers should remain thin and delegate business logic to the `services/` layer.

Example responsibilities:
- validate request payloads
- call service methods
- format and return JSON responses
- handle feature-specific request orchestration
