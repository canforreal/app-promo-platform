# BACKUP_RESTORE.md

# Backup and Restore Architecture

## 1. Purpose

This document defines the backup, retention, restore and recovery requirements for the application-promotion asset platform.

Backups are required for:

* operational resilience,
* accidental deletion recovery,
* deployment safety,
* migration recovery,
* infrastructure failure,
* data-corruption response.

A backup is not considered reliable unless restoration has been tested.

---

# 2. Backup Scope

Backup policy should cover critical persistent data.

Primary categories include:

* PostgreSQL database,
* template definitions,
* template versions,
* component/device metadata,
* application configuration that is not secret-only runtime state,
* critical persistent user/project metadata,
* required storage assets according to retention policy.

Do not assume that database backup alone protects binary media stored on disk.

---

# 3. Backup Strategy

The target V1 policy is:

```text id="b0yr1w"
Daily Incremental Backup
+
Weekly Full Backup
+
Periodic Restore Verification
```

Exact scheduling may be adjusted according to production size and infrastructure.

---

# 4. Backup Types

## Full Backup

Contains a complete recoverable snapshot of the selected data set.

Use for:

* weekly recovery baseline,
* major migration safety,
* major release safety where required.

## Incremental Backup

Contains changes since the previous relevant backup point.

Use for:

* reducing daily backup size,
* improving backup frequency.

If the chosen tooling does not safely support true incremental database backup, an equivalent reliable documented strategy may be used.

Do not claim a backup is incremental if it is actually a full copy.

---

# 5. Database Backup

PostgreSQL is the primary V1 database.

Database backups must preserve:

* schema,
* migrations/history,
* transactional data,
* template metadata,
* billing state,
* credit ledger,
* audit records,
* legal acceptance records,
* project metadata.

Use a PostgreSQL-compatible backup mechanism.

Do not back up the database by copying live data-directory files casually while PostgreSQL is running unless the selected backup mechanism explicitly supports it safely.

---

# 6. Storage Backup

V1 uses LocalDiskStorage.

Persistent storage may contain:

* user working media,
* template assets,
* device assets,
* published preview assets,
* public showcase derivatives,
* final render outputs within retention,
* other persistent files.

Backup policy must distinguish:

### Critical persistent files

Must be recoverable.

### Temporary / regenerable files

May not require long-term backup.

Examples may include:

* render temporary frames,
* short-lived processing files,
* expired render outputs,
* caches.

Do not waste backup capacity on files that can safely be regenerated unless operational recovery requires them.

---

# 7. Storage Classification

Recommended storage categories:

```text id="p1qopl"
uploads/
working/
templates/
devices/
public/
renders/
temporary/
cache/
```

Backup policy may classify them as:

### Backup Required

* templates/
* devices/
* persistent project working assets required to keep active projects functional
* approved public assets where regeneration is not guaranteed

### Conditional

* uploads/
* current render outputs

### Excluded / Regenerable

* temporary/
* cache/
* expired render outputs

Exact paths depend on actual StorageProvider implementation.

---

# 8. Media Retention vs Backup

Product retention policy and backup policy are separate concerns.

Example:

A final render output may have a normal product retention of 7 days.

A backup must not accidentally restore an output that should have been permanently expired long ago without considering retention policy.

Restore tooling should respect current deletion/retention requirements where practical.

---

# 9. Backup Location

Backups must not be stored only on the same disk as production.

A production disk failure must not destroy both:

* live data,
* all backups.

Use a physically/logically separate backup destination.

Examples:

* separate mounted volume,
* remote backup server,
* secure object storage,
* provider-managed backup destination.

V1 may begin with a simple remote backup destination if securely configured.

---

# 10. Backup Security

Backups contain sensitive data.

Protect backup storage with:

* strict access control,
* limited operational roles,
* secure credentials,
* encryption at rest where practical,
* secure transfer.

Do not store backups inside a publicly served web directory.

---

# 11. Backup Credentials

Backup credentials are secrets.

They must:

* live outside source code,
* use environment/secret configuration,
* have minimum necessary permissions.

Do not reuse unrelated production credentials when a dedicated backup identity can be used.

---

# 12. Backup Naming

Backups should use predictable names.

Example:

