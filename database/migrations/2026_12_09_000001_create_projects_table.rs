use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("projects", |table| {
            table.id();
            table.string("name");
            table.string("video_path");
            table.integer("fps_num");
            table.integer("fps_den");
            table.integer("width");
            table.integer("height");
            table.big_integer("duration_frames");
            table.string("subtitle_doc_path").nullable();
            table.timestamps();
        })
        .await
}
