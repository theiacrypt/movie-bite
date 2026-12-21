# Architektur & Submodule-Workflow

## Einbindung im Monorepo

`theiacrypt/movie-bite` wird als **Git-Submodule** unter `movie-bite` in `theiacrypt/suppenstudios-monorepo` eingebunden.

## Verbindlicher Push-Workflow

Damit Änderungen sowohl in diesem Repository als auch im Monorepo aktuell bleiben:

1. **Änderungen hier umsetzen, prüfen, committen und auf `origin/main` pushen.**
2. **Direkt danach im `suppenstudios-monorepo` den Submodule-Zeiger aktualisieren und pushen:**

```bash
# Im suppenstudios-monorepo:
git submodule update --remote "movie-bite"
git add "movie-bite"
git commit -m "chore(submodule): update movie-bite to <short-sha>"
git push
```

## Hinweis

- Sensible Zugangsdaten, Steuer- oder Privatdaten gehören niemals ins Repository.
- Langfristig kann der Submodule-Sync im Monorepo über eine GitHub Action (`repository_dispatch` oder geplanter Job) automatisiert werden.
