use laravel::db::AnyTransaction;
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("projects", |table| {
            table.boolean("vad_enabled").default(true);
            table.double("vad_threshold").default(0.5);
            table.double("no_speech_threshold").default(0.6);
            table.boolean("denoise").default(false);
        })
        .await
}
