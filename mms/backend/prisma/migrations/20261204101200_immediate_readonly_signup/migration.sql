INSERT INTO "AuditLog" ("userId", "action", "entity", "entityId", "detail")
SELECT NULL, 'AUTO_APPROVE_SIGNUP', 'User', "id", jsonb_build_object('role', 'AUDITOR')
FROM "User"
WHERE "approvalStatus" = 'PENDING';

UPDATE "User"
SET "role" = 'AUDITOR',
    "isActive" = true,
    "approvalStatus" = 'APPROVED'
WHERE "approvalStatus" = 'PENDING';
