use laravel::db::AnyTransaction;
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("export_jobs", |table| {
            table.integer("resolution_height").nullable();
            table.integer("fps").nullable();
            table.string("encoder").default("libx264");
            table.integer("crf").default(20);
            table.boolean("burn_subtitles").default(true);
            table.boolean("burn_avatars").default(true);
            table.boolean("separate_srt").default(false);
        })
        .await
}
