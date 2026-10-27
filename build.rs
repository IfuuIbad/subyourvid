fn main() {
    // `migrations!` compiles this directory into the binary, so adding a migration needs a rebuild.
    println!("cargo::rerun-if-changed=database/migrations");
}
