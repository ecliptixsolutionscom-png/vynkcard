/**
 * Non-obvious admin route prefix.
 *
 * All admin panel routes are served under this prefix.
 * The well-known /admin path is disabled and returns a 404 redirect.
 *
 * SECURITY NOTE: URL obscurity is NOT the security mechanism.
 * Every admin route also enforces:
 *  - checkAdminAccessFn() in beforeLoad (auth + admin role)
 *  - requireAdminSession() in every server function
 * A normal customer is denied even if they know this URL.
 */
export const ADMIN_PREFIX = "/vc-console-7f3k92" as const;
