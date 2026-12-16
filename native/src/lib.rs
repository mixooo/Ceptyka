//! Filesystem enumeration only. Identification and Steam writes stay in the service.
use regex::Regex;
use serde::Serialize;
use std::{fs, path::{Path, PathBuf}};

#[derive(Debug, Serialize)]
pub struct Candidate {
    pub path: PathBuf,
    pub depth: usize,
    pub direct: bool,
}

#[derive(Debug, Serialize)]
pub struct ScanError {
    pub file: PathBuf,
    pub message: String,
}

#[derive(Debug, Serialize)]
pub struct Inventory {
    pub protocol: u8,
    pub candidates: Vec<Candidate>,
    pub errors: Vec<ScanError>,
    pub visited: usize,
    pub truncated: bool,
}

pub struct Limits {
    pub max_depth: usize,
    pub max_entries: usize,
    pub skip: Regex,
}

fn is_link(meta: &fs::Metadata) -> bool {
    if meta.file_type().is_symlink() { return true; }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        // FILE_ATTRIBUTE_REPARSE_POINT includes junctions and directory symlinks.
        meta.file_attributes() & 0x400 != 0
    }
    #[cfg(not(windows))]
    { false }
}

impl Inventory {
    fn error(&mut self, file: &Path, message: impl Into<String>) {
        if self.errors.len() < 100 {
            self.errors.push(ScanError { file: file.to_owned(), message: message.into() });
        }
    }

    fn push(&mut self, file: &Path, depth: usize, direct: bool) {
        self.candidates.push(Candidate { path: file.to_owned(), depth, direct });
    }

    fn walk(&mut self, file: &Path, depth: usize, limits: &Limits) {
        if self.visited >= limits.max_entries || depth > limits.max_depth {
            self.truncated = true;
            self.error(file, "Inventory limit reached. Choose a smaller folder.");
            return;
        }
        self.visited += 1;
        let meta = match fs::symlink_metadata(file) {
            Ok(meta) => meta,
            Err(error) => {
                if error.kind() == std::io::ErrorKind::PermissionDenied
                    && file.extension().is_some_and(|e| e.eq_ignore_ascii_case("exe")) {
                    self.push(file, depth, true);
                } else { self.error(file, error.to_string()); }
                return;
            }
        };
        if is_link(&meta) { return; }
        if meta.is_file() { self.push(file, depth, false); return; }
        if !meta.is_dir() { return; }
        let boot = file.join("PS3_GAME").join("USRDIR").join("EBOOT.BIN");
        if boot.is_file() { self.push(&boot, depth, true); return; }
        let entries = match fs::read_dir(file) {
            Ok(entries) => entries,
            Err(error) => { self.error(file, error.to_string()); return; }
        };
        let mut children = Vec::new();
        for entry in entries {
            match entry {
                Ok(entry) => children.push(entry),
                Err(error) => self.error(file, error.to_string()),
            }
            // A very large single directory must also have bounded memory use.
            if children.len() > limits.max_entries {
                self.truncated = true;
                self.error(file, "Directory entry limit reached. Choose a smaller folder.");
                break;
            }
        }
        children.sort_by_key(|entry| entry.file_name());
        if file.join("sce_sys").join("param.sfo").is_file() {
            if let Some(entry) = children.iter().find(|e| e.file_name().eq_ignore_ascii_case("eboot.bin")) {
                self.push(&entry.path(), depth, true);
                return;
            }
        }
        for entry in children {
            if limits.skip.is_match(&entry.file_name().to_string_lossy()) { continue; }
            if self.visited >= limits.max_entries {
                self.truncated = true;
                self.error(file, "Inventory limit reached. Choose a smaller folder.");
                break;
            }
            self.walk(&entry.path(), depth + 1, limits);
        }
    }
}

pub fn inventory(root: &Path, limits: &Limits) -> Result<Inventory, String> {
    if !root.is_absolute() { return Err("The inventory root must be absolute.".into()); }
    if limits.max_depth > 32 || limits.max_entries == 0 || limits.max_entries > 100_000 {
        return Err("Invalid inventory limits.".into());
    }
    fs::symlink_metadata(root).map_err(|e| e.to_string())?;
    let mut result = Inventory { protocol: 1, candidates: vec![], errors: vec![], visited: 0, truncated: false };
    result.walk(root, 0, limits);
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicUsize, Ordering};
    static NEXT: AtomicUsize = AtomicUsize::new(0);
    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let path = std::env::temp_dir().join(format!("ceptyka-native-{}-{}", std::process::id(), NEXT.fetch_add(1, Ordering::Relaxed)));
            fs::create_dir_all(&path).unwrap(); Self(path)
        }
        fn put(&self, name: &str) {
            let path = self.0.join(name); fs::create_dir_all(path.parent().unwrap()).unwrap(); fs::write(path, b"fixture").unwrap();
        }
    }
    impl Drop for Fixture { fn drop(&mut self) { let _ = fs::remove_dir_all(&self.0); } }
    fn limits() -> Limits { Limits { max_depth: 12, max_entries: 30_000, skip: Regex::new("(?i)^(cache|saves)$").unwrap() } }

    #[test]
    fn unicode_paths_and_pruned_directories() {
        let f = Fixture::new(); f.put("Games/日本語/game.exe"); f.put("cache/ignored.exe"); f.put("SAVES/ignored.bin");
        let out = inventory(&f.0, &limits()).unwrap();
        assert_eq!(out.candidates.len(), 1); assert!(out.candidates[0].path.ends_with("game.exe"));
        assert_eq!(fs::read(f.0.join("Games/日本語/game.exe")).unwrap(), b"fixture");
    }
    #[test]
    fn console_directories_collapse_to_one_boot_target() {
        let f = Fixture::new(); f.put("PS3/PS3_GAME/USRDIR/EBOOT.BIN"); f.put("PS3/PS3_GAME/a.dat");
        f.put("Vita/sce_sys/param.sfo"); f.put("Vita/eboot.bin"); f.put("Vita/other.dat");
        let out = inventory(&f.0, &limits()).unwrap();
        assert_eq!(out.candidates.len(), 2); assert!(out.candidates.iter().all(|c| c.direct));
    }
    #[test]
    fn entry_and_depth_limits_report_partial_results() {
        let f = Fixture::new(); for n in 0..30 { f.put(&format!("game{n}.exe")); }
        let mut l = limits(); l.max_entries = 5;
        let out = inventory(&f.0, &l).unwrap(); assert!(out.truncated); assert!(out.visited <= 5); assert!(!out.errors.is_empty());
        let f = Fixture::new(); f.put("a/b/c/d/game.exe"); l.max_entries = 30_000; l.max_depth = 1;
        let out = inventory(&f.0, &l).unwrap(); assert!(out.truncated); assert!(out.candidates.is_empty());
    }
    #[test]
    fn missing_and_relative_roots_fail() {
        assert!(inventory(Path::new("relative"), &limits()).is_err());
        let f = Fixture::new(); assert!(inventory(&f.0.join("missing"), &limits()).is_err());
    }
}

