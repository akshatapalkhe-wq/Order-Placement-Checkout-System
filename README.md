# Order-Placement-Checkout-System
Online Food Ordering Application using React, Spring Boot and MySQL

## Deployment

### Render backend

Deploy the repository using `render.yaml` or create a Docker web service. Set these environment variables:

- `DB_URL`: MySQL JDBC URL, for example `jdbc:mysql://HOST:3306/DATABASE`
- `DB_USERNAME`: MySQL username
- `DB_PASSWORD`: MySQL password
- `CORS_ALLOWED_ORIGINS`: `https://order-placement-checkout-system.vercel.app`

The backend health endpoint is `/test`.

### Vercel frontend

Set the Vercel environment variable:

- `VITE_API_BASE_URL`: the public Render backend URL, without a trailing slash

Then rebuild and redeploy the frontend.