```text id="e2eqj1"
db-full-2026-09-19T020000Z.dump
db-incremental-2026-09-20T020000Z.backup
storage-full-2026-09-19T030000Z.tar
```

Names should make it possible to identify:

* data type,
* backup type,
* timestamp,
* environment.

Do not include secrets in file names.

---

# 13. Environment Isolation

Backups must clearly identify environment.

Examples:

```text id="ap4m02"
production/
staging/
```

Never restore a staging backup into production accidentally.

Restore commands should require explicit environment selection.

---

# 14. Production Backup Safety

Production backup jobs should:

1. verify target environment,
2. verify backup destination,
3. run backup,
4. verify successful command execution,
5. perform integrity/basic validation,
6. record result,
7. alert on failure.

Do not silently continue after backup failure.

---

# 15. Backup Metadata

Record operational metadata such as:

* backup ID,
* environment,
* type,
* start time,
* finish time,
* size,
* success/failure,
* destination,
* checksum where applicable.

This may be stored outside the backup payload itself.

---

# 16. Backup Checksums

Where practical, calculate checksums for backup artifacts.

Checksums help detect:

* incomplete upload,
* corruption,
* accidental modification.

A checksum alone does not prove the backup is restorable.

Restore testing is still required.

---

# 17. Retention Policy

A reasonable initial V1 operational policy may be:

```text id="tw4o2y"
Daily backups:
retain 14–30 days

Weekly full backups:
retain 8–12 weeks

Monthly/archive backups:
optional, according to legal/operational needs
```

Exact retention should remain configurable.

Do not keep backups forever without a documented need.

---

# 18. Backup Cleanup

Old backups should be deleted according to retention rules.

Cleanup must:

* identify environment correctly,
* avoid deleting active/current recovery points,
* log deleted backups,
* fail safely if metadata is ambiguous.

Do not use broad wildcard deletion without safety checks.

---

# 19. Restore Principles

Restore operations are high-risk.

Default rule:

> Restore first into an isolated environment whenever practical.

Do not restore directly into production unless:

* incident severity requires it,
* target backup is verified,
* responsible operator explicitly approves the action.

---

# 20. Restore Environments

Preferred restore targets:

```text id="c9a5tp"
isolated restore environment
staging
temporary recovery database
```

Production restore is the final operational action, not the first validation step.

---

# 21. Database Restore

Database restore procedure should include:

1. select exact backup,
2. verify environment,
3. verify backup integrity,
4. create isolated target database,
5. restore backup,
6. run database validation,
7. run migration/status validation,
8. run application smoke tests,
9. approve recovery,
10. perform production restoration/cutover if required.

---

# 22. Database Restore Validation

After database restore, verify:

* expected tables exist,
* migration history is consistent,
* critical record counts are plausible,
* database health check passes,
* application can connect,
* representative queries work.

Do not rely only on the restore command returning exit code 0.

---

# 23. Storage Restore

Storage restore should restore logical StorageProvider content.

Verify:

* files exist,
* file permissions are safe,
* required project media is present,
* template/device assets are available,
* storage root is correct.

Do not restore temporary/cache data unnecessarily.

---

# 24. Database + Storage Consistency

Database and storage backups may be taken at different times.

This can produce inconsistencies such as:

* DB record references a file not yet backed up,
* file exists without corresponding DB row.

Where critical, coordinated backup/cutoff strategies should be used.

For V1, restore verification must at least detect missing required referenced files.

---

# 25. Restore Testing

Backup restore must be tested periodically.

Minimum target:

* test at least one representative database restore,
* test critical storage restore,
* verify application startup against restored data.

A backup system that has never been restored is not considered production-ready.

---

# 26. Restore Frequency

Restore verification can run less frequently than backup jobs.

Example:

```text id="mfeknp"
Daily:
backup

Weekly:
backup integrity check

Monthly:
isolated restore verification
```

Exact frequency may be adjusted to infrastructure cost and product maturity.

---

# 27. Automated Restore Verification

Where practical, automate:

* creating temporary restore target,
* restoring latest backup,
* running validation checks,
* destroying temporary environment after success.

Do not automate destructive production restore actions.

---

# 28. Migration Safety Backup

Before high-risk database migrations:

1. verify latest successful backup,
2. optionally create fresh pre-migration backup,
3. confirm rollback/recovery strategy,
4. perform migration.

