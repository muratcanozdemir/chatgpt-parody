# ChatGPTease 🌶️

A parody of 2023-era chatbots that reads your message and judges it. It is ELIZA in a very familiar charcoal layout, with a spice setting and an invoice.

It's plain HTML, CSS and JavaScript: no build step, server or API key, and nothing you type leaves the browser.

## Features

- Three models of equal uselessness: an unemployed llama, a Mistral on strike and a Vicuña thought leader
- Chat history sidebar, Stop generating and Regenerate response
- Spice setting: Mild, Medium, HR Incident
- Fake token bill and lake-boiling meter
- Hallucinated citations, hostile feedback handling and a Plus upsell
- Drops the act and stops joking if a message sounds like a crisis, grief or serious illness

## Run it

Open `docs/index.html` in a browser.

## Add jokes

They are all in `docs/jokes.js`, grouped by topic and spice level.

## Test it

    node --test tests/*.test.js

## Publish on GitHub Pages

In the repo: **Settings → Pages → Deploy from a branch → `main` / `/docs`**.
