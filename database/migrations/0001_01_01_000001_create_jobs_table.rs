use laravel::db::{AnyTransaction, Driver};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    let statements: &[&str] = match tx.driver() {
        Driver::Postgres => &[
            r#"
            CREATE TABLE jobs (
                id BIGSERIAL PRIMARY KEY,
                queue VARCHAR(255) NOT NULL,
                payload TEXT NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0,
                reserved_at BIGINT,
                available_at BIGINT NOT NULL,
                created_at BIGINT NOT NULL
            )
            "#,
            "CREATE INDEX jobs_queue_index ON jobs (queue)",
            r#"
            CREATE TABLE failed_jobs (
                id BIGSERIAL PRIMARY KEY,
                job_id VARCHAR(36) NOT NULL UNIQUE,
                connection VARCHAR(255) NOT NULL,
                queue VARCHAR(255) NOT NULL,
                payload TEXT NOT NULL,
                error TEXT NOT NULL,
                failed_at BIGINT NOT NULL
            )
            "#,
        ],
        Driver::MySql => &[
            r#"
            CREATE TABLE jobs (
                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                queue VARCHAR(255) NOT NULL,
                payload LONGTEXT NOT NULL,
                attempts INT NOT NULL DEFAULT 0,
                reserved_at BIGINT NULL,
                available_at BIGINT NOT NULL,
                created_at BIGINT NOT NULL,
                INDEX jobs_queue_index (queue)
            )
            "#,
            r#"
            CREATE TABLE failed_jobs (
                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                job_id VARCHAR(36) NOT NULL UNIQUE,
                connection VARCHAR(255) NOT NULL,
                queue VARCHAR(255) NOT NULL,
                payload LONGTEXT NOT NULL,
                error LONGTEXT NOT NULL,
                failed_at BIGINT NOT NULL
            )
            "#,
        ],
        Driver::Sqlite => &[
            r#"
            CREATE TABLE jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                queue VARCHAR(255) NOT NULL,
                payload TEXT NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0,
                reserved_at BIGINT,
                available_at BIGINT NOT NULL,
                created_at BIGINT NOT NULL
            )
            "#,
            "CREATE INDEX jobs_queue_index ON jobs (queue)",
            r#"
            CREATE TABLE failed_jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                job_id VARCHAR(36) NOT NULL UNIQUE,
                connection VARCHAR(255) NOT NULL,
                queue VARCHAR(255) NOT NULL,
                payload TEXT NOT NULL,
                error TEXT NOT NULL,
                failed_at BIGINT NOT NULL
            )
            "#,
        ],
    };
    for sql in statements {
        tx.query(*sql).statement().await?;
    }

    Ok(())
}
