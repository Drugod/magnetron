//! Untrusted browser/clipboard links enter through the same bounded validator.
use serde::Serialize;
use std::sync::Mutex;
use tauri::Emitter;
static PENDING: Mutex<Vec<String>> = Mutex::new(Vec::new());
#[derive(Serialize)]
pub struct Link {
    pub uri: String,
    pub name: String,
}
pub fn parse(text: &str) -> Result<Vec<Link>, String> {
    if text.len() > 1_000_000 {
        return Err("Pega como máximo 100 enlaces".into());
    }
    let mut links = vec![];
    for line in text
        .trim_start_matches('\u{feff}')
        .lines()
        .map(str::trim)
        .filter(|s| !s.is_empty() && !s.starts_with('#'))
    {
        let link = if line.starts_with("ed2k://") {
            // AICH/source hints from websites are not commands and are not forwarded.
            let parts: Vec<_> = line.split('|').collect();
            if parts.len() < 6 || parts[1] != "file" || parts.last() != Some(&"/") {
                return Err("Se necesita un enlace eD2k de archivo".into());
            }
            for extra in &parts[5..parts.len() - 1] {
                if !extra.starts_with("h=")
                    || !extra[2..].bytes().all(|c| c.is_ascii_alphanumeric())
                {
                    return Err("Extensión de enlace eD2k no admitida".into());
                }
            }
            let uri = crate::ed2k::validate_link(&format!("{}|/", parts[..5].join("|")))?;
            let encoded = uri.split('|').nth(2).unwrap();
            let parsed = url::Url::parse(&format!(
                "https://local/?name={}",
                encoded.replace('+', "%2B")
            ))
            .map_err(|e| e.to_string())?;
            let name = parsed.query_pairs().next().unwrap().1.into_owned();
            Link { uri, name }
        } else if line.starts_with("magnet:") {
            let uri = crate::model::validate_magnet(line)?;
            let parsed = url::Url::parse(&uri).map_err(|e| e.to_string())?;
            let name = parsed
                .query_pairs()
                .find(|(k, _)| k == "dn")
                .map(|(_, v)| v.into_owned())
                .filter(|v| !v.is_empty())
                .unwrap_or_else(|| "Torrent".into());
            Link { uri, name }
        } else if line.starts_with("https://") {
            let (id, uri) = crate::video::identity(line)?;
            Link {
                uri,
                name: if id.starts_with("instagram:") {
                    "Instagram"
                } else {
                    "YouTube"
                }
                .into(),
            }
        } else {
            return Err("Pega enlaces eD2k, magnet, YouTube o Instagram, uno por línea".into());
        };
        if !links.iter().any(|old: &Link| old.uri == link.uri) {
            if links.len() >= 100 {
                return Err("Pega como máximo 100 enlaces".into());
            }
            links.push(link)
        }
    }
    if links.is_empty() {
        return Err("Pega al menos un enlace de descarga".into());
    }
    Ok(links)
}
/// Read only an explicitly chosen/dropped bounded plain-text list, never commands.
pub fn read_file(path: &std::path::Path) -> Result<String, String> {
    use std::io::Read;
    if !path.is_absolute()
        || !path
            .extension()
            .is_some_and(|e| e.eq_ignore_ascii_case("txt") || e.eq_ignore_ascii_case("list"))
    {
        return Err("Elige una lista de enlaces .txt o .list".into());
    }
    let file = std::fs::File::open(path).map_err(|_| "No se pudo leer la lista de enlaces")?;
    if !file.metadata().map_err(|e| e.to_string())?.is_file() {
        return Err("Elige un archivo de texto".into());
    }
    let mut bytes = Vec::new();
    file.take(1_000_001)
        .read_to_end(&mut bytes)
        .map_err(|e| e.to_string())?;
    if bytes.is_empty() || bytes.len() > 1_000_000 {
        return Err("La lista está vacía o supera 1 MB".into());
    }
    let text = if bytes.starts_with(&[0xff, 0xfe]) || bytes.starts_with(&[0xfe, 0xff]) {
        if bytes.len() % 2 != 0 {
            return Err("La lista debe ser texto UTF-8 o UTF-16".into());
        }
        let little = bytes[0] == 0xff;
        let words: Vec<u16> = bytes[2..]
            .chunks_exact(2)
            .map(|b| {
                if little {
                    u16::from_le_bytes([b[0], b[1]])
                } else {
                    u16::from_be_bytes([b[0], b[1]])
                }
            })
            .collect();
        String::from_utf16(&words).map_err(|_| "La lista debe ser texto UTF-8 o UTF-16")?
    } else {
        String::from_utf8(bytes).map_err(|_| "La lista debe ser texto UTF-8 o UTF-16")?
    };
    // Validate the whole file before adding any download or selecting a folder.
    parse(&text)?;
    Ok(text)
}
#[tauri::command]
pub async fn read_download_link_file(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || read_file(std::path::Path::new(&path)))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn choose_download_files(language: Option<String>) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        rfd::FileDialog::new()
            .set_title(if language.as_deref() == Some("en") {
                "Import torrents or a link list"
            } else {
                "Importar torrents o una lista de enlaces"
            })
            .add_filter("Torrents / links", &["torrent", "txt", "list"])
            .pick_files()
            .unwrap_or_default()
            .into_iter()
            .map(|p| p.to_string_lossy().into_owned())
            .collect()
    })
    .await
    .map_err(|e| e.to_string())
}
pub fn enqueue(app: &tauri::AppHandle, args: impl IntoIterator<Item = String>) {
    let mut pending = PENDING.lock().unwrap();
    for arg in args {
        if pending.len() < 100
            && arg.len() <= 16384
            && (arg.starts_with("ed2k://") || arg.starts_with("magnet:"))
        {
            pending.push(arg)
        }
    }
    drop(pending);
    let _ = app.emit("download-links-ready", ());
}
#[tauri::command]
pub fn take_download_links() -> Vec<String> {
    std::mem::take(&mut *PENDING.lock().unwrap())
}
#[tauri::command]
pub fn parse_download_links(text: String) -> Result<Vec<Link>, String> {
    parse(&text)
}
#[tauri::command]
pub fn register_link_handlers(app: tauri::AppHandle) -> Result<(), String> {
    use tauri_plugin_deep_link::DeepLinkExt;
    #[cfg(not(target_os = "macos"))]
    {
        app.deep_link().register_all().map_err(|e| e.to_string())
    }
    #[cfg(target_os = "macos")]
    {
        let _ = app;
        Ok(())
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn mixed_text_lists_decode_safely_and_deduplicate() {
        let temp = tempfile::tempdir().unwrap();
        let magnet = format!("magnet:?xt=urn:btih:{}", "a".repeat(40));
        let ed2k = format!("ed2k://|file|sample.bin|123|{}|/", "b".repeat(32));
        let text = format!("# My list\r\nhttps://youtu.be/abcdefgh_-1\r\nhttps://instagram.com/reel/IGdemo_-123/?utm_source=tracking\n{magnet}\n{ed2k}\n{magnet}\n");
        let path = temp.path().join("mixed.TXT");
        for bytes in [
            text.as_bytes().to_vec(),
            [vec![0xef, 0xbb, 0xbf], text.as_bytes().to_vec()].concat(),
            [
                vec![0xff, 0xfe],
                text.encode_utf16().flat_map(u16::to_le_bytes).collect(),
            ]
            .concat(),
        ] {
            std::fs::write(&path, bytes).unwrap();
            assert_eq!(parse(&read_file(&path).unwrap()).unwrap().len(), 4);
        }
        std::fs::write(&path, "https://example.com/untrusted.exe").unwrap();
        assert!(read_file(&path).is_err());
        std::fs::write(&path, vec![b'a'; 1_000_001]).unwrap();
        assert!(read_file(&path).is_err());
        assert!(read_file(std::path::Path::new("relative.txt")).is_err());
    }
    #[test]
    fn pasted_and_browser_links_are_strict() {
        let ig = parse("https://instagram.com/reel/IGdemo_-123/?utm_source=tracking\nhttps://www.instagram.com/p/IGdemo_-123/").unwrap();
        assert_eq!(ig.len(), 1);
        assert_eq!(ig[0].name, "Instagram");
        let uri = format!("ed2k://|file|Mi%20fichero%2B.pdf|123|{}|/", "a".repeat(32));
        let rows = parse(&format!("{uri}\n{uri}")).unwrap();
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].name, "Mi fichero+.pdf");
        let aich = uri.replace("|/", "|h=ABC123|/");
        assert_eq!(parse(&aich).unwrap()[0].uri, uri);
        assert!(parse("ed2k://|server|1.2.3.4|4661|/").is_err());
        assert!(parse("https://example.com/file").is_err());
        assert!(parse(&format!("{uri}\nmalformed")).is_err());
        let magnet = format!("magnet:?xt=urn:btih:{}&dn=Hola%20mundo", "a".repeat(40));
        assert_eq!(parse(&magnet).unwrap()[0].name, "Hola mundo");
        assert!(parse(&vec![uri; 101].join("\n")).is_ok()); // duplicates count only once
        let many = (0..101)
            .map(|i| format!("ed2k://|file|{i}.bin|123|{}|/", "a".repeat(32)))
            .collect::<Vec<_>>();
        assert!(parse(&many.join("\n")).is_err());
    }
}
