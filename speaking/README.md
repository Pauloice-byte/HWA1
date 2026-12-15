# Poliglota Speaking — first prototype

## Included
- `index.html`: Speaking home, Interactive Speaking and Speaking Challenges screens.
- `css/speaking.css`: independent styling.
- `js/speaking.js`: page context, scenario cards, browser speech recognition and speech synthesis.
- `content/interactive-speaking/unit-01/page-07.json`: sample page content structure.

## Student Book only
The app deliberately sets `BOOK = "student"` and does not read an Activity Book parameter. The parent Presentation Plus page should open it with:
` speaking/index.html?unit=1&page=7 `
Replace the unit/page values with the currently selected Student Book page.

## Add a page's speaking content
Create:
`content/interactive-speaking/unit-XX/page-YY.json`

Use this structure:
```json
{
  "title": "Page topic",
  "introduction": "What the student will practise orally.",
  "focus": ["Speaking goal 1", "Speaking goal 2"],
  "phrases": ["Useful phrase 1", "Useful phrase 2"],
  "opening": "The AI partner's first question."
}
```

## Important AI connection status
This is the first front-end prototype. Browser speech recognition and speech playback are implemented. The app sends conversation turns to `/api/speaking-chat`, but that secure server endpoint does not exist yet. Until it is built and connected, the interface explicitly reports that personalised AI replies are unavailable. Do not put an AI API key in `speaking.js`.

## Main Presentation Plus integration
Use the existing environment/iframe pattern rather than replacing the Practice environment:
- Add a separate Speaking environment and iframe in the main presentation.
- Set the iframe source to `speaking/index.html?unit=${page.unit}&page=${page.page}`.
- Only open Speaking when the current presentation page is a Student Book page.
- Persist the environment as `speaking` in the existing `pptkb1Environment` state so it can be restored.
The exact insertion points should be applied against the current `index.html` and `js/script.js` to preserve the latest sidebar and environment code.
