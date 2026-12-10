use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::services::whisper::{WhisperLanguage, WhisperModel};

#[model]
pub struct Project {
    pub id: u64,
    pub name: String,
    pub video_path: String,
    pub fps_num: i32,
    pub fps_den: i32,
    pub width: i32,
    pub height: i32,
    pub duration_frames: i64,
    pub subtitle_doc_path: Option<String>,
    #[default]
    pub whisper_model: WhisperModel,
    pub whisper_language: Option<WhisperLanguage>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Project)]
pub struct ProjectFactory;

impl ProjectFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Project> {
        create!(Project {
            name: fake.words(3),
            video_path: format!("storage/app/videos/{}.mp4", fake.slug()),
            fps_num: fake.number(24..=60),
            fps_den: 1,
            width: fake.number(640..=1920),
            height: fake.number(360..=1080),
            duration_frames: fake.number(1..=100_000),
        })
    }
}
