CREATE TABLE queue_jobs (
  id uuid PRIMARY KEY,
  type varchar(128) NOT NULL,
  payload jsonb NOT NULL,
  payload_size_bytes integer NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'queued',
  priority smallint NOT NULL DEFAULT 0,
  attempt_count smallint NOT NULL DEFAULT 0,
  max_attempts smallint NOT NULL DEFAULT 3,
  available_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  claimed_at timestamptz,
  claimed_by varchar(128),
  heartbeat_at timestamptz,
  completed_at timestamptz,
  failed_at timestamptz,
  cancelled_at timestamptz,
  cancel_requested_at timestamptz,
  last_error_code varchar(64),
  last_error_message_safe varchar(512),
  deduplication_key varchar(256),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT queue_jobs_type_format CHECK (
    type ~ '^[a-z][a-z0-9]*([._-][a-z0-9]+)*$'
  ),
  CONSTRAINT queue_jobs_payload_size CHECK (
    payload_size_bytes BETWEEN 0 AND 65536
    AND octet_length(payload::text) <= 65536
  ),
  CONSTRAINT queue_jobs_status CHECK (
    status IN ('queued', 'processing', 'completed', 'failed', 'cancelled')
  ),
  CONSTRAINT queue_jobs_priority CHECK (priority BETWEEN -100 AND 100),
  CONSTRAINT queue_jobs_attempt_count CHECK (attempt_count >= 0),
  CONSTRAINT queue_jobs_max_attempts CHECK (max_attempts BETWEEN 1 AND 25),
  CONSTRAINT queue_jobs_claim_consistency CHECK (
    (status = 'processing' AND claimed_at IS NOT NULL AND claimed_by IS NOT NULL AND heartbeat_at IS NOT NULL)
    OR
    (status <> 'processing' AND claimed_at IS NULL AND claimed_by IS NULL AND heartbeat_at IS NULL)
  )
);

CREATE INDEX queue_jobs_claim_index
  ON queue_jobs (priority DESC, available_at ASC, created_at ASC, id ASC)
  WHERE status = 'queued';

CREATE INDEX queue_jobs_stale_claim_index
  ON queue_jobs (heartbeat_at ASC)
  WHERE status = 'processing';

CREATE UNIQUE INDEX queue_jobs_deduplication_key_unique
  ON queue_jobs (deduplication_key)
  WHERE deduplication_key IS NOT NULL;
