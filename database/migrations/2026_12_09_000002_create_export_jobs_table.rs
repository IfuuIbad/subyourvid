use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("export_jobs", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("kind");
            table.string("status").default("queued");
            table.integer("progress").default(0);
            table.string("output_path").nullable();
            table.text("error").nullable();
            table.timestamps();
        })
        .await
}