Do not rely on an old unknown backup before destructive migration.

---

# 29. Deployment Safety

High-risk production deployment may require backup verification before release.

Release pipeline may check:

* last successful backup age,
* backup status,
* migration risk classification.

A missing required safety backup may block release.

---

# 30. Recovery Point Objective

V1 should define a practical initial RPO.

Suggested target:

> Maximum expected recoverable data loss should generally remain within approximately 24 hours for major disaster scenarios.

This may later be improved as product usage grows.

Critical financial records should rely on transactional provider/database integrity and may require stricter operational handling.

---

# 31. Recovery Time Objective

V1 should define an operational RTO target without making unrealistic guarantees.

Suggested initial internal target:

> Restore core platform operation within several hours after a major recoverable infrastructure failure.

Exact production SLA is a later business decision.

---

# 32. User-Initiated Delete vs Backup

User deletion does not necessarily immediately purge historical backup files if backups are immutable snapshots.

However:

* deleted data must not be restored into active production unnecessarily,
* backup retention must eventually expire the deleted data,
* legal/privacy requirements must be considered.

Restore procedures should re-apply deletion state where practical.

---

# 33. Account Deletion

After the documented account recovery period, active production data is deleted according to policy.

Backups may retain historical copies only according to backup retention/legal requirements.

They must not be used for normal product access.

---

# 34. Legal and Financial Retention

Some records may require longer retention than ordinary user project data.

Examples:

* invoices,
* payment records,
* legal acceptance records,
* audit records.

Backup and deletion policies must not accidentally erase legally required records prematurely.

Exact legal retention must be configured according to the operating legal entity and jurisdiction.

---

# 35. Encryption

Where backup infrastructure supports it, use encryption at rest.

Remote transfer should use encrypted transport.

Encryption keys must not be stored inside the same backup payload.

Do not invent custom encryption algorithms.

---

# 36. Access Control

Only authorized operational roles may:

* list backups,
* download backups,
* initiate restore,
* delete backups.

Routine application users must never access backup infrastructure.

---

# 37. Audit

Important backup/restore actions should be logged.

Examples:

* backup created,
* backup failed,
* backup deleted,
* restore initiated,
* restore completed,
* production restore approved.

Production restore should be auditable.

---

# 38. Failure Alerts

Backup failures must generate operational alerts.

Do not assume scheduled jobs succeeded merely because they ran.

Alert on:

* backup command failure,
* destination unavailable,
* insufficient disk,
* checksum/integrity failure,
* restore verification failure.

---

# 39. Disk Capacity

Local disk usage must be monitored.

Render, uploads and backups can consume significant disk space.

Production backup should not fill the same disk used by the running application.

Disk threshold warnings belong to health/operations monitoring.

---

# 40. Temporary Backup Files

If backups create temporary local archives before remote upload:

* store them in controlled temp directories,
* delete after successful upload,
* delete stale partial backups using scheduled cleanup,
* protect them from public web access.

---

# 41. Backup Job Scheduling

Backup jobs belong to the central Scheduler/Job infrastructure where practical.

Avoid unrelated one-off scripts with no monitoring.

System scheduler/cron may invoke the central job entry point if required by infrastructure.

---

# 42. Backup Concurrency

Avoid overlapping full backup jobs.

Use locking or job-state control to prevent duplicate backup operations from competing for disk and database resources.

---

# 43. Production Load

Backups must be designed to minimize unacceptable production impact.

Monitor:

* CPU,
* disk I/O,
* database load,
* network bandwidth.

Schedule heavy full backups during lower-traffic periods where practical.

---

# 44. Backup Validation

A completed backup should pass basic validation such as:

* output exists,
* output size is plausible,
* checksum generated where applicable,
* database backup tool reported success.

Do not accept zero-byte or obviously incomplete output.

---

# 45. Disaster Recovery Scenario

At minimum document recovery for:

### Database corruption

Restore latest verified DB backup.

### Server disk failure

Provision new server/storage and restore DB + persistent assets.

### Accidental migration damage

Use rollback/forward fix or pre-migration backup.

### Accidental project deletion

Use product Trash when still inside retention.

Backups are a disaster-recovery tool, not the normal user undo mechanism.

