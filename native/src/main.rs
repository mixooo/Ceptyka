use ceptyka_engine::{inventory, Limits};
use regex::RegexBuilder;
use std::{env, path::PathBuf};

fn run() -> Result<(), String> {
    let mut args = env::args_os().skip(1);
    match args.next().as_deref().and_then(|s| s.to_str()) {
        Some("--version") => { println!("ceptyka-engine {} protocol=1", env!("CARGO_PKG_VERSION")); Ok(()) }
        Some("scan") => {
            let root = PathBuf::from(args.next().ok_or("Usage: ceptyka-engine scan <absolute-root> [--skip <regex>]")?);
            let mut skip = String::from("a^");
            if let Some(flag) = args.next() {
                if flag != "--skip" { return Err("Unknown inventory option".into()); }
                skip = args.next().ok_or("Missing skip pattern")?.into_string().map_err(|_| "Invalid skip pattern")?;
            }
            if args.next().is_some() { return Err("Unexpected inventory arguments".into()); }
            let limits = Limits { max_depth: 12, max_entries: 30_000, skip: RegexBuilder::new(&skip).case_insensitive(true).build().map_err(|e| e.to_string())? };
            let result = inventory(&root, &limits)?;
            println!("{}", serde_json::to_string(&result).map_err(|e| e.to_string())?);
            Ok(())
        }
        _ => Err("Usage: ceptyka-engine scan <absolute-root> [--skip <regex>] | --version".into())
    }
}

fn main() {
    if let Err(error) = run() {
        eprintln!("{}", serde_json::json!({"error": error}));
        std::process::exit(2);
    }
}

