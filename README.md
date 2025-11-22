# Meeting Trainer

This is a small script that turns recurring meeting notes into something more reusable:
Training modules in Markdown
A topic map of recurring themes
A simple change log showing when topics appear over time

There is no UI or API here. It just reads text files and writes structured output.

## How it works

- Input: plain text / markdown files under `notes/`
- Output: Markdown + JSON files under `output/`
- It looks at multiple meetings and:
  - Groups things by **project** and **role**
  - Extracts “How To” sections into step-by-step tutorials
  - Treats question/answer lines as FAQs
  - Pulls out recurring themes using basic keyword frequency
  - Builds a topic map and a simple “first seen / last seen” log per theme

Example note header format:

```text
Project: Digital Services Modernization
Role: Forms Developer
Date: 2025-11-12

Running the script
node src/index.js

This will generate:
	•	output/training-modules.md  – grouped by project and role, with How-To guides and FAQs
	•	output/topic-map.json       – theme → where it appears (file, project, role, date)
	•	output/change-log.json      – theme → firstSeen, lastSeen, count, occurrences

You can swap in your own .txt or .md meeting notes under notes/ and rerun the script.






Author

Deepak Gajula
GitHub: https://github.com/Gajula-Deepak