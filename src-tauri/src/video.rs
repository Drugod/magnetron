//! Only individual public YouTube/Instagram video URLs enter the isolated worker.
pub fn identity(text: &str) -> Result<(String, String), String> {
    if text.len() > 16384 || text.chars().any(char::is_control) {
        return Err("Enlace de vídeo inválido".into());
    }
    let u = url::Url::parse(text).map_err(|_| "Enlace de vídeo inválido")?;
    if u.scheme() != "https"
        || !u.username().is_empty()
        || u.password().is_some()
        || u.port().is_some()
    {
        return Err("El vídeo requiere un enlace HTTPS sin credenciales".into());
    }
    let host = u.host_str().unwrap_or("");
    if matches!(host, "instagram.com" | "www.instagram.com") {
        let parts: Vec<_> = u.path().trim_end_matches('/').split('/').skip(1).collect();
        let post = match parts.as_slice() {
            [kind, code] if matches!(*kind, "p" | "reel" | "reels" | "tv") => Some(*code),
            [user, kind, code]
                if !user.is_empty()
                    && user.len() <= 30
                    && !matches!(*user, "." | ".." | "share")
                    && user
                        .bytes()
                        .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'.'))
                    && matches!(*kind, "p" | "reel" | "reels" | "tv") =>
            {
                Some(*code)
            }
            _ => None,
        }
        .ok_or("Pega un enlace a un Reel o vídeo individual de Instagram")?;
        if post.is_empty()
            || post.len() > 64
            || !post
                .bytes()
                .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-'))
        {
            return Err("Enlace Instagram inválido".into());
        }
        return Ok((
            format!("instagram:{post}"),
            format!("https://www.instagram.com/p/{post}/"),
        ));
    }
    let id = match host {
        "youtu.be" => u.path().strip_prefix('/').unwrap_or("").to_owned(),
        "youtube.com" | "www.youtube.com" | "m.youtube.com" => {
            if u.path() == "/watch" {
                let ids: Vec<_> = u
                    .query_pairs()
                    .filter(|(k, _)| k == "v")
                    .map(|(_, v)| v.into_owned())
                    .collect();
                if ids.len() != 1 {
                    return Err("Se necesita un vídeo individual de YouTube".into());
                }
                ids[0].clone()
            } else {
                u.path()
                    .strip_prefix("/shorts/")
                    .or_else(|| u.path().strip_prefix("/live/"))
                    .unwrap_or("")
                    .to_owned()
            }
        }
        _ => return Err("Pega un enlace individual de YouTube o Instagram".into()),
    };
    if id.len() != 11
        || !id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
    {
        return Err("Se necesita un vídeo individual de YouTube".into());
    }
    Ok((
        format!("youtube:{id}"),
        format!("https://www.youtube.com/watch?v={id}"),
    ))
}
pub fn is_id(id: &str) -> bool {
    id.starts_with("youtube:") || id.starts_with("instagram:")
}
/// Preserve existing YouTube resumes while isolating providers with identical IDs.
pub fn staging_key(id: &str) -> Result<String, String> {
    let (provider, key) = id.split_once(':').ok_or("Identidad inválida")?;
    let valid = match provider {
        "youtube" => {
            key.len() == 11
                && key
                    .bytes()
                    .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-'))
        }
        "instagram" => {
            !key.is_empty()
                && key.len() <= 64
                && key
                    .bytes()
                    .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-'))
        }
        "bt2" => key.len() == 64 && key.bytes().all(|b| b.is_ascii_hexdigit()),
        _ => false,
    };
    if !valid {
        return Err("Identidad inválida".into());
    }
    Ok(if provider == "instagram" {
        format!("instagram-{}", hex::encode(key.as_bytes()))
    } else {
        key.to_owned()
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn instagram_posts_are_canonical_and_do_not_collide_with_youtube() {
        for path in [
            "reel/IGdemo_-123/",
            "reels/IGdemo_-123",
            "p/IGdemo_-123/",
            "tv/IGdemo_-123/",
            "someone/reel/IGdemo_-123/",
        ] {
            assert_eq!(
                identity(&format!(
                    "https://www.instagram.com/{path}?utm_source=tracking&cnvx=private#ignored"
                ))
                .unwrap(),
                (
                    "instagram:IGdemo_-123".into(),
                    "https://www.instagram.com/p/IGdemo_-123/".into()
                )
            );
        }
        for link in [
            "http://instagram.com/reel/ABC/",
            "https://instagram.com.evil.test/reel/ABC/",
            "https://instagram.com@evil.test/reel/ABC/",
            "https://user@instagram.com/reel/ABC/",
            "https://instagram.com:8443/reel/ABC/",
            "https://instagram.com/stories/someone/123/",
            "https://instagram.com/someone/",
            "https://instagram.com/share/reel/ABC/",
            "https://instagram.com/reel/ABC%2Fdef/",
            "https://instagram.com/reel/ABC/extra/",
        ] {
            assert!(identity(link).is_err(), "{link}");
        }
        assert_ne!(
            staging_key("youtube:IGdemo_-123").unwrap(),
            staging_key("instagram:IGdemo_-123").unwrap()
        );
        assert_eq!(staging_key("youtube:IGdemo_-123").unwrap(), "IGdemo_-123");
        assert_ne!(
            staging_key("youtube:instagram-X").unwrap(),
            staging_key("instagram:X").unwrap()
        );
        assert_ne!(
            staging_key("instagram:ABC").unwrap(),
            staging_key("instagram:abc").unwrap()
        );
        assert!(staging_key("instagram:../../elsewhere").is_err());
        assert!(staging_key("../elsewhere").is_err());
    }
    #[test]
    fn accepts_single_videos_and_discards_tracking() {
        for u in [
            "https://youtu.be/abcdefgh_-1?si=tracking",
            "https://www.youtube.com/watch?v=abcdefgh_-1&list=tracking",
            "https://m.youtube.com/shorts/abcdefgh_-1",
        ] {
            assert_eq!(
                identity(u).unwrap(),
                (
                    "youtube:abcdefgh_-1".into(),
                    "https://www.youtube.com/watch?v=abcdefgh_-1".into()
                )
            );
        }
        for u in [
            "http://youtu.be/abcdefgh_-1",
            "https://youtube.com.evil.test/watch?v=abcdefgh_-1",
            "https://youtube.com@evil.test/watch?v=abcdefgh_-1",
            "https://youtube.com/playlist?list=x",
            "https://youtu.be/../../file",
            "https://youtube.com/watch?v=abcdefgh_-1&v=abcdefgh_-2",
            "file:///etc/passwd",
            "https://youtu.be/abc%2fdefgh_1",
        ] {
            assert!(identity(u).is_err(), "{u}");
        }
    }
}
