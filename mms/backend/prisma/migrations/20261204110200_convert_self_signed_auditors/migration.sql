INSERT INTO "AuditLog" ("userId", "action", "entity", "entityId", "detail")
SELECT NULL, 'CONVERT_SELF_SIGNUP_TO_CUSTOMER', 'User', "User"."id", jsonb_build_object('role', 'CUSTOMER')
FROM "User"
WHERE "User"."role" = 'AUDITOR'
  AND EXISTS (
    SELECT 1 FROM "AuditLog"
    WHERE "AuditLog"."userId" = "User"."id"
      AND "AuditLog"."action" = 'SIGNUP'
  );

UPDATE "User"
SET "role" = 'CUSTOMER'
WHERE "role" = 'AUDITOR'
  AND EXISTS (
    SELECT 1 FROM "AuditLog"
    WHERE "AuditLog"."userId" = "User"."id"
      AND "AuditLog"."action" = 'SIGNUP'
  );
