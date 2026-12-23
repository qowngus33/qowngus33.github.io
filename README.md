# Juhyun Bae · Research portfolio

[View the portfolio](https://qowngus33.github.io/) · [Explore the interactive timeline](https://qowngus33.github.io/game.html)

My research spans image restoration and generation. The portfolio pairs papers with figures and visual comparisons, including work on motion blur, display compensation, and low-light enhancement.

## Two ways to explore

- **[Research](index.html)** — browse publications, inspect figures, and follow links to the papers.
- **[Game mode](game.html)** — move with the arrow keys or A and D. Press Space near a sign to open a project, or away from signs to jump. Collect eight stars and up to 35 coins. Touch controls are available on mobile.

## Local preview

```bash
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). GitHub Pages serves the static files directly, with no build step.

## Maintenance

| Area | Files |
| --- | --- |
| Research content and layout | [Index](index.html) · [Styles](assets/css/style.css) |
| Interactive timeline | [Game logic](assets/js/game.js) · [Styles](assets/css/game.css) |
| Shared guestbook | [Client](assets/js/guestbook.js) · [Database setup](supabase-setup.sql) |

Guestbook entries are public immediately and scores are self-reported. See [setup notes](START-HERE.md) for rate limits and deployment details. Upgrades from version 6 require the updated SQL to accept eight-star entries.
