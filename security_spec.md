# OmniComm Secure - Security Spec

## Data Invariants
- A message or call log cannot exist without a valid user ID that matches the authenticated user.
- Users can only read, create, update, or delete their own data.
- The `userId` field in any document must strictly match the `request.auth.uid`.
- Timestamps must be validated against `request.time` where appropriate (though for imported messages, we might use the original timestamp).
- Security level and language in config must be valid enums.

## The Dirty Dozen Payloads
1. **Identity Theft (Create)**: Attempt to create a message with `userId: "OTHER_USER_UID"`.
2. **Identity Theft (Read)**: Attempt to read `/users/OTHER_USER_UID/messages/some_id`.
3. **Ghost Field Injection**: Attempt to create a message with an extra field `is_admin: true`.
4. **State Poisoning**: Update `isDeleted` to `false` on a message the user doesn't own.
5. **Collection Hopping**: Attempt to write to a collection not defined in the rules (e.g., `/global_settings`).
6. **Large Payload Attack**: Attempt to write a message with `content` exceeding 1MB (simulated by large string if rules allow).
7. **Junk ID Poisoning**: Attempt to write to `/users/UID/messages/!!!_INVALID_ID_!!!`.
8. **Unverified Auth**: Attempt to write as a user with `email_verified: false` (if strict verification is enabled).
9. **Role Escalation**: Attempt to create a `UserConfig` for another user.
10. **Timestamp Spoofing**: Attempt to set `timestamp` to a future date impossible for the app logic.
11. **Enum Bypass**: Set `securityLevel` to "None" which is not in the schema.
12. **Orphaned Write**: Create a message for a user ID that doesn't have a `UserConfig`.

## Test Runner Plan
- Implement `firestore.rules.test.ts` (conceptual for this environment, but will be followed in rules design).
- Ensure all above payloads return `PERMISSION_DENIED`.
