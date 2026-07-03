CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY,
    type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) NOT NULL,
    priority INT DEFAULT 0,
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 5,
    scheduled_at TIMESTAMP,
    available_at TIMESTAMP DEFAULT NOW(),  --when the job becomes seen by other workers when it fails or schedules
    visibility_timeout_until TIMESTAMP,    --how long a job can be processed by a worker
    claimed_by UUID,
    idempotecy_key VARCHAR(255) UNIQUE,    --avoid duplicates
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_dependencies(
    job_id UUID NOT NULL,
    depends_on_job_id UUID NOT NULL,
    PRIMARY KEY (job_id,depends_on_job_id),
    FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY(depends_on_job_id) REFERENCES jobs(id) ON DELETE CASCADE

);


CREATE TABLE IF NOT EXISTS workers (
    id UUID PRIMARY KEY,
    status VARCHAR(20) NOT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    active_job_id UUID,
    processed_jobs INT DEFAULT 0
);




ALTER TABLE jobs
ALTER COLUMN scheduled_at TYPE TIMESTAMPTZ
USING scheduled_at AT TIME ZONE 'UTC';

ALTER TABLE jobs
ALTER COLUMN available_at TYPE TIMESTAMPTZ
USING available_at AT TIME ZONE 'UTC';

ALTER TABLE jobs
ALTER COLUMN created_at TYPE TIMESTAMPTZ
USING created_at AT TIME ZONE 'UTC';

ALTER TABLE jobs
ALTER COLUMN updated_at TYPE TIMESTAMPTZ
USING updated_at AT TIME ZONE 'UTC';

ALTER TABLE jobs
ALTER COLUMN completed_at TYPE TIMESTAMPTZ
USING completed_at AT TIME ZONE 'UTC';

ALTER TABLE jobs
ALTER COLUMN visibility_timeout_until TYPE TIMESTAMPTZ
USING visibility_timeout_until AT TIME ZONE 'UTC';


CREATE INDEX idx_jobs_status_available_priority
ON jobs(status, available_at, priority DESC, created_at);

CREATE INDEX idx_jobs_visibility
ON jobs(visibility_timeout_until);

CREATE INDEX idx_jobs_claimed_by
ON jobs(claimed_by);

CREATE INDEX idx_jobs_status
ON jobs(status);