---

# 46. Restore Dry Run

A restore command should support isolated/test execution.

Operational documentation should clearly separate:

```text id="gtcyhj"
test restore
```

from:

```text id="yfv29c"
production restore
```

Production restore must require explicit confirmation.

---

# 47. Documentation During Incidents

During a significant recovery event, record:

* incident start,
* affected systems,
* backup selected,
* restore actions,
* validation results,
* production cutover,
* incident end.

This information can feed the incident history/status process where appropriate.

---

# 48. Phase 0 Scope

Phase 0 does not need full production backup automation.

Phase 0 must:

* establish backup/restore expectations,
* avoid architecture that prevents backup,
* ensure migration system is backup-compatible,
* ensure LocalDiskStorage has a defined persistent root,
* document production backup variables/placeholders where needed.

Full production backup automation is implemented during operations/production-hardening phases.

---

# 49. Phase 0 Requirements

During Phase 0:

```text id="udllhl"
[ ] PostgreSQL data location/connection is clearly configured

[ ] LocalDiskStorage persistent root is defined by environment/config

[ ] temporary files are separated from persistent files

[ ] migration system is compatible with backup/recovery

[ ] .gitignore excludes local backup artifacts where appropriate

[ ] README/docs explain that local dev data is not production backup
```

Do not pretend a production backup system exists if only the architecture has been documented.

---

# 50. Production Readiness Requirements

Before public production launch:

```text id="c3n389"
[ ] automated database backup exists

[ ] persistent storage backup exists

[ ] backups are stored outside the main production disk

[ ] retention policy is configured

[ ] failed backup alerts exist

[ ] at least one isolated database restore has succeeded

[ ] critical storage restore has been tested

[ ] latest restore test result is documented

[ ] production restore procedure exists

[ ] authorized restore roles are defined
```

---

# 51. Backup Status in Admin Health

Admin health dashboard may display summarized information such as:

* last successful database backup,
* last successful storage backup,
* latest restore verification,
* backup failures.

Do not expose backup download links to unauthorized administrators.

---

# 52. Public Status Page

Backup status is an internal operational concern.

Do not expose detailed backup state publicly.

A major outage/recovery event may appear as a public incident if user-facing service is affected.

---

# 53. Provider Independence

Backup strategy should not become tightly coupled to LocalDiskStorage forever.

When StorageProvider changes to S3/R2, backup documentation and tooling must be updated.

Do not assume local filesystem paths in unrelated business modules.

---

# 54. Restore Compatibility

Application versions and database backup versions may differ.

Before restoring old backups into newer application versions:

* restore database,
* inspect migration state,
* apply required migrations in controlled order,
* run compatibility tests.

Do not assume any historical backup directly matches current application code.

---

# 55. Template Version Safety

Backups must preserve template versions used by existing projects.

Do not restore only the latest published template while losing older project-bound versions.

The same applies to required component/device dependency versions.

---

# 56. Billing Safety

Backup/restore must preserve immutable financial history.

After restore, payment-provider reconciliation may be required for transactions occurring after the selected recovery point.

Do not blindly re-run historical provider webhook side effects.

---

# 57. Credit Safety After Restore

Because credits use ledger semantics, recovery must preserve:

* grants,
* purchases,
* reservations,
* consumptions,
* releases,
* refunds,
* adjustments.

Post-restore reconciliation must detect inconsistent pending reservations/jobs.

---

# 58. Render Jobs After Restore

Jobs that were processing at the backup point may no longer be valid.

After disaster restore:

* inspect non-terminal jobs,
* mark stale jobs appropriately,
* release/reconcile credit reservations,
* requeue only when safe.

Do not assume all pre-failure processing jobs can simply resume.

---

# 59. Restore Verification Application Tests

A restored environment should run representative smoke tests:

* application starts,
* API health passes,
* database health passes,
* authentication foundation works when implemented,
* representative project can be read,
* template references resolve,
* StorageProvider can read required asset,
* critical migrations are complete.

---

# 60. Final Principle

Backups exist to make failure survivable.

A successful backup strategy requires all three:

```text id="lv84rr"
BACKUP
+
VERIFICATION
+
RESTORE
```

A backup file that has never been validated or restored is not sufficient evidence of recoverability.
