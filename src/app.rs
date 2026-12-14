use std::path::Path;
use std::time::Duration;

use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};
use tokio::net::TcpStream;

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
        .booted(|app| async move { ignore_stale_vite_hot_file(&app.config().app.public_path("")).await })
}

pub fn create() -> Application {
    configure().create()
}

/// Vite writes its dev-server URL to `public/hot` while `npm run dev` runs. If that process dies
/// (for example, killed by a background time limit) but the file survives, the marker goes
/// stale: the server would otherwise keep serving HTML that points at a dead dev server forever
/// (a blank page), since `vite()` only checks that the file exists. Remove a marker whose URL
/// isn't reachable so rendering falls back to the built assets.
async fn ignore_stale_vite_hot_file(public_path: &Path) {
    let hot_file = public_path.join("hot");

    let Ok(url) = tokio::fs::read_to_string(&hot_file).await else {
        return;
    };

    if vite_dev_server_is_reachable(url.trim()).await {
        return;
    }

    if tokio::fs::remove_file(&hot_file).await.is_ok() {
        tracing::warn!("stale public/hot ignored (vite dev not running); file removed");
    }
}

async fn vite_dev_server_is_reachable(url: &str) -> bool {
    let authority = url.split("://").nth(1).unwrap_or(url);
    let host_port = authority.split(['/', '?']).next().unwrap_or(authority);

    tokio::time::timeout(Duration::from_millis(300), TcpStream::connect(host_port))
        .await
        .is_ok_and(|connected| connected.is_ok())
}

#[cfg(test)]
mod tests {
    use std::net::SocketAddr;
    use std::path::PathBuf;

    use tokio::net::TcpListener;

    use super::*;

    struct TempDir(PathBuf);

    impl TempDir {
        async fn new(name: &str) -> Self {
            let path = std::env::temp_dir().join(format!("syv-hot-guard-{name}-{}", std::process::id()));
            tokio::fs::create_dir_all(&path).await.unwrap();
            Self(path)
        }
    }

    impl Drop for TempDir {
        fn drop(&mut self) {
            let _ = std::fs::remove_dir_all(&self.0);
        }
    }

    /// Binds a listener that never dies during the test, so connecting to its address succeeds
    /// without needing a real Vite dev server.
    async fn reachable_address() -> TcpListener {
        TcpListener::bind("127.0.0.1:0").await.unwrap()
    }

    /// An address nothing listens on, so connecting fails immediately instead of timing out.
    async fn unreachable_address() -> SocketAddr {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        drop(listener);
        addr
    }

    #[tokio::test]
    async fn reachable_vite_dev_server_keeps_the_hot_file() {
        let listener = reachable_address().await;
        let dir = TempDir::new("reachable").await;
        let hot_file = dir.0.join("hot");
        tokio::fs::write(&hot_file, format!("http://{}", listener.local_addr().unwrap()))
            .await
            .unwrap();

        ignore_stale_vite_hot_file(&dir.0).await;

        assert!(hot_file.exists());
    }

    #[tokio::test]
    async fn dead_vite_dev_server_removes_the_hot_file() {
        let dead_addr = unreachable_address().await;
        let dir = TempDir::new("dead").await;
        let hot_file = dir.0.join("hot");
        tokio::fs::write(&hot_file, format!("http://{dead_addr}"))
            .await
            .unwrap();

        ignore_stale_vite_hot_file(&dir.0).await;

        assert!(!hot_file.exists());
    }

    #[tokio::test]
    async fn missing_hot_file_is_left_alone() {
        let dir = TempDir::new("missing").await;

        ignore_stale_vite_hot_file(&dir.0).await;

        assert!(!dir.0.join("hot").exists());
    }
}
